import React, { useMemo, useState } from "react";
import {
  Alert,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { COLORS, RADIUS, SPACING } from "../../../constants/theme";
import { useAuth } from "../../../contexts/AuthContext";
import { Card, EmptyState, PrimaryButton, StatusBadge } from "../../../components/UiComponents";
import { supabase } from "../../../services/supabase";
import { enqueueOfflineAction, makeIdempotencyKey } from "../../../services/offlineQueue";
import type { OrgMobileDataState } from "../../../hooks/useOrgMobileData";

export function HealthcareWorkerOpsScreen({
  data,
  reload,
  route,
}: {
  data: OrgMobileDataState;
  reload: () => Promise<void>;
  route?: any;
}) {
  const { orgEmployee } = useAuth();
  const initialTab = route?.params?.tab || "provide";
  const [tab, setTab] = useState<"provide" | "history">(initialTab);
  const [busy, setBusy] = useState(false);

  const validBatches = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10);
    return data.hcInventory.filter(
      (i) => i.available_qty > 0 && (!i.expiry_date || i.expiry_date > today)
    );
  }, [data.hcInventory]);

  const [selectedInvId, setSelectedInvId] = useState<string>(validBatches[0]?.id || "");
  const selectedInv = validBatches.find((b) => b.id === selectedInvId) || validBatches[0];

  const [patientType, setPatientType] = useState("Patient (OPD)");
  const [patientRef, setPatientRef] = useState("");
  const [quantity, setQuantity] = useState("3");
  const [purpose, setPurpose] = useState("Menstrual hygiene support");
  const [counsellingNotes, setCounsellingNotes] = useState("");
  const [followUpDate, setFollowUpDate] = useState("");
  const [consentGiven, setConsentGiven] = useState(true);

  const handleProvide = async () => {
    if (!orgEmployee) return;
    if (!selectedInv) {
      Alert.alert(
        "No Available Stock",
        "No non-expired stock batches are currently available. Ask your Pharmacist to receive supplies."
      );
      return;
    }
    const qty = Number(quantity);
    if (!Number.isFinite(qty) || qty <= 0) {
      Alert.alert("Validation Error", "Enter a valid quantity (> 0).");
      return;
    }
    if (qty > selectedInv.available_qty) {
      Alert.alert(
        "Insufficient Stock",
        `Requested ${qty}, but only ${selectedInv.available_qty} available in batch ${selectedInv.batch_no}.`
      );
      return;
    }
    if (!consentGiven) {
      Alert.alert("Consent Required", "Patient consent is required before recording distribution.");
      return;
    }

    setBusy(true);
    const idempotencyKey = makeIdempotencyKey("hc-issue");
    const rpcPayload = {
      p_org_id: orgEmployee.org_id,
      p_facility_name: selectedInv.facility_name || orgEmployee.assigned_location || "Main Facility",
      p_employee_id: orgEmployee.id,
      p_employee_name: orgEmployee.full_name,
      p_issued_to_name: patientRef.trim() || patientType,
      p_patient_ref: patientRef.trim(),
      p_patient_category: patientType,
      p_distribution_purpose: purpose.trim() || "Menstrual hygiene support",
      p_product_name: selectedInv.product_name,
      p_batch_no: selectedInv.batch_no,
      p_quantity: qty,
      p_counselling_notes: counsellingNotes.trim(),
      p_follow_up_date: followUpDate.trim() || null,
      p_consent_given: true,
      p_idempotency_key: idempotencyKey,
    };

    try {
      const { error } = await supabase.rpc("issue_healthcare_stock", rpcPayload);
      if (error) throw error;

      setPatientRef("");
      setCounsellingNotes("");
      await reload();
      Alert.alert("Issued", `${qty} pack(s) issued and facility inventory updated atomically.`);
    } catch (err: any) {
      const msg = err?.message || "Error issuing stock";
      if (msg.includes("Insufficient stock") || msg.includes("expired")) {
        Alert.alert("Blocked", msg);
      } else {
        await enqueueOfflineAction(
          orgEmployee.org_id,
          orgEmployee.id,
          "healthcare_issue",
          `Issue ${qty} ${selectedInv.product_name}`,
          rpcPayload
        );
        Alert.alert("Saved Offline", "Distribution queued safely for offline sync.");
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <View style={styles.tabRow}>
        {[
          { key: "provide", label: "Provide Products" },
          { key: "history", label: "Counselling & Follow-up" },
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
        {tab === "provide" && (
          <Card>
            <Text style={styles.heading}>Provide Products & Counselling</Text>

            <Text style={styles.label}>Select Available Batch *</Text>
            {validBatches.length === 0 ? (
              <Text style={styles.warnText}>
                No non-expired stock batches available in facility inventory.
              </Text>
            ) : (
              <View style={{ gap: 6, marginTop: 4 }}>
                {validBatches.map((b) => {
                  const active = (selectedInv?.id ?? "") === b.id;
                  return (
                    <TouchableOpacity
                      key={b.id}
                      onPress={() => setSelectedInvId(b.id)}
                      style={[styles.batchItem, active && styles.batchItemActive]}
                    >
                      <Text style={styles.batchTitle}>
                        {b.product_name} • Batch {b.batch_no}
                      </Text>
                      <Text style={styles.batchSub}>
                        Avail: {b.available_qty} • Exp: {b.expiry_date || "N/A"}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}

            <Text style={styles.label}>Patient Type</Text>
            <View style={styles.chipRow}>
              {["Patient (OPD)", "Adolescent", "Maternal", "Community"].map((pt) => (
                <TouchableOpacity
                  key={pt}
                  onPress={() => setPatientType(pt)}
                  style={[styles.chip, patientType === pt && styles.chipActive]}
                >
                  <Text style={[styles.chipText, patientType === pt && styles.chipTextActive]}>
                    {pt}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.label}>Patient ID / Reg. No. (Minimal Record)</Text>
            <TextInput
              value={patientRef}
              onChangeText={setPatientRef}
              placeholder="e.g. OPD-2026-00125"
              style={styles.input}
            />

            <Text style={styles.label}>Quantity (Packs) *</Text>
            <TextInput
              value={quantity}
              onChangeText={setQuantity}
              keyboardType="numeric"
              style={styles.input}
            />

            <Text style={styles.label}>Consultation / Purpose</Text>
            <TextInput value={purpose} onChangeText={setPurpose} style={styles.input} />

            <Text style={styles.label}>Counselling Notes</Text>
            <TextInput
              value={counsellingNotes}
              onChangeText={setCounsellingNotes}
              placeholder="Hygiene advice, pain management or cup usage notes..."
              multiline
              style={[styles.input, { minHeight: 64 }]}
            />

            <Text style={styles.label}>Follow-up Date (YYYY-MM-DD, Optional)</Text>
            <TextInput
              value={followUpDate}
              onChangeText={setFollowUpDate}
              placeholder="2026-12-20"
              style={styles.input}
            />

            <View style={styles.consentRow}>
              <Switch value={consentGiven} onValueChange={setConsentGiven} />
              <Text style={styles.consentText}>
                Patient / beneficiary consent obtained for minimal support record.
              </Text>
            </View>

            <PrimaryButton
              title={busy ? "Issuing..." : "Issue & Record Support"}
              onPress={handleProvide}
              disabled={busy || validBatches.length === 0}
              style={{ marginTop: 14 }}
            />
          </Card>
        )}

        {tab === "history" && (
          <View style={{ gap: 10 }}>
            <Text style={styles.heading}>
              Distribution & Follow-ups ({data.hcIssues.length})
            </Text>
            {data.hcIssues.length === 0 ? (
              <EmptyState
                icon="medkit-outline"
                title="No distributions yet"
                subtitle="Issued patient products and counselling logs appear here."
              />
            ) : (
              data.hcIssues.map((iss) => (
                <Card key={iss.id}>
                  <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                    <Text style={styles.batchTitle}>{iss.product_name}</Text>
                    <StatusBadge label={`${iss.quantity} packs`} />
                  </View>
                  <Text style={styles.batchSub}>
                    {iss.issue_code} • {iss.patient_category} • Batch {iss.batch_no}
                  </Text>
                  {iss.counselling_notes ? (
                    <Text style={styles.note}>Counselling: {iss.counselling_notes}</Text>
                  ) : null}
                  {iss.follow_up_date ? (
                    <Text style={styles.followUp}>Follow-up: {iss.follow_up_date}</Text>
                  ) : null}
                </Card>
              ))
            )}
          </View>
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
    gap: 8,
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
  tabText: { fontSize: 12, fontWeight: "700", color: COLORS.textMuted },
  tabTextActive: { color: COLORS.white },
  container: { padding: SPACING.md, paddingBottom: 30 },
  heading: { fontSize: 17, fontWeight: "800", color: COLORS.text, marginBottom: 10 },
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
  warnText: { fontSize: 12.5, color: COLORS.danger, fontWeight: "600", marginTop: 4 },
  batchItem: {
    padding: 10,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.white,
  },
  batchItemActive: { borderColor: COLORS.primary, backgroundColor: COLORS.primarySoft },
  batchTitle: { fontSize: 13.5, fontWeight: "700", color: COLORS.text },
  batchSub: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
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
  consentRow: { flexDirection: "row", alignItems: "center", gap: 10, marginTop: 12 },
  consentText: { flex: 1, fontSize: 12, color: COLORS.textMuted },
  note: { fontSize: 12, color: COLORS.textLight, marginTop: 4 },
  followUp: { fontSize: 12, fontWeight: "700", color: COLORS.primary, marginTop: 4 },
});

