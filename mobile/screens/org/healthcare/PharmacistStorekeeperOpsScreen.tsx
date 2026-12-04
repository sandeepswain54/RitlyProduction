import React, { useMemo, useState } from "react";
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
import { COLORS, RADIUS, SPACING } from "../../../constants/theme";
import { useAuth } from "../../../contexts/AuthContext";
import { Card, EmptyState, PrimaryButton, StatusBadge } from "../../../components/UiComponents";
import { InlineBatchQrButton } from "../../../components/InlineBatchQrButton";
import { supabase } from "../../../services/supabase";
import { makeIdempotencyKey } from "../../../services/offlineQueue";
import type { OrgMobileDataState } from "../../../hooks/useOrgMobileData";

export function PharmacistStorekeeperOpsScreen({
  data,
  reload,
  route,
}: {
  data: OrgMobileDataState;
  reload: () => Promise<void>;
  route?: any;
}) {
  const { orgEmployee } = useAuth();
  const initialTab = route?.params?.tab || "inventory";
  const [tab, setTab] = useState<"inventory" | "receive" | "issue" | "adjust">(initialTab);
  const [busy, setBusy] = useState(false);

  // Receive GRN state
  const [poNo, setPoNo] = useState("");
  const [supplier, setSupplier] = useState("Central Warehouse");
  const [recProduct, setRecProduct] = useState("Sanitary Pads (Regular)");
  const [recBatch, setRecBatch] = useState("HC-2026-01");
  const [recExpiry, setRecExpiry] = useState("2028-06-30");
  const [expectedQty, setExpectedQty] = useState("500");
  const [receivedQty, setReceivedQty] = useState("500");
  const [damagedQty, setDamagedQty] = useState("0");
  const [recRemarks, setRecRemarks] = useState("");

  // Issue to Healthcare Worker state
  const validBatches = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10);
    return data.hcInventory.filter(
      (i) => i.available_qty > 0 && (!i.expiry_date || i.expiry_date > today)
    );
  }, [data.hcInventory]);
  const [selectedBatchId, setSelectedBatchId] = useState<string>(validBatches[0]?.id || "");
  const activeBatch = validBatches.find((b) => b.id === selectedBatchId) || validBatches[0];
  const [issueToName, setIssueToName] = useState("OPD / Ward Staff");
  const [issueQty, setIssueQty] = useState("20");

  // Adjustment / Replenishment state
  const [adjType, setAdjType] = useState<"Damaged" | "Expired" | "Audit Correction">("Damaged");
  const [adjQty, setAdjQty] = useState("5");
  const [adjReason, setAdjReason] = useState("");
  const [reqProduct, setReqProduct] = useState("Sanitary Pads (Regular)");
  const [reqQty, setReqQty] = useState("1000");

  const handleReceiveGrn = async () => {
    if (!orgEmployee) return;
    const rQty = Number(receivedQty);
    const eQty = Number(expectedQty);
    const dQty = Number(damagedQty || 0);
    if (!recProduct.trim() || !recBatch.trim() || !Number.isFinite(rQty) || rQty < 0) {
      Alert.alert("Validation Error", "Enter valid product, batch, and received quantity.");
      return;
    }

    setBusy(true);
    try {
      const { data: res, error } = await supabase.rpc("receive_healthcare_supply", {
        p_org_id: orgEmployee.org_id,
        p_facility_id: orgEmployee.assigned_facility_id || null,
        p_facility_name: orgEmployee.assigned_location || "Main Facility",
        p_employee_id: orgEmployee.id,
        p_employee_name: orgEmployee.full_name,
        p_po_or_shipment_no: poNo.trim(),
        p_supplier_name: supplier.trim(),
        p_product_name: recProduct.trim(),
        p_batch_no: recBatch.trim(),
        p_expiry_date: recExpiry.trim() || null,
        p_expected_qty: Number.isFinite(eQty) ? eQty : rQty,
        p_received_qty: rQty,
        p_damaged_qty: Number.isFinite(dQty) ? dQty : 0,
        p_remarks: recRemarks.trim(),
      });
      if (error) throw error;

      setPoNo("");
      setRecRemarks("");
      await reload();
      Alert.alert("GRN Recorded", `GRN ${(res as any)?.grn_no || ""} verified and inventory updated.`);
      setTab("inventory");
    } catch (err: any) {
      Alert.alert("Error", err?.message || "Failed to record GRN.");
    } finally {
      setBusy(false);
    }
  };

  const handleIssueToStaff = async () => {
    if (!orgEmployee || !activeBatch) return;
    const qty = Number(issueQty);
    if (!Number.isFinite(qty) || qty <= 0) {
      Alert.alert("Validation Error", "Enter a valid quantity (> 0).");
      return;
    }
    if (qty > activeBatch.available_qty) {
      Alert.alert("Insufficient Stock", `Only ${activeBatch.available_qty} available.`);
      return;
    }

    setBusy(true);
    try {
      const { error } = await supabase.rpc("issue_healthcare_stock", {
        p_org_id: orgEmployee.org_id,
        p_facility_name: activeBatch.facility_name,
        p_employee_id: orgEmployee.id,
        p_employee_name: orgEmployee.full_name,
        p_issued_to_name: issueToName.trim() || "Authorized Staff",
        p_patient_ref: "",
        p_patient_category: "Department Issue",
        p_distribution_purpose: "Authorized Healthcare Worker Issue",
        p_product_name: activeBatch.product_name,
        p_batch_no: activeBatch.batch_no,
        p_quantity: qty,
        p_counselling_notes: "",
        p_follow_up_date: null,
        p_consent_given: true,
        p_idempotency_key: makeIdempotencyKey("ph-iss"),
      });
      if (error) throw error;

      await reload();
      Alert.alert("Issued", `${qty} units issued to ${issueToName}.`);
      setTab("inventory");
    } catch (err: any) {
      Alert.alert("Blocked", err?.message || "Failed to issue stock.");
    } finally {
      setBusy(false);
    }
  };

  const handleStockAdjustment = async () => {
    if (!orgEmployee || !activeBatch) return;
    const qty = Number(adjQty);
    if (!Number.isFinite(qty) || qty <= 0) {
      Alert.alert("Validation Error", "Enter a valid adjustment quantity.");
      return;
    }
    if (qty > activeBatch.available_qty) {
      Alert.alert("Blocked", "Adjustment cannot make available stock negative.");
      return;
    }
    setBusy(true);
    try {
      const nextAvail = activeBatch.available_qty - qty;
      const { error: invErr } = await supabase
        .from("healthcare_inventory")
        .update({
          available_qty: nextAvail,
          damaged_qty: (activeBatch.damaged_qty || 0) + qty,
          status: nextAvail === 0 ? "Depleted" : nextAvail <= 25 ? "Low Stock" : activeBatch.status,
          updated_at: new Date().toISOString(),
        })
        .eq("id", activeBatch.id);
      if (invErr) throw invErr;

      const { error: adjErr } = await supabase.from("healthcare_stock_adjustments").insert({
        org_id: orgEmployee.org_id,
        facility_id: activeBatch.facility_id,
        facility_name: activeBatch.facility_name,
        employee_id: orgEmployee.id,
        employee_name: orgEmployee.full_name,
        product_name: activeBatch.product_name,
        batch_no: activeBatch.batch_no,
        adjustment_type: adjType,
        quantity: qty,
        reason: adjReason.trim(),
      });
      if (adjErr) throw adjErr;

      setAdjReason("");
      await reload();
      Alert.alert("Adjusted", `${adjType} adjustment of ${qty} units recorded.`);
    } catch (err: any) {
      Alert.alert("Error", err?.message || "Failed to adjust stock.");
    } finally {
      setBusy(false);
    }
  };

  const handleReplenishment = async () => {
    if (!orgEmployee) return;
    const qty = Number(reqQty);
    if (!reqProduct.trim() || !Number.isFinite(qty) || qty <= 0) {
      Alert.alert("Validation Error", "Enter valid product and quantity.");
      return;
    }
    setBusy(true);
    try {
      const { error } = await supabase.from("supply_requests").insert({
        request_code: `REQ-HC-${Date.now().toString().slice(-6)}`,
        requester_org_id: orgEmployee.org_id,
        requester_name: orgEmployee.assigned_location || "Healthcare Facility",
        requester_type: "Healthcare Organization",
        product_name: reqProduct.trim(),
        quantity: qty,
        status: "Pending",
      });
      if (error) throw error;

      await supabase.from("notifications").insert({
        recipient_org_id: orgEmployee.org_id,
        recipient_role: "healthcare",
        title: "Replenishment Request Submitted",
        message: `${orgEmployee.full_name} requested ${qty} units of ${reqProduct.trim()}.`,
        target_tab: "request",
        actor_name: orgEmployee.full_name,
      });

      await reload();
      Alert.alert("Requested", "Replenishment request sent to authorized administrators.");
    } catch (err: any) {
      Alert.alert("Error", err?.message || "Failed to submit replenishment request.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <View style={styles.tabRow}>
        {[
          { key: "inventory", label: "Inventory" },
          { key: "receive", label: "Receive GRN" },
          { key: "issue", label: "Issue" },
          { key: "adjust", label: "Adjust/Req" },
        ].map((t) => (
          <TouchableOpacity
            key={t.key}
            onPress={() => setTab(t.key as any)}
            style={[styles.tabBtn, tab === t.key && styles.tabBtnActive]}
          >
            <Text style={[styles.tabText, tab === t.key && styles.tabTextActive]}>
              {t.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView contentContainerStyle={styles.container}>
        {tab === "inventory" && (
          <View style={{ gap: 10 }}>
            <Text style={styles.heading}>
              Facility Batches & Expiry ({data.hcInventory.length})
            </Text>
            {data.hcInventory.length === 0 ? (
              <EmptyState
                icon="cube-outline"
                title="Inventory is empty"
                subtitle="Use Receive GRN to record incoming warehouse supplies."
              />
            ) : (
              data.hcInventory.map((inv) => (
                <Card key={inv.id}>
                  <View style={styles.rowBetween}>
                    <Text style={styles.rowTitle}>{inv.product_name}</Text>
                    <StatusBadge label={inv.status} />
                  </View>
                  <Text style={styles.rowSub}>
                    Batch {inv.batch_no} • {inv.facility_name}
                  </Text>
                  <Text style={styles.stockLine}>
                    Available: {inv.available_qty} • Allocated: {inv.allocated_qty} • Exp:{" "}
                    {inv.expiry_date || "N/A"}
                  </Text>
                </Card>
              ))
            )}
          </View>
        )}

        {tab === "receive" && (
          <Card>
            <Text style={styles.heading}>Receive Supplies & GRN Verification</Text>
            <InlineBatchQrButton
              label="Scan Incoming Batch QR (Auto-Fill)"
              onVerified={(b) => {
                setRecProduct(b.product_name);
                setRecBatch(b.batch_no);
                if (b.expiry_date) setRecExpiry(b.expiry_date);
                setExpectedQty(String(b.available_qty || b.quantity));
                setReceivedQty(String(b.available_qty || b.quantity));
              }}
            />
            {data.shipments.length > 0 && (
              <>
                <Text style={styles.label}>Quick Fill from Incoming Shipment</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginVertical: 4 }}>
                  <View style={{ flexDirection: "row", gap: 8 }}>
                    {data.shipments.slice(0, 5).map((sh) => (
                      <TouchableOpacity
                        key={sh.id}
                        onPress={() => {
                          setPoNo(sh.shipment_no || "");
                          setRecProduct(sh.product_name || "Sanitary Pads (Regular)");
                          setExpectedQty(String(sh.quantity || 100));
                          setReceivedQty(String(sh.quantity || 100));
                        }}
                        style={styles.chip}
                      >
                        <Text style={styles.chipText}>
                          {sh.shipment_no} ({sh.quantity})
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </ScrollView>
              </>
            )}

            <Text style={styles.label}>PO / Shipment Reference</Text>
            <TextInput value={poNo} onChangeText={setPoNo} placeholder="SHP-2026-..." style={styles.input} />
            <Text style={styles.label}>Supplier / Warehouse</Text>
            <TextInput value={supplier} onChangeText={setSupplier} style={styles.input} />
            <Text style={styles.label}>Product Name *</Text>
            <TextInput value={recProduct} onChangeText={setRecProduct} style={styles.input} />
            <Text style={styles.label}>Batch Number *</Text>
            <TextInput value={recBatch} onChangeText={setRecBatch} style={styles.input} />
            <Text style={styles.label}>Expiry Date (YYYY-MM-DD)</Text>
            <TextInput value={recExpiry} onChangeText={setRecExpiry} style={styles.input} />
            <Text style={styles.label}>Expected Quantity</Text>
            <TextInput value={expectedQty} onChangeText={setExpectedQty} keyboardType="numeric" style={styles.input} />
            <Text style={styles.label}>Received Quantity *</Text>
            <TextInput value={receivedQty} onChangeText={setReceivedQty} keyboardType="numeric" style={styles.input} />
            <Text style={styles.label}>Damaged Quantity</Text>
            <TextInput value={damagedQty} onChangeText={setDamagedQty} keyboardType="numeric" style={styles.input} />
            <Text style={styles.label}>Verification Remarks</Text>
            <TextInput value={recRemarks} onChangeText={setRecRemarks} style={styles.input} />
            <PrimaryButton
              title={busy ? "Verifying..." : "Verify & Post GRN"}
              onPress={handleReceiveGrn}
              disabled={busy}
              style={{ marginTop: 14 }}
            />
          </Card>
        )}

        {tab === "issue" && (
          <Card>
            <Text style={styles.heading}>Issue to Authorized Healthcare Worker</Text>
            <Text style={styles.label}>Select Non-Expired Batch</Text>
            {validBatches.map((b) => (
              <TouchableOpacity
                key={b.id}
                onPress={() => setSelectedBatchId(b.id)}
                style={[styles.batchBox, activeBatch?.id === b.id && styles.batchBoxActive]}
              >
                <Text style={styles.rowTitle}>
                  {b.product_name} ({b.batch_no})
                </Text>
                <Text style={styles.rowSub}>
                  Available: {b.available_qty} • Exp: {b.expiry_date || "N/A"}
                </Text>
              </TouchableOpacity>
            ))}
            <Text style={styles.label}>Authorized Recipient / Department *</Text>
            <TextInput value={issueToName} onChangeText={setIssueToName} style={styles.input} />
            <Text style={styles.label}>Quantity to Issue *</Text>
            <TextInput value={issueQty} onChangeText={setIssueQty} keyboardType="numeric" style={styles.input} />
            <PrimaryButton
              title={busy ? "Issuing..." : "Issue Stock"}
              onPress={handleIssueToStaff}
              disabled={busy || validBatches.length === 0}
              style={{ marginTop: 14 }}
            />
          </Card>
        )}

        {tab === "adjust" && (
          <>
            <Card>
              <Text style={styles.heading}>Stock Adjustment (Damaged / Expired)</Text>
              <Text style={styles.label}>Adjustment Type</Text>
              <View style={styles.chipRow}>
                {(["Damaged", "Expired", "Audit Correction"] as const).map((t) => (
                  <TouchableOpacity
                    key={t}
                    onPress={() => setAdjType(t)}
                    style={[styles.chip, adjType === t && styles.chipActive]}
                  >
                    <Text style={[styles.chipText, adjType === t && styles.chipTextActive]}>{t}</Text>
                  </TouchableOpacity>
                ))}
              </View>
              <Text style={styles.label}>Quantity *</Text>
              <TextInput value={adjQty} onChangeText={setAdjQty} keyboardType="numeric" style={styles.input} />
              <Text style={styles.label}>Reason</Text>
              <TextInput value={adjReason} onChangeText={setAdjReason} style={styles.input} />
              <PrimaryButton
                title={busy ? "Saving..." : "Record Adjustment"}
                onPress={handleStockAdjustment}
                disabled={busy || !activeBatch}
                style={{ marginTop: 12 }}
              />
            </Card>

            <Card style={{ marginTop: 14 }}>
              <Text style={styles.heading}>Submit Replenishment Request</Text>
              <Text style={styles.label}>Product *</Text>
              <TextInput value={reqProduct} onChangeText={setReqProduct} style={styles.input} />
              <Text style={styles.label}>Quantity Needed *</Text>
              <TextInput value={reqQty} onChangeText={setReqQty} keyboardType="numeric" style={styles.input} />
              <PrimaryButton
                title={busy ? "Sending..." : "Submit Stock Request"}
                variant="outline"
                onPress={handleReplenishment}
                disabled={busy}
                style={{ marginTop: 12 }}
              />
            </Card>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  tabRow: {
    flexDirection: "row",
    paddingHorizontal: SPACING.md,
    paddingVertical: 10,
    gap: 6,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.cardMuted,
    alignItems: "center",
  },
  tabBtnActive: { backgroundColor: COLORS.primary },
  tabText: { fontSize: 11.5, fontWeight: "700", color: COLORS.textMuted },
  tabTextActive: { color: COLORS.white },
  container: { padding: SPACING.md, paddingBottom: 30 },
  heading: { fontSize: 16.5, fontWeight: "800", color: COLORS.text, marginBottom: 10 },
  label: { fontSize: 12, fontWeight: "700", color: COLORS.textMuted, marginTop: 10, marginBottom: 4 },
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
  rowBetween: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  rowTitle: { fontSize: 14, fontWeight: "700", color: COLORS.text },
  rowSub: { fontSize: 12, color: COLORS.textMuted, marginTop: 3 },
  stockLine: { fontSize: 12.5, fontWeight: "700", color: COLORS.primaryDark, marginTop: 5 },
  batchBox: {
    padding: 10,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.white,
    marginTop: 6,
  },
  batchBoxActive: { borderColor: COLORS.primary, backgroundColor: COLORS.primarySoft },
  chipRow: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: 4 },
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.white,
  },
  chipActive: { backgroundColor: COLORS.primarySoft, borderColor: COLORS.primary },
  chipText: { fontSize: 12, fontWeight: "600", color: COLORS.textMuted },
  chipTextActive: { color: COLORS.primaryDark, fontWeight: "700" },
});

