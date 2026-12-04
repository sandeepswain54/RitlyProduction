import React, { useState } from "react";
import {
  Alert,
  Image, 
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
import { COLORS, RADIUS, SPACING } from "../../constants/theme";
import { Card, PrimaryButton } from "../../components/UiComponents";
import { InlineBatchQrButton } from "../../components/InlineBatchQrButton";
import { useAuth } from "../../contexts/AuthContext";
import { supabase } from "../../services/supabase";
import { uploadEvidencePhoto } from "../../services/storage";
import { generateCode } from "../../utils/format";
import type { FieldTask, InspectionOutcome } from "../../types/mobile";

const EXPIRY_STATES: ("Good" | "Near Expiry" | "Expired Found")[] = [
  "Good",
  "Near Expiry",
  "Expired Found",
];

const OUTCOMES: InspectionOutcome[] = [
  "Verified",
  "Discrepancy Found",
  "Shortage Found",
  "Further Verification Required",
];

export function InspectionFlowScreen({
  route,
  navigation,
  reload,
}: {
  route: any;
  navigation: any;
  reload: () => Promise<void>;
}) {
  const { employee } = useAuth();
  const task: FieldTask | null = route?.params?.task ?? null;

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [institutionName, setInstitutionName] = useState(task?.institution_name || "");
  const [blockName, setBlockName] = useState(task?.block || employee?.block || "");
  const [recordedStock, setRecordedStock] = useState("0");
  const [verifiedStock, setVerifiedStock] = useState("0");
  const [damagedQty, setDamagedQty] = useState("0");
  const [expiryStatus, setExpiryStatus] = useState<"Good" | "Near Expiry" | "Expired Found">("Good");
  const [registerVerified, setRegisterVerified] = useState(true);
  const [observations, setObservations] = useState("");
  const [outcome, setOutcome] = useState<InspectionOutcome>("Verified");
  const [localPhotos, setLocalPhotos] = useState<{ uri: string; base64?: string | null }[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [submittedCode, setSubmittedCode] = useState<string | null>(null);

  const discrepancy = (Number(verifiedStock) || 0) - (Number(recordedStock) || 0);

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
      setLocalPhotos((prev) => [
        ...prev,
        { uri: res.assets[0].uri, base64: res.assets[0].base64 },
      ]);
    }
  };

  const handleSubmit = async () => {
    if (!employee) return;
    if (!institutionName.trim()) {
      Alert.alert("Missing Institution", "Please enter the institution name.");
      return;
    }
    setSubmitting(true);
    try {
      const uploadedUrls: string[] = [];
      for (const photo of localPhotos) {
        const url = await uploadEvidencePhoto(
          photo.uri,
          "inspections",
          employee.id,
          photo.base64
        );
        uploadedUrls.push(url);
      }

      const code = generateCode("INSP");
      const { error } = await supabase.from("inspection_reports").insert({
        inspection_code: code,
        govt_org_id: employee.govt_org_id,
        task_id: task?.id ?? null,
        employee_id: employee.id,
        employee_name: employee.full_name,
        institution_org_id: task?.institution_org_id ?? null,
        institution_name: institutionName.trim(),
        district: task?.district || employee.district,
        block: blockName.trim() || null,
        recorded_stock: Number(recordedStock) || 0,
        verified_stock: Number(verifiedStock) || 0,
        expiry_status: expiryStatus,
        damaged_qty: Number(damagedQty) || 0,
        register_verified: registerVerified,
        observations: observations.trim() || "",
        outcome,
        evidence_urls: uploadedUrls,
        review_status: "Submitted",
      });

      if (error) throw new Error(error.message);

      if (task?.id) {
        await supabase
          .from("field_tasks")
          .update({ status: "Submitted" })
          .eq("id", task.id);
      }

      await reload();
      setSubmittedCode(code);
    } catch (err: any) {
      Alert.alert("Submission Failed", err?.message || "Could not submit inspection report.");
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedCode) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.confirmBox}>
          <Ionicons name="shield-checkmark" size={64} color={COLORS.success} />
          <Text style={styles.confirmTitle}>Inspection Submitted</Text>
          <Text style={styles.confirmSub}>
            Inspection {submittedCode} is now visible to the District Officer and Government Admin.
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
          <Text style={styles.headerTitle}>Institution Inspection</Text>
          <View style={{ width: 36 }} />
        </View>

        <InlineBatchQrButton
          label="Scan Batch QR to Verify Stock & Expiry"
          onVerified={(b) => {
            setVerifiedStock(String(b.available_qty || b.quantity));
          }}
        />

        <View style={styles.stepper}>
          {[
            { n: 1, label: "Institution" },
            { n: 2, label: "Stock & Quality" },
            { n: 3, label: "Outcome & Submit" },
          ].map((s) => (
            <TouchableOpacity
              key={s.n}
              onPress={() => setStep(s.n as 1 | 2 | 3)}
              style={styles.stepItem}
            >
              <View style={[styles.stepCircle, step >= s.n && styles.stepCircleActive]}>
                <Text style={[styles.stepNum, step >= s.n && styles.stepNumActive]}>{s.n}</Text>
              </View>
              <Text style={[styles.stepLabel, step === s.n && { color: COLORS.primaryDark }]}>
                {s.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {step === 1 && (
          <Card style={{ gap: 12 }}>
            <Text style={styles.label}>Institution Name</Text>
            <TextInput
              value={institutionName}
              onChangeText={setInstitutionName}
              placeholder="Institution name"
              style={styles.input}
            />
            <Text style={styles.label}>Block</Text>
            <TextInput
              value={blockName}
              onChangeText={setBlockName}
              placeholder="Block name"
              style={styles.input}
            />
            <View style={styles.switchRow}>
              <Text style={styles.label}>Distribution Register Verified?</Text>
              <Switch value={registerVerified} onValueChange={setRegisterVerified} />
            </View>
            <PrimaryButton title="Next: Physical Stock Check" onPress={() => setStep(2)} />
          </Card>
        )}

        {step === 2 && (
          <Card style={{ gap: 12 }}>
            <View style={styles.row2}>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>Recorded Stock</Text>
                <TextInput
                  value={recordedStock}
                  onChangeText={setRecordedStock}
                  keyboardType="numeric"
                  style={styles.input}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>Physically Verified</Text>
                <TextInput
                  value={verifiedStock}
                  onChangeText={setVerifiedStock}
                  keyboardType="numeric"
                  style={styles.input}
                />
              </View>
            </View>

            <View style={styles.diffBox}>
              <Text style={styles.diffLabel}>Calculated Difference</Text>
              <Text
                style={[
                  styles.diffValue,
                  discrepancy !== 0 && { color: COLORS.danger },
                ]}
              >
                {discrepancy}
              </Text>
            </View>

            <Text style={styles.label}>Damaged Quantity</Text>
            <TextInput
              value={damagedQty}
              onChangeText={setDamagedQty}
              keyboardType="numeric"
              style={styles.input}
            />

            <Text style={styles.label}>Product Expiry Status</Text>
            <View style={styles.chipWrap}>
              {EXPIRY_STATES.map((st) => (
                <TouchableOpacity
                  key={st}
                  onPress={() => setExpiryStatus(st)}
                  style={[styles.chip, expiryStatus === st && styles.chipActive]}
                >
                  <Text style={[styles.chipText, expiryStatus === st && styles.chipTextActive]}>
                    {st}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <PrimaryButton title="Next: Outcome & Evidence" onPress={() => setStep(3)} />
          </Card>
        )}

        {step === 3 && (
          <Card style={{ gap: 12 }}>
            <Text style={styles.label}>Inspection Outcome</Text>
            <View style={styles.chipWrap}>
              {OUTCOMES.map((o) => (
                <TouchableOpacity
                  key={o}
                  onPress={() => setOutcome(o)}
                  style={[styles.chip, outcome === o && styles.chipActive]}
                >
                  <Text style={[styles.chipText, outcome === o && styles.chipTextActive]}>
                    {o}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.label}>Inspection Observations</Text>
            <TextInput
              value={observations}
              onChangeText={setObservations}
              placeholder="Enter detailed inspection findings..."
              multiline
              style={[styles.input, { height: 80, textAlignVertical: "top" }]}
            />

            <Text style={styles.label}>Evidence Photographs ({localPhotos.length})</Text>
            <View style={styles.row2}>
              <PrimaryButton
                title="Take Photo"
                variant="outline"
                onPress={() => pickPhoto(true)}
                style={{ flex: 1 }}
              />
              <PrimaryButton
                title="Gallery"
                variant="outline"
                onPress={() => pickPhoto(false)}
                style={{ flex: 1 }}
              />
            </View>

            {localPhotos.length > 0 && (
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View style={{ flexDirection: "row", gap: 10 }}>
                  {localPhotos.map((photo, idx) => (
                    <Image key={idx} source={{ uri: photo.uri }} style={styles.previewImg} />
                  ))}
                </View>
              </ScrollView>
            )}

            <PrimaryButton
              title="Submit Inspection Report"
              onPress={handleSubmit}
              loading={submitting}
              style={{ marginTop: 6 }}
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
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 14,
  },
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
  switchRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  row2: { flexDirection: "row", gap: 10 },
  diffBox: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: COLORS.primarySoft,
    padding: 12,
    borderRadius: RADIUS.md,
  },
  diffLabel: { fontSize: 13, fontWeight: "700", color: COLORS.primaryDark },
  diffValue: { fontSize: 18, fontWeight: "900", color: COLORS.primaryDark },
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
  previewImg: { width: 84, height: 84, borderRadius: RADIUS.md },
  confirmBox: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 28,
  },
  confirmTitle: { fontSize: 22, fontWeight: "900", color: COLORS.text, marginTop: 12 },
  confirmSub: {
    fontSize: 14,
    color: COLORS.textMuted,
    textAlign: "center",
    marginTop: 8,
    lineHeight: 20,
  },
});

