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
import type { FieldTask } from "../../types/mobile";

const CATEGORIES = ["Sanitary Pads", "Menstrual Cups", "Reusable Cloth Pads", "Hygiene Kits"];

export function FieldVisitFlowScreen({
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
  const forceShortage: boolean = !!route?.params?.forceShortage;

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [institutionName, setInstitutionName] = useState(task?.institution_name || "");
  const [institutionType, setInstitutionType] = useState(task?.institution_type || "School");
  const [blockName, setBlockName] = useState(task?.block || employee?.block || "");
  const [contactPerson, setContactPerson] = useState(task?.contact_person || "");

  const [category, setCategory] = useState("Sanitary Pads");
  const [productsAvailable, setProductsAvailable] = useState(true);
  const [availableQty, setAvailableQty] = useState("0");
  const [distributedQty, setDistributedQty] = useState("0");
  const [nearExpiryQty, setNearExpiryQty] = useState("0");
  const [expiredQty, setExpiredQty] = useState("0");
  const [hasShortage, setHasShortage] = useState(forceShortage);
  const [shortageDetails, setShortageDetails] = useState("");
  const [remarks, setRemarks] = useState("");

  const [localPhotos, setLocalPhotos] = useState<{ uri: string; base64?: string | null }[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [submittedCode, setSubmittedCode] = useState<string | null>(null);

  const pickPhoto = async (useCamera: boolean) => {
    const perm = useCamera
      ? await ImagePicker.requestCameraPermissionsAsync()
      : await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!perm.granted) {
      Alert.alert("Permission Required", "Camera or photo library access is needed for evidence.");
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
          "field-visits",
          employee.id,
          photo.base64
        );
        uploadedUrls.push(url);
      }

      const reportCode = generateCode("FVR");
      const { error } = await supabase.from("field_visit_reports").insert({
        report_code: reportCode,
        govt_org_id: employee.govt_org_id,
        task_id: task?.id ?? null,
        employee_id: employee.id,
        employee_name: employee.full_name,
        institution_org_id: task?.institution_org_id ?? null,
        institution_name: institutionName.trim(),
        institution_type: institutionType,
        district: task?.district || employee.district,
        block: blockName.trim() || null,
        visit_at: new Date().toISOString(),
        product_category: category,
        products_available: productsAvailable,
        available_qty: Number(availableQty) || 0,
        distributed_qty: Number(distributedQty) || 0,
        near_expiry_qty: Number(nearExpiryQty) || 0,
        expired_qty: Number(expiredQty) || 0,
        has_shortage: hasShortage,
        shortage_details: hasShortage ? shortageDetails.trim() || "Shortage reported" : null,
        remarks: remarks.trim() || "",
        photo_urls: uploadedUrls,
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
      setSubmittedCode(reportCode);
    } catch (err: any) {
      Alert.alert("Submission Error", err?.message || "Could not submit field report.");
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedCode) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.confirmBox}>
          <View style={styles.confirmIcon}>
            <Ionicons name="checkmark-circle" size={64} color={COLORS.success} />
          </View>
          <Text style={styles.confirmTitle}>Field Report Submitted</Text>
          <Text style={styles.confirmSub}>
            Report {submittedCode} has been saved to the Government Web Portal for review.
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
          <Text style={styles.headerTitle}>Field Visit Report</Text>
          <View style={{ width: 36 }} />
        </View>

        <InlineBatchQrButton
          label="Scan Batch QR at Site (Verify Stock)"
          onVerified={(b) => {
            setAvailableQty(String(b.available_qty || b.quantity));
          }}
        />

        {task && (
          <Card style={styles.instBanner}>
            <Text style={styles.instBannerName}>{task.institution_name}</Text>
            <Text style={styles.instBannerSub}>
              Block: {task.block || "—"} | District: {task.district}
            </Text>
          </Card>
        )}

        {/* Stepper */}
        <View style={styles.stepper}>
          {[
            { n: 1, label: "Visit Details" },
            { n: 2, label: "Stock & Shortage" },
            { n: 3, label: "Photos & Submit" },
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
              placeholder="e.g. Govt. High School, Andra"
              style={styles.input}
            />
            <Text style={styles.label}>Institution Type</Text>
            <TextInput
              value={institutionType}
              onChangeText={setInstitutionType}
              placeholder="School / College / Hostel / Healthcare"
              style={styles.input}
            />
            <Text style={styles.label}>Block</Text>
            <TextInput
              value={blockName}
              onChangeText={setBlockName}
              placeholder="Block name"
              style={styles.input}
            />
            <Text style={styles.label}>Contact Person</Text>
            <TextInput
              value={contactPerson}
              onChangeText={setContactPerson}
              placeholder="Principal / Warden / Staff Name"
              style={styles.input}
            />
            <PrimaryButton title="Next: Stock Survey" onPress={() => setStep(2)} />
          </Card>
        )}

        {step === 2 && (
          <Card style={{ gap: 12 }}>
            <Text style={styles.label}>Product Category</Text>
            <View style={styles.chipWrap}>
              {CATEGORIES.map((c) => (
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

            <View style={styles.switchRow}>
              <Text style={styles.label}>Products Available?</Text>
              <Switch value={productsAvailable} onValueChange={setProductsAvailable} />
            </View>

            <View style={styles.row2}>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>Available Qty</Text>
                <TextInput
                  value={availableQty}
                  onChangeText={setAvailableQty}
                  keyboardType="numeric"
                  style={styles.input}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>Distributed Qty</Text>
                <TextInput
                  value={distributedQty}
                  onChangeText={setDistributedQty}
                  keyboardType="numeric"
                  style={styles.input}
                />
              </View>
            </View>

            <View style={styles.row2}>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>Near Expiry Qty</Text>
                <TextInput
                  value={nearExpiryQty}
                  onChangeText={setNearExpiryQty}
                  keyboardType="numeric"
                  style={styles.input}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>Expired Qty</Text>
                <TextInput
                  value={expiredQty}
                  onChangeText={setExpiredQty}
                  keyboardType="numeric"
                  style={styles.input}
                />
              </View>
            </View>

            <View style={styles.switchRow}>
              <Text style={[styles.label, { color: COLORS.danger }]}>Stock Shortage?</Text>
              <Switch value={hasShortage} onValueChange={setHasShortage} />
            </View>

            {hasShortage && (
              <TextInput
                value={shortageDetails}
                onChangeText={setShortageDetails}
                placeholder="Describe shortage quantity and urgency..."
                multiline
                style={[styles.input, { height: 74, textAlignVertical: "top" }]}
              />
            )}

            <Text style={styles.label}>Remarks</Text>
            <TextInput
              value={remarks}
              onChangeText={setRemarks}
              placeholder="Enter field observations..."
              multiline
              style={[styles.input, { height: 74, textAlignVertical: "top" }]}
            />

            <PrimaryButton title="Next: Evidence & Submit" onPress={() => setStep(3)} />
          </Card>
        )}

        {step === 3 && (
          <Card style={{ gap: 14 }}>
            <Text style={styles.label}>Supporting Photographs ({localPhotos.length})</Text>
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
                  {localPhotos.map((photo, i) => (
                    <Image key={i} source={{ uri: photo.uri }} style={styles.previewImg} />
                  ))}
                </View>
              </ScrollView>
            )}

            <View style={styles.summaryBox}>
              <Text style={styles.summaryLine}>Institution: {institutionName}</Text>
              <Text style={styles.summaryLine}>Category: {category}</Text>
              <Text style={styles.summaryLine}>
                Available: {availableQty} • Distributed: {distributedQty}
              </Text>
              <Text style={styles.summaryLine}>
                Shortage: {hasShortage ? "YES" : "No"}
              </Text>
            </View>

            <PrimaryButton
              title="Submit Field Report"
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
  instBanner: { marginBottom: 14, backgroundColor: COLORS.primarySoft },
  instBannerName: { fontSize: 15, fontWeight: "800", color: COLORS.primaryDark },
  instBannerSub: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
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
    paddingVertical: 6,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.bg,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  chipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  chipText: { fontSize: 12, fontWeight: "700", color: COLORS.textMuted },
  chipTextActive: { color: COLORS.white },
  switchRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  row2: { flexDirection: "row", gap: 10 },
  previewImg: { width: 84, height: 84, borderRadius: RADIUS.md },
  summaryBox: {
    backgroundColor: COLORS.bg,
    borderRadius: RADIUS.md,
    padding: 12,
    gap: 4,
  },
  summaryLine: { fontSize: 13, color: COLORS.text, fontWeight: "600" },
  confirmBox: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 28,
  },
  confirmIcon: { marginBottom: 14 },
  confirmTitle: { fontSize: 22, fontWeight: "900", color: COLORS.text },
  confirmSub: {
    fontSize: 14,
    color: COLORS.textMuted,
    textAlign: "center",
    marginTop: 8,
    lineHeight: 20,
  },
});

