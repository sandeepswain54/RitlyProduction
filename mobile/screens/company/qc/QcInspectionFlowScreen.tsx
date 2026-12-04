import React, { useState } from "react";
import {
  Alert,
  Image, 
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import * as ImagePicker from "expo-image-picker";
import { Ionicons } from "@expo/vector-icons";
import { COLORS, RADIUS, SPACING } from "../../../constants/theme";
import { Card, PrimaryButton } from "../../../components/UiComponents";
import { InlineBatchQrButton } from "../../../components/InlineBatchQrButton";
import { useAuth } from "../../../contexts/AuthContext";
import { supabase } from "../../../services/supabase";
import { uploadEvidencePhoto } from "../../../services/storage";
import type { CompanyBatch, QcTemplate } from "../../../types/mobile";

type CheckVal = "Pass" | "Fail" | "N/A";

export function QcInspectionFlowScreen({
  route,
  navigation,
  templates,
  reload,
}: {
  route: any;
  navigation: any;
  templates: QcTemplate[];
  reload: () => Promise<void>;
}) {
  const { companyEmployee } = useAuth();
  const batch: CompanyBatch | null = route?.params?.batch ?? null;

  const tpl = templates.find(
    (t) => t.product_name.toLowerCase() === (batch?.product_name || "").toLowerCase()
  );

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [dimensions, setDimensions] = useState<CheckVal>("Pass");
  const [absorbency, setAbsorbency] = useState<CheckVal>("Pass");
  const [material, setMaterial] = useState<CheckVal>("Pass");
  const [packaging, setPackaging] = useState<CheckVal>("Pass");
  const [visual, setVisual] = useState<CheckVal>("Pass");
  const [decision, setDecision] = useState<"Approved" | "Rejected" | "Reinspection">("Approved");
  const [remarks, setRemarks] = useState("");
  const [photo, setPhoto] = useState<{ uri: string; base64?: string | null } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  if (!batch) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.confirmBox}>
          <Text style={styles.confirmTitle}>No Batch Selected</Text>
          <Text style={styles.confirmSub}>Please select a batch from the Batch Quality Queue.</Text>
          <PrimaryButton title="Go Back" onPress={() => navigation.goBack()} style={{ marginTop: 18, width: "100%" }} />
        </View>
      </SafeAreaView>
    );
  }

  const pickPhoto = async (useCamera: boolean) => {
    const perm = useCamera
      ? await ImagePicker.requestCameraPermissionsAsync()
      : await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert("Permission Required", "Camera or photo library access is needed.");
      return;
    }
    const res = useCamera
      ? await ImagePicker.launchCameraAsync({ quality: 0.7, base64: true })
      : await ImagePicker.launchImageLibraryAsync({ quality: 0.7, base64: true });

    if (!res.canceled && res.assets?.[0]?.uri) {
      setPhoto({ uri: res.assets[0].uri, base64: res.assets[0].base64 });
    }
  };

  const handleSubmit = async () => {
    if (!companyEmployee) return;
    setSubmitting(true);
    try {
      let reportUrl = "";
      if (photo) {
        reportUrl = await uploadEvidencePhoto(
          photo.uri,
          "qc-evidence",
          companyEmployee.id,
          photo.base64
        );
      }

      const dbResult =
        decision === "Approved" ? "Pass" : decision === "Rejected" ? "Fail" : "In Progress";
      const nextQualityStatus =
        decision === "Approved"
          ? "Approved"
          : decision === "Rejected"
          ? "Rejected"
          : "Under Testing";
      const nextBatchStatus =
        decision === "Approved"
          ? "Active"
          : decision === "Rejected"
          ? "Rejected"
          : "Under Quality Review";

      const { error: qcErr } = await supabase.from("quality_inspections").insert({
        company_id: companyEmployee.company_id,
        batch_id: batch.id,
        batch_no: batch.batch_no,
        product_name: batch.product_name,
        test_type: "Mobile Batch QC Inspection",
        testing_lab: `${companyEmployee.manufacturing_unit} QC`,
        inspection_date: new Date().toISOString().slice(0, 10),
        test_parameters: `Dimensions:${dimensions}, Absorbency:${absorbency}, Material:${material}, Packaging:${packaging}, Visual:${visual}`,
        expected_spec: tpl
          ? `${tpl.dimensions_spec} | ${tpl.absorbency_spec}`
          : "Standard Quality Spec",
        actual_result: decision,
        result: dbResult,
        quality_officer: companyEmployee.full_name,
        remarks: remarks.trim(),
        report_url: reportUrl,
      });
      if (qcErr) throw new Error(qcErr.message);

      const { error: bErr } = await supabase
        .from("batches")
        .update({
          quality_status: nextQualityStatus,
          status: nextBatchStatus,
        })
        .eq("id", batch.id)
        .eq("org_id", companyEmployee.company_id);
      if (bErr) throw new Error(bErr.message);

      await supabase.from("batch_history").insert({
        company_id: companyEmployee.company_id,
        batch_id: batch.id,
        batch_no: batch.batch_no,
        action: `Mobile QC: ${decision}`,
        details: `QC Inspector ${companyEmployee.full_name} marked batch ${decision}`,
        performed_by: companyEmployee.email,
      });

      await reload();
      setDone(true);
    } catch (err: any) {
      Alert.alert("QC Submission Failed", err?.message || "Could not save QC inspection.");
    } finally {
      setSubmitting(false);
    }
  };

  if (done) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.confirmBox}>
          <Ionicons name="shield-checkmark" size={64} color={COLORS.success} />
          <Text style={styles.confirmTitle}>QC Result Saved</Text>
          <Text style={styles.confirmSub}>
            Batch {batch.batch_no} is now marked as {decision} and synced to the Company Web Portal.
          </Text>
          <PrimaryButton title="Back to Dashboard" onPress={() => navigation.goBack()} style={{ marginTop: 22, width: "100%" }} />
        </View>
      </SafeAreaView>
    );
  }

  const checks: { label: string; spec?: string; val: CheckVal; set: (v: CheckVal) => void }[] = [
    { label: "Product Dimensions", spec: tpl?.dimensions_spec, val: dimensions, set: setDimensions },
    { label: "Absorbency Test", spec: tpl?.absorbency_spec, val: absorbency, set: setAbsorbency },
    { label: "Material Quality", spec: tpl?.material_spec, val: material, set: setMaterial },
    { label: "Sealing & Packaging", spec: tpl?.packaging_spec, val: packaging, set: setPackaging },
    { label: "Visual Inspection", spec: tpl?.visual_spec, val: visual, set: setVisual },
  ];

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <InlineBatchQrButton
          expectedBatchNo={batch?.batch_no}
          label="Scan Batch QR to Verify Before QC"
          onVerified={() => {}}
        />
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={20} color={COLORS.text} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Batch Inspection</Text>
          <View style={{ width: 36 }} />
        </View>

        <View style={styles.stepper}>
          {[
            { n: 1, label: "Details" },
            { n: 2, label: "Tests" },
            { n: 3, label: "Result" },
          ].map((s) => (
            <TouchableOpacity key={s.n} onPress={() => setStep(s.n as 1 | 2 | 3)} style={styles.stepItem}>
              <View style={[styles.stepCircle, step >= s.n && styles.stepCircleActive]}>
                <Text style={[styles.stepNum, step >= s.n && styles.stepNumActive]}>{s.n}</Text>
              </View>
              <Text style={styles.stepLabel}>{s.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {step === 1 && (
          <Card style={{ gap: 10 }}>
            <Text style={styles.sectionTitle}>Batch Details</Text>
            <Text style={styles.detailLine}>Batch No: {batch.batch_no}</Text>
            <Text style={styles.detailLine}>Product: {batch.product_name}</Text>
            <Text style={styles.detailLine}>Quantity: {batch.quantity.toLocaleString()} packs</Text>
            <Text style={styles.detailLine}>Unit: {batch.unit_location}</Text>
            <PrimaryButton title="Next: Quality Tests" onPress={() => setStep(2)} style={{ marginTop: 10 }} />
          </Card>
        )}

        {step === 2 && (
          <Card style={{ gap: 14 }}>
            <Text style={styles.sectionTitle}>Quality Check Template</Text>
            {checks.map((c) => (
              <View key={c.label} style={styles.checkBlock}>
                <Text style={styles.checkTitle}>{c.label}</Text>
                {c.spec ? <Text style={styles.specText}>{c.spec}</Text> : null}
                <View style={styles.chipWrap}>
                  {(["Pass", "Fail", "N/A"] as CheckVal[]).map((opt) => (
                    <TouchableOpacity
                      key={opt}
                      onPress={() => c.set(opt)}
                      style={[styles.chip, c.val === opt && styles.chipActive]}
                    >
                      <Text style={[styles.chipText, c.val === opt && styles.chipTextActive]}>{opt}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            ))}
            <PrimaryButton title="Next: Approval & Evidence" onPress={() => setStep(3)} />
          </Card>
        )}

        {step === 3 && (
          <Card style={{ gap: 12 }}>
            <Text style={styles.sectionTitle}>Final QC Decision</Text>
            <View style={styles.chipWrap}>
              {(["Approved", "Rejected", "Reinspection"] as const).map((d) => (
                <TouchableOpacity
                  key={d}
                  onPress={() => setDecision(d)}
                  style={[styles.chip, decision === d && styles.chipActive]}
                >
                  <Text style={[styles.chipText, decision === d && styles.chipTextActive]}>{d}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.checkTitle}>Remarks</Text>
            <TextInput
              value={remarks}
              onChangeText={setRemarks}
              placeholder="Enter QC observations..."
              multiline
              style={[styles.input, { height: 74, textAlignVertical: "top" }]}
            />

            <View style={{ flexDirection: "row", gap: 10 }}>
              <PrimaryButton title="Take Photo" variant="outline" onPress={() => pickPhoto(true)} style={{ flex: 1 }} />
              <PrimaryButton title="Gallery" variant="outline" onPress={() => pickPhoto(false)} style={{ flex: 1 }} />
            </View>

            {photo && <Image source={{ uri: photo.uri }} style={styles.previewImg} />}

            <PrimaryButton title="Submit QC Result" onPress={handleSubmit} loading={submitting} />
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
  sectionTitle: { fontSize: 16, fontWeight: "800", color: COLORS.text },
  detailLine: { fontSize: 14, color: COLORS.text, fontWeight: "600" },
  checkBlock: { borderBottomWidth: 1, borderBottomColor: COLORS.bg, paddingBottom: 10 },
  checkTitle: { fontSize: 13.5, fontWeight: "700", color: COLORS.text },
  specText: { fontSize: 11.5, color: COLORS.textMuted, marginTop: 2 },
  chipWrap: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 8 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.bg,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  chipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  chipText: { fontSize: 12, fontWeight: "700", color: COLORS.textMuted },
  chipTextActive: { color: COLORS.white },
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
  previewImg: { width: 96, height: 96, borderRadius: RADIUS.md },
  confirmBox: { flex: 1, alignItems: "center", justifyContent: "center", padding: 28 },
  confirmTitle: { fontSize: 22, fontWeight: "900", color: COLORS.text, marginTop: 12 },
  confirmSub: { fontSize: 14, color: COLORS.textMuted, textAlign: "center", marginTop: 8 },
});

