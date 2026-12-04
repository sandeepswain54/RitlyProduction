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
import { Card, PrimaryButton, StatusBadge } from "../../../components/UiComponents";
import { InlineBatchQrButton } from "../../../components/InlineBatchQrButton";
import { supabase } from "../../../services/supabase";
import { uploadEvidencePhoto } from "../../../services/storage";
import { enqueueOfflineAction, makeIdempotencyKey } from "../../../services/offlineQueue";
import type { OrgMobileDataState } from "../../../hooks/useOrgMobileData";

export function NgoFieldWorkerOpsScreen({
  data,
  reload,
  route,
}: {
  data: OrgMobileDataState;
  reload: () => Promise<void>;
  route?: any;
}) {
  const { orgEmployee } = useAuth();
  const initialTab = route?.params?.tab || "distribute";
  const [tab, setTab] = useState<"distribute" | "beneficiary" | "shortage">(initialTab);
  const [busy, setBusy] = useState(false);

  // Distribution form
  const [productName, setProductName] = useState("Sanitary Pads (Regular)");
  const [batchNo, setBatchNo] = useState("B-2026-01");
  const [quantity, setQuantity] = useState("50");
  const [category, setCategory] = useState("Adolescent Girls");
  const [village, setVillage] = useState(orgEmployee?.village || "");
  const [block, setBlock] = useState(orgEmployee?.block || "");
  const [proofUri, setProofUri] = useState<string | null>(null);
  const [proofBase64, setProofBase64] = useState<string | null>(null);

  // Beneficiary form
  const [benName, setBenName] = useState("");
  const [benAgeGroup, setBenAgeGroup] = useState("15-19 yrs");
  const [benCategory, setBenCategory] = useState("Adolescent Girl");
  const [benVillage, setBenVillage] = useState(orgEmployee?.village || "");
  const [consentGiven, setConsentGiven] = useState(true);

  // Shortage form
  const [shortProduct, setShortProduct] = useState("Sanitary Pads (Regular)");
  const [shortQty, setShortQty] = useState("200");
  const [shortUrgency, setShortUrgency] = useState<"Normal" | "High" | "Urgent">("High");
  const [shortRemarks, setShortRemarks] = useState("");

  const pickProof = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      base64: true,
      quality: 0.6,
    });
    if (!res.canceled && res.assets[0]) {
      setProofUri(res.assets[0].uri);
      setProofBase64(res.assets[0].base64 ?? null);
    }
  };

  const handleDistribute = async () => {
    if (!orgEmployee) return;
    const qty = Number(quantity);
    if (!productName.trim() || !Number.isFinite(qty) || qty <= 0) {
      Alert.alert("Validation Error", "Enter a valid product and quantity (> 0).");
      return;
    }
    if (!village.trim() && !block.trim()) {
      Alert.alert("Validation Error", "Enter distribution village or block.");
      return;
    }

    setBusy(true);
    const idempotencyKey = makeIdempotencyKey("ngo-dist");
    let proofUrl = "";
    try {
      if (proofUri) {
        proofUrl = await uploadEvidencePhoto(proofUri, "org-evidence", orgEmployee.id, proofBase64);
      }
      const payload = {
        record_code: `NGO-DIST-${Date.now().toString().slice(-6)}`,
        org_id: orgEmployee.org_id,
        employee_id: orgEmployee.id,
        employee_name: orgEmployee.full_name,
        product_name: productName.trim(),
        batch_no: batchNo.trim(),
        quantity: qty,
        distribution_date: new Date().toISOString().slice(0, 10),
        beneficiary_category: category,
        village: village.trim(),
        block: block.trim(),
        location_label: [village.trim(), block.trim()].filter(Boolean).join(", "),
        proof_url: proofUrl,
        idempotency_key: idempotencyKey,
      };

      const { error } = await supabase.from("ngo_distribution_records").insert(payload);
      if (error) throw error;

      await supabase.from("notifications").insert({
        recipient_org_id: orgEmployee.org_id,
        recipient_role: "ngo",
        title: "Distribution Completed",
        message: `${orgEmployee.full_name} distributed ${qty} ${productName} at ${payload.location_label}.`,
        target_tab: "outreach",
        actor_name: orgEmployee.full_name,
      });

      setProofUri(null);
      setProofBase64(null);
      await reload();
      Alert.alert("Recorded", "Community distribution saved and synced to NGO Portal.");
    } catch (err: any) {
      await enqueueOfflineAction(
        orgEmployee.org_id,
        orgEmployee.id,
        "ngo_distribution",
        `Distribute ${qty} ${productName}`,
        {
          record_code: `NGO-DIST-${Date.now().toString().slice(-6)}`,
          org_id: orgEmployee.org_id,
          employee_id: orgEmployee.id,
          employee_name: orgEmployee.full_name,
          product_name: productName.trim(),
          batch_no: batchNo.trim(),
          quantity: qty,
          distribution_date: new Date().toISOString().slice(0, 10),
          beneficiary_category: category,
          village: village.trim(),
          block: block.trim(),
          location_label: [village.trim(), block.trim()].filter(Boolean).join(", "),
          proof_url: proofUrl,
          idempotency_key: idempotencyKey,
        }
      );
      Alert.alert(
        "Saved Offline",
        `Network unavailable (${err?.message || "offline"}). Record queued safely and will sync without duplicates.`
      );
    } finally {
      setBusy(false);
    }
  };

  const handleRegisterBeneficiary = async () => {
    if (!orgEmployee) return;
    if (!benName.trim()) {
      Alert.alert("Validation Error", "Beneficiary name or initials are required.");
      return;
    }
    if (!consentGiven) {
      Alert.alert("Consent Required", "Please confirm beneficiary consent before registering.");
      return;
    }

    setBusy(true);
    const idempotencyKey = makeIdempotencyKey("ngo-ben");
    const payload = {
      beneficiary_code: `BEN-${Date.now().toString().slice(-6)}`,
      org_id: orgEmployee.org_id,
      registered_by_employee_id: orgEmployee.id,
      registered_by_name: orgEmployee.full_name,
      display_name: benName.trim(),
      age_group: benAgeGroup,
      category: benCategory,
      village: benVillage.trim(),
      block: orgEmployee.block || "",
      district: orgEmployee.district || "",
      consent_given: true,
      idempotency_key: idempotencyKey,
    };

    try {
      const { error } = await supabase.from("ngo_beneficiaries").insert(payload);
      if (error) throw error;
      setBenName("");
      await reload();
      Alert.alert("Registered", "Beneficiary registered with consent.");
    } catch {
      await enqueueOfflineAction(
        orgEmployee.org_id,
        orgEmployee.id,
        "ngo_beneficiary",
        `Register ${benName.trim()}`,
        payload
      );
      setBenName("");
      Alert.alert("Saved Offline", "Beneficiary queued offline for synchronization.");
    } finally {
      setBusy(false);
    }
  };

  const handleShortageRequest = async () => {
    if (!orgEmployee) return;
    const qty = Number(shortQty);
    if (!shortProduct.trim() || !Number.isFinite(qty) || qty <= 0) {
      Alert.alert("Validation Error", "Enter a valid product and requested quantity.");
      return;
    }
    setBusy(true);
    try {
      const { error } = await supabase.from("ngo_shortage_requests").insert({
        request_code: `SRT-${Date.now().toString().slice(-6)}`,
        org_id: orgEmployee.org_id,
        employee_id: orgEmployee.id,
        employee_name: orgEmployee.full_name,
        product_name: shortProduct.trim(),
        requested_qty: qty,
        location: [village, block].filter(Boolean).join(", ") || orgEmployee.assigned_location,
        urgency: shortUrgency,
        remarks: shortRemarks.trim(),
      });
      if (error) throw error;

      await supabase.from("notifications").insert({
        recipient_org_id: orgEmployee.org_id,
        recipient_role: "ngo",
        title: `Shortage Request (${shortUrgency})`,
        message: `${orgEmployee.full_name} requested ${qty} units of ${shortProduct}.`,
        target_tab: "request",
        actor_name: orgEmployee.full_name,
      });

      setShortRemarks("");
      await reload();
      Alert.alert("Submitted", "Shortage request sent to NGO Administrator.");
    } catch (err: any) {
      Alert.alert("Error", err?.message || "Failed to submit shortage request.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <View style={styles.tabRow}>
        {[
          { key: "distribute", label: "Distribute" },
          { key: "beneficiary", label: "Beneficiaries" },
          { key: "shortage", label: "Stock & Shortage" },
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
        {tab === "distribute" && (
          <Card>
            <Text style={styles.heading}>Community Distribution</Text>
            <InlineBatchQrButton
              label="Scan Batch QR to Verify Stock"
              onVerified={(b) => {
                setProductName(b.product_name);
                setBatchNo(b.batch_no);
              }}
            />
            <Text style={styles.label}>Product *</Text>
            <TextInput value={productName} onChangeText={setProductName} style={styles.input} />
            <Text style={styles.label}>Batch Number</Text>
            <TextInput value={batchNo} onChangeText={setBatchNo} style={styles.input} />
            <Text style={styles.label}>Quantity (Packs) *</Text>
            <TextInput
              value={quantity}
              onChangeText={setQuantity}
              keyboardType="numeric"
              style={styles.input}
            />
            <Text style={styles.label}>Beneficiary Category</Text>
            <View style={styles.chipRow}>
              {["Adolescent Girls", "Women", "School Students", "Maternal"].map((c) => (
                <TouchableOpacity
                  key={c}
                  onPress={() => setCategory(c)}
                  style={[styles.chip, category === c && styles.chipActive]}
                >
                  <Text style={[styles.chipText, category === c && styles.chipTextActive]}>
                    {c}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <Text style={styles.label}>Village / Ward *</Text>
            <TextInput
              value={village}
              onChangeText={setVillage}
              placeholder="e.g. Ward 5, Shanti Nagar"
              style={styles.input}
            />
            <Text style={styles.label}>Block</Text>
            <TextInput value={block} onChangeText={setBlock} style={styles.input} />

            <TouchableOpacity onPress={pickProof} style={styles.proofBtn}>
              <Ionicons name="camera-outline" size={18} color={COLORS.primary} />
              <Text style={styles.proofBtnText}>
                {proofUri ? "Proof Photo Attached ✓" : "Attach Distribution Proof (Optional)"}
              </Text>
            </TouchableOpacity>

            <PrimaryButton
              title={busy ? "Saving..." : "Submit Distribution"}
              onPress={handleDistribute}
              disabled={busy}
              style={{ marginTop: 14 }}
            />
          </Card>
        )}

        {tab === "beneficiary" && (
          <>
            <Card>
              <Text style={styles.heading}>Beneficiary Registration</Text>
              <Text style={styles.label}>Beneficiary Name / Initials *</Text>
              <TextInput
                value={benName}
                onChangeText={setBenName}
                placeholder="Full name or safe identifier"
                style={styles.input}
              />
              <Text style={styles.label}>Age Group</Text>
              <View style={styles.chipRow}>
                {["10-14 yrs", "15-19 yrs", "20-29 yrs", "30+ yrs"].map((ag) => (
                  <TouchableOpacity
                    key={ag}
                    onPress={() => setBenAgeGroup(ag)}
                    style={[styles.chip, benAgeGroup === ag && styles.chipActive]}
                  >
                    <Text style={[styles.chipText, benAgeGroup === ag && styles.chipTextActive]}>
                      {ag}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
              <Text style={styles.label}>Category</Text>
              <TextInput value={benCategory} onChangeText={setBenCategory} style={styles.input} />
              <Text style={styles.label}>Village / Community</Text>
              <TextInput value={benVillage} onChangeText={setBenVillage} style={styles.input} />

              <View style={styles.consentRow}>
                <Switch value={consentGiven} onValueChange={setConsentGiven} />
                <Text style={styles.consentText}>
                  Beneficiary informed consent obtained for menstrual health support record.
                </Text>
              </View>

              <PrimaryButton
                title={busy ? "Registering..." : "Register Beneficiary"}
                onPress={handleRegisterBeneficiary}
                disabled={busy}
                style={{ marginTop: 12 }}
              />
            </Card>

            <Text style={styles.subHeading}>
              Registered Beneficiaries ({data.ngoBeneficiaries.length})
            </Text>
            {data.ngoBeneficiaries.slice(0, 10).map((b) => (
              <Card key={b.id} style={{ marginBottom: 8 }}>
                <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                  <Text style={styles.rowTitle}>{b.display_name}</Text>
                  <StatusBadge label={b.age_group} />
                </View>
                <Text style={styles.rowSub}>
                  {b.category} • {b.village || "Community"}
                </Text>
              </Card>
            ))}
          </>
        )}

        {tab === "shortage" && (
          <>
            <Card>
              <Text style={styles.heading}>Submit Shortage Request</Text>
              <Text style={styles.label}>Product *</Text>
              <TextInput value={shortProduct} onChangeText={setShortProduct} style={styles.input} />
              <Text style={styles.label}>Requested Quantity *</Text>
              <TextInput
                value={shortQty}
                onChangeText={setShortQty}
                keyboardType="numeric"
                style={styles.input}
              />
              <Text style={styles.label}>Urgency</Text>
              <View style={styles.chipRow}>
                {(["Normal", "High", "Urgent"] as const).map((u) => (
                  <TouchableOpacity
                    key={u}
                    onPress={() => setShortUrgency(u)}
                    style={[styles.chip, shortUrgency === u && styles.chipActive]}
                  >
                    <Text style={[styles.chipText, shortUrgency === u && styles.chipTextActive]}>
                      {u}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
              <Text style={styles.label}>Remarks</Text>
              <TextInput
                value={shortRemarks}
                onChangeText={setShortRemarks}
                placeholder="Reason for shortage or target camp"
                style={styles.input}
              />
              <PrimaryButton
                title={busy ? "Submitting..." : "Send Shortage Request"}
                onPress={handleShortageRequest}
                disabled={busy}
                style={{ marginTop: 12 }}
              />
            </Card>

            <Text style={styles.subHeading}>
              Recent Shortage Requests ({data.ngoShortageRequests.length})
            </Text>
            {data.ngoShortageRequests.map((r) => (
              <Card key={r.id} style={{ marginBottom: 8 }}>
                <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                  <Text style={styles.rowTitle}>
                    {r.product_name} ({r.requested_qty})
                  </Text>
                  <StatusBadge label={r.status} />
                </View>
                <Text style={styles.rowSub}>
                  {r.request_code} • {r.urgency} • {r.location}
                </Text>
              </Card>
            ))}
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
  subHeading: { fontSize: 15, fontWeight: "800", color: COLORS.text, marginTop: 16, marginBottom: 8 },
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
  proofBtn: {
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
  proofBtnText: { fontSize: 13, fontWeight: "700", color: COLORS.primaryDark },
  consentRow: { flexDirection: "row", alignItems: "center", gap: 10, marginTop: 12 },
  consentText: { flex: 1, fontSize: 12, color: COLORS.textMuted },
  rowTitle: { fontSize: 14, fontWeight: "700", color: COLORS.text },
  rowSub: { fontSize: 12, color: COLORS.textMuted, marginTop: 3 },
});

