import React, { useState } from "react";
import {
  Alert, 
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { COLORS, RADIUS, SPACING } from "../../../constants/theme";
import { Card, PrimaryButton } from "../../../components/UiComponents";
import { useAuth } from "../../../contexts/AuthContext";
import { supabase } from "../../../services/supabase";
import { generateCode } from "../../../utils/format";
import type { CompanyProduct, ProductionTask } from "../../../types/mobile";

const SHIFTS = ["Morning", "Evening", "Night"];

export function ProductionEntryScreen({
  route,
  navigation,
  products,
  reload,
}: {
  route: any;
  navigation: any;
  products: CompanyProduct[];
  reload: () => Promise<void>;
}) {
  const { companyEmployee } = useAuth();
  const task: ProductionTask | null = route?.params?.task ?? null;

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [selectedProdId, setSelectedProdId] = useState(
    task?.product_id || products[0]?.id || ""
  );
  const selectedProd = products.find((p) => p.id === selectedProdId) || products[0];

  const [productName, setProductName] = useState(
    task?.product_name || selectedProd?.name || "Sanitary Pads (Regular)"
  );
  const [productCode, setProductCode] = useState(
    task?.product_code || selectedProd?.sku || ""
  );
  const [unit, setUnit] = useState(
    task?.manufacturing_unit || companyEmployee?.manufacturing_unit || "Main Plant"
  );
  const [prodDate, setProdDate] = useState(new Date().toISOString().slice(0, 10));
  const [shift, setShift] = useState(task?.shift || "Morning");

  const [plannedQty, setPlannedQty] = useState(String(task?.target_qty || 5000));
  const [actualQty, setActualQty] = useState(String(task?.target_qty || 5000));
  const [rejectedQty, setRejectedQty] = useState("0");
  const [damagedQty, setDamagedQty] = useState("0");
  const [batchNo, setBatchNo] = useState(() => generateCode("BCH"));
  const [expiryDate, setExpiryDate] = useState(() => {
    const d = new Date();
    d.setFullYear(d.getFullYear() + 2);
    return d.toISOString().slice(0, 10);
  });
  const [remarks, setRemarks] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [doneBatch, setDoneBatch] = useState<string | null>(null);

  const handleSubmit = async () => {
    if (!companyEmployee) return;
    const qty = Number(actualQty) || 0;
    if (qty <= 0) {
      Alert.alert("Invalid Quantity", "Actual manufactured quantity must be greater than 0.");
      return;
    }

    setSubmitting(true);
    try {
      const packSize = selectedProd?.pack_size || 6;
      // 1. Insert batch in `Under Testing` state (never auto-approved)
      const { data: batch, error: bErr } = await supabase
        .from("batches")
        .insert({
          org_id: companyEmployee.company_id,
          product_id: selectedProd?.id || task?.product_id || null,
          product_name: productName.trim(),
          batch_no: batchNo.trim(),
          mfg_date: prodDate,
          expiry_date: expiryDate,
          quantity: qty,
          available_qty: qty,
          dispatched_qty: 0,
          pack_size: packSize,
          total_units: qty * packSize,
          unit_location: unit.trim() || "Main Plant",
          quality_status: "Under Testing",
          status: "Under Quality Review",
          remarks: remarks.trim(),
        })
        .select()
        .single();

      if (bErr || !batch) {
        throw new Error(bErr?.message || "Failed to register production batch.");
      }

      // 2. Insert daily production record
      const recCode = generateCode("PRD");
      const { error: rErr } = await supabase.from("production_records").insert({
        record_code: recCode,
        company_id: companyEmployee.company_id,
        task_id: task?.id ?? null,
        employee_id: companyEmployee.id,
        employee_name: companyEmployee.full_name,
        product_id: selectedProd?.id || task?.product_id || null,
        product_name: productName.trim(),
        product_code: productCode.trim(),
        manufacturing_unit: unit.trim(),
        production_date: prodDate,
        shift,
        planned_qty: Number(plannedQty) || 0,
        actual_qty: qty,
        rejected_qty: Number(rejectedQty) || 0,
        damaged_qty: Number(damagedQty) || 0,
        batch_id: batch.id,
        batch_no: batch.batch_no,
        expiry_date: expiryDate,
        remarks: remarks.trim(),
      });

      if (rErr) throw new Error(rErr.message);

      // 3. Log batch history & stock movement + update task if linked
      await Promise.all([
        supabase.from("batch_history").insert({
          company_id: companyEmployee.company_id,
          batch_id: batch.id,
          batch_no: batch.batch_no,
          action: "Produced via Mobile",
          details: `Operator ${companyEmployee.full_name} (${shift} shift) produced ${qty} packs`,
          performed_by: companyEmployee.email,
        }),
        supabase.from("stock_movements").insert({
          company_id: companyEmployee.company_id,
          product_id: batch.product_id,
          product_name: batch.product_name,
          batch_id: batch.id,
          batch_no: batch.batch_no,
          movement_type: "Production Inward (Pending QC)",
          quantity: qty,
          reference_no: recCode,
          notes: `Mobile production by ${companyEmployee.full_name}`,
          performed_by: companyEmployee.email,
        }),
        task?.id
          ? supabase
              .from("production_tasks")
              .update({
                produced_qty: (task.produced_qty || 0) + qty,
                status: "Submitted",
              })
              .eq("id", task.id)
          : Promise.resolve(),
      ]);

      await reload();
      setDoneBatch(batch.batch_no);
    } catch (err: any) {
      Alert.alert("Submission Failed", err?.message || "Could not submit production record.");
    } finally {
      setSubmitting(false);
    }
  };

  if (doneBatch) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.confirmBox}>
          <Ionicons name="checkmark-circle" size={64} color={COLORS.success} />
          <Text style={styles.confirmTitle}>Production Recorded</Text>
          <Text style={styles.confirmSub}>
            Batch {doneBatch} has been submitted to QC Inspection and synced to the Company Web Portal.
          </Text>
          <PrimaryButton
            title="Back to Dashboard"
            onPress={() => navigation.goBack()}
            style={{ width: "100%", marginTop: 24 }}
          />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={20} color={COLORS.text} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Add Production Record</Text>
          <View style={{ width: 36 }} />
        </View>

        <View style={styles.stepper}>
          {[
            { n: 1, label: "Production" },
            { n: 2, label: "Batch" },
            { n: 3, label: "Confirm" },
          ].map((s) => (
            <TouchableOpacity
              key={s.n}
              onPress={() => setStep(s.n as 1 | 2 | 3)}
              style={styles.stepItem}
            >
              <View style={[styles.stepCircle, step >= s.n && styles.stepCircleActive]}>
                <Text style={[styles.stepNum, step >= s.n && styles.stepNumActive]}>{s.n}</Text>
              </View>
              <Text style={styles.stepLabel}>{s.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {step === 1 && (
          <Card style={{ gap: 12 }}>
            <Text style={styles.label}>Select Product</Text>
            <View style={styles.chipWrap}>
              {products.map((p) => (
                <TouchableOpacity
                  key={p.id}
                  onPress={() => {
                    setSelectedProdId(p.id);
                    setProductName(p.name);
                    setProductCode(p.sku || "");
                  }}
                  style={[styles.chip, selectedProdId === p.id && styles.chipActive]}
                >
                  <Text style={[styles.chipText, selectedProdId === p.id && styles.chipTextActive]}>
                    {p.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.label}>Product Name</Text>
            <TextInput value={productName} onChangeText={setProductName} style={styles.input} />

            <Text style={styles.label}>Production Date (YYYY-MM-DD)</Text>
            <TextInput value={prodDate} onChangeText={setProdDate} style={styles.input} />

            <Text style={styles.label}>Shift</Text>
            <View style={styles.chipWrap}>
              {SHIFTS.map((s) => (
                <TouchableOpacity
                  key={s}
                  onPress={() => setShift(s)}
                  style={[styles.chip, shift === s && styles.chipActive]}
                >
                  <Text style={[styles.chipText, shift === s && styles.chipTextActive]}>{s}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.label}>Manufacturing Unit</Text>
            <TextInput value={unit} onChangeText={setUnit} style={styles.input} />

            <PrimaryButton title="Next: Batch & Quantities" onPress={() => setStep(2)} />
          </Card>
        )}

        {step === 2 && (
          <Card style={{ gap: 12 }}>
            <View style={styles.row2}>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>Planned Qty</Text>
                <TextInput value={plannedQty} onChangeText={setPlannedQty} keyboardType="numeric" style={styles.input} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>Actual Produced *</Text>
                <TextInput value={actualQty} onChangeText={setActualQty} keyboardType="numeric" style={styles.input} />
              </View>
            </View>

            <View style={styles.row2}>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>Rejected Qty</Text>
                <TextInput value={rejectedQty} onChangeText={setRejectedQty} keyboardType="numeric" style={styles.input} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>Damaged Qty</Text>
                <TextInput value={damagedQty} onChangeText={setDamagedQty} keyboardType="numeric" style={styles.input} />
              </View>
            </View>

            <Text style={styles.label}>Batch Number</Text>
            <TextInput value={batchNo} onChangeText={setBatchNo} style={styles.input} />

            <Text style={styles.label}>Expiry Date (YYYY-MM-DD)</Text>
            <TextInput value={expiryDate} onChangeText={setExpiryDate} style={styles.input} />

            <Text style={styles.label}>Remarks</Text>
            <TextInput
              value={remarks}
              onChangeText={setRemarks}
              placeholder="Shift notes..."
              multiline
              style={[styles.input, { height: 68, textAlignVertical: "top" }]}
            />

            <PrimaryButton title="Next: Review & Submit" onPress={() => setStep(3)} />
          </Card>
        )}

        {step === 3 && (
          <Card style={{ gap: 12 }}>
            <Text style={styles.summaryTitle}>Confirm Production Batch</Text>
            <View style={styles.summaryBox}>
              <Text style={styles.summaryLine}>Product: {productName}</Text>
              <Text style={styles.summaryLine}>Batch No: {batchNo}</Text>
              <Text style={styles.summaryLine}>Unit & Shift: {unit} ({shift})</Text>
              <Text style={styles.summaryLine}>Actual Quantity: {actualQty} packs</Text>
              <Text style={styles.summaryLine}>Rejected / Damaged: {rejectedQty} / {damagedQty}</Text>
              <Text style={styles.summaryLine}>Expiry Date: {expiryDate}</Text>
              <Text style={[styles.summaryLine, { color: COLORS.primaryDark }]}>
                Initial QC Status: Under Testing (Sent to QC Inspector)
              </Text>
            </View>
            <PrimaryButton
              title="Submit Production Record"
              onPress={handleSubmit}
              loading={submitting}
            />
          </Card>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  container: { padding: SPACING.lg, paddingBottom: 40 },
  headerRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 14 },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.white,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  headerTitle: { fontSize: 18, fontWeight: "900", color: COLORS.text },
  stepper: { flexDirection: "row", justifyContent: "space-between", marginBottom: 16 },
  stepItem: { flex: 1, alignItems: "center" },
  stepCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.cardMuted,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  stepCircleActive: { backgroundColor: COLORS.primary },
  stepNum: { fontSize: 12, fontWeight: "800", color: COLORS.textMuted },
  stepNumActive: { color: COLORS.white },
  stepLabel: { fontSize: 11.5, fontWeight: "700", color: COLORS.textMuted },
  label: { fontSize: 12.5, fontWeight: "700", color: COLORS.text },
  input: {
    backgroundColor: COLORS.bg,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: COLORS.text,
  },
  chipWrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.bg,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  chipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  chipText: { fontSize: 12, fontWeight: "700", color: COLORS.textMuted },
  chipTextActive: { color: COLORS.white },
  row2: { flexDirection: "row", gap: 10 },
  summaryTitle: { fontSize: 16, fontWeight: "800", color: COLORS.text },
  summaryBox: { backgroundColor: COLORS.bg, borderRadius: RADIUS.md, padding: 14, gap: 6 },
  summaryLine: { fontSize: 13, color: COLORS.text, fontWeight: "600" },
  confirmBox: { flex: 1, alignItems: "center", justifyContent: "center", padding: 28 },
  confirmTitle: { fontSize: 22, fontWeight: "900", color: COLORS.text, marginTop: 12 },
  confirmSub: { fontSize: 14, color: COLORS.textMuted, textAlign: "center", marginTop: 8, lineHeight: 20 },
});

