import React, { useState } from "react";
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
import * as ImagePicker from "expo-image-picker";
import { Ionicons } from "@expo/vector-icons";
import { COLORS, RADIUS, SPACING } from "../../../constants/theme";
import { useAuth } from "../../../contexts/AuthContext";
import { Card, EmptyState, PrimaryButton, StatusBadge } from "../../../components/UiComponents";
import { supabase } from "../../../services/supabase";
import { uploadEvidencePhoto } from "../../../services/storage";
import { enqueueOfflineAction, makeIdempotencyKey } from "../../../services/offlineQueue";
import type { OrgMobileDataState } from "../../../hooks/useOrgMobileData";

export function FacilityInspectorOpsScreen({
  data,
  reload,
  route,
}: {
  data: OrgMobileDataState;
  reload: () => Promise<void>;
  route?: any;
}) {
  const { orgEmployee } = useAuth();
  const initialTab = route?.params?.tab || "inspect";
  const [tab, setTab] = useState<"inspect" | "facilities" | "history">(initialTab);
  const [busy, setBusy] = useState(false);

  const [facilityName, setFacilityName] = useState(
    data.facilities[0]?.facility_name || orgEmployee?.assigned_location || "Main PHC Facility"
  );
  const [facilityId] = useState<string | null>(data.facilities[0]?.id ?? null);
  const [storageCondition, setStorageCondition] = useState("Clean & Dry");
  const [stockVerified, setStockVerified] = useState(true);
  const [batchExpiryOk, setBatchExpiryOk] = useState(true);
  const [distRecordsOk, setDistRecordsOk] = useState(true);
  const [complianceStatus, setComplianceStatus] = useState<
    "Compliant" | "Minor Issues" | "Non-Compliant" | "Action Required"
  >("Compliant");
  const [findings, setFindings] = useState("");
  const [correctiveAction, setCorrectiveAction] = useState("");
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [photoBase64, setPhotoBase64] = useState<string | null>(null);

  const pickPhoto = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      base64: true,
      quality: 0.6,
    });
    if (!res.canceled && res.assets[0]) {
      setPhotoUri(res.assets[0].uri);
      setPhotoBase64(res.assets[0].base64 ?? null);
    }
  };

  const handleSubmitInspection = async () => {
    if (!orgEmployee) return;
    if (!facilityName.trim() || !findings.trim()) {
      Alert.alert("Validation Error", "Facility name and inspection findings are required.");
      return;
    }

    setBusy(true);
    const idempotencyKey = makeIdempotencyKey("hc-insp");
    let photoUrl = "";
    try {
      if (photoUri) {
        photoUrl = await uploadEvidencePhoto(photoUri, "org-evidence", orgEmployee.id, photoBase64);
      }

      const payload = {
        inspection_code: `INSP-HC-${Date.now().toString().slice(-6)}`,
        org_id: orgEmployee.org_id,
        facility_id: facilityId,
        facility_name: facilityName.trim(),
        employee_id: orgEmployee.id,
        employee_name: orgEmployee.full_name,
        storage_condition: storageCondition,
        stock_verified: stockVerified,
        batch_expiry_ok: batchExpiryOk,
        distribution_records_ok: distRecordsOk,
        checklist_json: {
          stock_verified: stockVerified,
          batch_expiry_ok: batchExpiryOk,
          distribution_records_ok: distRecordsOk,
          storage_condition: storageCondition,
        },
        findings: findings.trim(),
        corrective_action: correctiveAction.trim(),
        photo_url: photoUrl,
        compliance_status: complianceStatus,
        idempotency_key: idempotencyKey,
      };

      const { error } = await supabase.from("healthcare_inspections").insert(payload);
      if (error) throw error;

      await supabase.from("notifications").insert({
        recipient_org_id: orgEmployee.org_id,
        recipient_role: "healthcare",
        title: `Facility Inspection: ${complianceStatus}`,
        message: `${orgEmployee.full_name} inspected ${facilityName.trim()}: ${findings.trim().slice(0, 80)}`,
        target_tab: "inspections",
        actor_name: orgEmployee.full_name,
      });

      setFindings("");
      setCorrectiveAction("");
      setPhotoUri(null);
      setPhotoBase64(null);
      await reload();
      Alert.alert("Submitted", "Inspection report synced to Healthcare Compliance Dashboard.");
      setTab("history");
    } catch {
      await enqueueOfflineAction(
        orgEmployee.org_id,
        orgEmployee.id,
        "healthcare_inspection",
        `Inspect ${facilityName.trim()}`,
        {
          inspection_code: `INSP-HC-${Date.now().toString().slice(-6)}`,
          org_id: orgEmployee.org_id,
          facility_id: facilityId,
          facility_name: facilityName.trim(),
          employee_id: orgEmployee.id,
          employee_name: orgEmployee.full_name,
          storage_condition: storageCondition,
          stock_verified: stockVerified,
          batch_expiry_ok: batchExpiryOk,
          distribution_records_ok: distRecordsOk,
          checklist_json: { stockVerified, batchExpiryOk, distRecordsOk, storageCondition },
          findings: findings.trim(),
          corrective_action: correctiveAction.trim(),
          photo_url: photoUrl,
          compliance_status: complianceStatus,
          idempotency_key: idempotencyKey,
        }
      );
      Alert.alert("Saved Offline", "Inspection queued offline for automatic sync.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <View style={styles.tabRow}>
        {[
          { key: "inspect", label: "Inspect" },
          { key: "facilities", label: "Facilities" },
          { key: "history", label: "Reports" },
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
        {tab === "inspect" && (
          <Card>
            <Text style={styles.heading}>Facility Stock & Storage Inspection</Text>
            <Text style={styles.label}>Facility Name *</Text>
            <TextInput value={facilityName} onChangeText={setFacilityName} style={styles.input} />

            <Text style={styles.label}>Storage Condition</Text>
            <View style={styles.chipRow}>
              {["Clean & Dry", "Damp / Needs Repair", "Ventilation Issue"].map((c) => (
                <TouchableOpacity
                  key={c}
                  onPress={() => setStorageCondition(c)}
                  style={[styles.chip, storageCondition === c && styles.chipActive]}
                >
                  <Text style={[styles.chipText, storageCondition === c && styles.chipTextActive]}>
                    {c}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.switchRow}>
              <Text style={styles.switchLabel}>Physical Stock Matches Register</Text>
              <Switch value={stockVerified} onValueChange={setStockVerified} />
            </View>
            <View style={styles.switchRow}>
              <Text style={styles.switchLabel}>Batch Numbers & Expiry Dates Valid</Text>
              <Switch value={batchExpiryOk} onValueChange={setBatchExpiryOk} />
            </View>
            <View style={styles.switchRow}>
              <Text style={styles.switchLabel}>Distribution Records Complete</Text>
              <Switch value={distRecordsOk} onValueChange={setDistRecordsOk} />
            </View>

            <Text style={styles.label}>Compliance Status</Text>
            <View style={styles.chipRow}>
              {(["Compliant", "Minor Issues", "Non-Compliant", "Action Required"] as const).map(
                (st) => (
                  <TouchableOpacity
                    key={st}
                    onPress={() => setComplianceStatus(st)}
                    style={[styles.chip, complianceStatus === st && styles.chipActive]}
                  >
                    <Text
                      style={[styles.chipText, complianceStatus === st && styles.chipTextActive]}
                    >
                      {st}
                    </Text>
                  </TouchableOpacity>
                )
              )}
            </View>

            <Text style={styles.label}>Findings & Remarks *</Text>
            <TextInput
              value={findings}
              onChangeText={setFindings}
              placeholder="Document stock variances, shortages, or storage notes..."
              multiline
              style={[styles.input, { minHeight: 68 }]}
            />

            <Text style={styles.label}>Corrective Action Required</Text>
            <TextInput
              value={correctiveAction}
              onChangeText={setCorrectiveAction}
              placeholder="Recommended follow-up action..."
              style={styles.input}
            />

            <TouchableOpacity onPress={pickPhoto} style={styles.photoBtn}>
              <Ionicons name="camera-outline" size={18} color={COLORS.primary} />
              <Text style={styles.photoBtnText}>
                {photoUri ? "Inspection Photo Attached ✓" : "Upload Supporting Photo (Optional)"}
              </Text>
            </TouchableOpacity>

            <PrimaryButton
              title={busy ? "Submitting..." : "Submit Inspection Report"}
              onPress={handleSubmitInspection}
              disabled={busy}
              style={{ marginTop: 14 }}
            />
          </Card>
        )}

        {tab === "facilities" && (
          <View style={{ gap: 10 }}>
            <Text style={styles.heading}>Assigned Facilities ({data.facilities.length})</Text>
            {data.facilities.length === 0 ? (
              <EmptyState
                icon="business-outline"
                title="No facilities listed"
                subtitle="Facilities added in the Healthcare Web Portal appear here."
              />
            ) : (
              data.facilities.map((f) => (
                <Card key={f.id}>
                  <View style={styles.rowBetween}>
                    <Text style={styles.rowTitle}>{f.facility_name}</Text>
                    <StatusBadge label={f.facility_type} />
                  </View>
                  <Text style={styles.rowSub}>
                    {f.facility_code} • {f.district || "District"} {f.block ? `• ${f.block}` : ""}
                  </Text>
                  <PrimaryButton
                    title="Inspect This Facility"
                    variant="outline"
                    onPress={() => {
                      setFacilityName(f.facility_name);
                      setTab("inspect");
                    }}
                    style={{ marginTop: 10 }}
                  />
                </Card>
              ))
            )}
          </View>
        )}

        {tab === "history" && (
          <View style={{ gap: 10 }}>
            <Text style={styles.heading}>
              Inspection Reports ({data.hcInspections.length})
            </Text>
            {data.hcInspections.map((r) => (
              <Card key={r.id}>
                <View style={styles.rowBetween}>
                  <Text style={styles.rowTitle}>{r.facility_name}</Text>
                  <StatusBadge label={r.compliance_status} />
                </View>
                <Text style={styles.rowSub}>
                  {r.inspection_code} • Storage: {r.storage_condition}
                </Text>
                <Text style={styles.note}>{r.findings}</Text>
              </Card>
            ))}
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
  switchRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 10,
  },
  switchLabel: { fontSize: 13, fontWeight: "600", color: COLORS.text, flex: 1 },
  photoBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 12,
    padding: 12,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.primarySoft,
    borderWidth: 1,
    borderColor: COLORS.primaryLight,
  },
  photoBtnText: { fontSize: 13, fontWeight: "700", color: COLORS.primaryDark },
  rowBetween: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  rowTitle: { fontSize: 14, fontWeight: "700", color: COLORS.text, flex: 1, marginRight: 8 },
  rowSub: { fontSize: 12, color: COLORS.textMuted, marginTop: 3 },
  note: { fontSize: 12.5, color: COLORS.text, marginTop: 5 },
});

