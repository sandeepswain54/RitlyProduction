import React, { useMemo, useState } from "react";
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
import type { CompanyBatch, CompanyOrder, DispatchAssignment } from "../../../types/mobile";

export function DispatchFlowScreen({
  route,
  navigation,
  batches,
  reload,
}: {
  route: any;
  navigation: any;
  batches: CompanyBatch[];
  reload: () => Promise<void>;
}) {
  const { companyEmployee } = useAuth();
  const assignment: DispatchAssignment | null = route?.params?.assignment ?? null;
  const order: CompanyOrder | null = route?.params?.order ?? null;

  const eligibleBatches = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10);
    return batches.filter(
      (b) =>
        b.quality_status === "Approved" &&
        b.available_qty > 0 &&
        (!b.expiry_date || b.expiry_date >= today)
    );
  }, [batches]);

  const [selectedBatchId, setSelectedBatchId] = useState(eligibleBatches[0]?.id || "");
  const chosenBatch = eligibleBatches.find((b) => b.id === selectedBatchId) || eligibleBatches[0];

  const defaultQty = String(assignment?.requested_qty || order?.quantity || chosenBatch?.available_qty || 0);
  const [pickedQty, setPickedQty] = useState(defaultQty);
  const [packedQty, setPackedQty] = useState(defaultQty);
  const [scannedCode, setScannedCode] = useState(chosenBatch?.batch_no || "");
  const [vehicleNo, setVehicleNo] = useState("OD-02-MH-1024");
  const [driverName, setDriverName] = useState("");
  const [transporter, setTransporter] = useState("Ritly Logistics Fleet");
  const [dispatchDate, setDispatchDate] = useState(new Date().toISOString().slice(0, 10));
  const [proofPhoto, setProofPhoto] = useState<{ uri: string; base64?: string | null } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [doneShipNo, setDoneShipNo] = useState<string | null>(null);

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
      setProofPhoto({ uri: res.assets[0].uri, base64: res.assets[0].base64 });
    }
  };

  const handleConfirmDispatch = async () => {
    if (!companyEmployee) return;
    if (!chosenBatch) {
      Alert.alert("No Eligible Batch", "Only Quality-Approved, non-expired batches with stock can be dispatched.");
      return;
    }
    const qty = Number(packedQty) || 0;
    if (qty <= 0 || qty > chosenBatch.available_qty) {
      Alert.alert("Invalid Quantity", `Enter a quantity between 1 and ${chosenBatch.available_qty}.`);
      return;
    }
    if (scannedCode.trim() && scannedCode.trim() !== chosenBatch.batch_no) {
      Alert.alert("Batch Scan Mismatch", `Scanned code "${scannedCode}" does not match selected batch ${chosenBatch.batch_no}.`);
      return;
    }

    setSubmitting(true);
    try {
      let proofUrl = "";
      if (proofPhoto) {
        proofUrl = await uploadEvidencePhoto(
          proofPhoto.uri,
          "dispatch-proofs",
          companyEmployee.id,
          proofPhoto.base64
        );
      }

      const { data: rpcRes, error } = await supabase.rpc("confirm_company_dispatch", {
        p_assignment_id: assignment?.id ?? null,
        p_order_id: assignment?.order_id ?? order?.id ?? null,
        p_po_number: assignment?.po_number ?? order?.po_number ?? chosenBatch.batch_no,
        p_batch_id: chosenBatch.id,
        p_dispatch_qty: qty,
        p_picked_qty: Number(pickedQty) || qty,
        p_packed_qty: qty,
        p_vehicle_no: vehicleNo.trim(),
        p_driver_name: driverName.trim() || companyEmployee.full_name,
        p_transporter_name: transporter.trim(),
        p_dispatch_date: dispatchDate,
        p_proof_url: proofUrl,
      });

      if (error) throw new Error(error.message);

      await supabase.rpc("record_batch_qr_action", {
        p_qr_token: chosenBatch.batch_no,
        p_event_type: "DISPATCH_CREATED",
        p_org_id: companyEmployee.company_id,
        p_org_name: "Manufacturer",
        p_org_type: "company",
        p_actor_id: companyEmployee.id,
        p_actor_name: companyEmployee.full_name,
        p_actor_role: companyEmployee.role,
        p_location: assignment?.buyer_name || order?.buyer_name || "Warehouse",
        p_district: "",
        p_quantity: qty,
        p_discrepancy_qty: 0,
        p_reference_code: (rpcRes as any)?.shipment_no || chosenBatch.batch_no,
        p_notes: `Dispatched via ${vehicleNo.trim() || "Fleet"}`,
      });

      await reload();
      setDoneShipNo((rpcRes as any)?.shipment_no || "Dispatched");
    } catch (err: any) {
      Alert.alert("Dispatch Failed", err?.message || "Could not confirm dispatch.");
    } finally {
      setSubmitting(false);
    }
  };

  if (doneShipNo) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.confirmBox}>
          <Ionicons name="checkmark-circle" size={64} color={COLORS.success} />
          <Text style={styles.confirmTitle}>Dispatch Confirmed</Text>
          <Text style={styles.confirmSub}>
            Shipment {doneShipNo} is now In Transit to the receiving warehouse. Inventory has been updated.
          </Text>
          <PrimaryButton title="Back to Dashboard" onPress={() => navigation.goBack()} style={{ marginTop: 22, width: "100%" }} />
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
          <Text style={styles.headerTitle}>Create Dispatch</Text>
          <View style={{ width: 36 }} />
        </View>

        <Card style={{ marginBottom: 14, backgroundColor: COLORS.primarySoft }}>
          <Text style={{ fontSize: 15, fontWeight: "800", color: COLORS.primaryDark }}>
            {assignment?.po_number || order?.po_number || "Direct Dispatch"} — {assignment?.buyer_name || order?.buyer_name || "Warehouse"}
          </Text>
          <Text style={{ fontSize: 12.5, color: COLORS.textMuted, marginTop: 2 }}>
            {assignment?.product_name || order?.product_name || "Approved Stock"}
          </Text>
        </Card>

        <Card style={{ gap: 12 }}>
          <InlineBatchQrButton
            label="Scan Batch QR to Confirm Dispatch"
            onVerified={(b) => {
              const matched = eligibleBatches.find((eb) => eb.batch_no === b.batch_no);
              if (matched) setSelectedBatchId(matched.id);
            }}
          />
          <Text style={styles.label}>Select Approved Non-Expired Batch</Text>
          {eligibleBatches.length === 0 ? (
            <Text style={{ color: COLORS.danger, fontSize: 13, fontWeight: "700" }}>
              No Quality-Approved batches with available stock found.
            </Text>
          ) : (
            <View style={styles.chipWrap}>
              {eligibleBatches.map((b) => (
                <TouchableOpacity
                  key={b.id}
                  onPress={() => {
                    setSelectedBatchId(b.id);
                    setScannedCode(b.batch_no);
                  }}
                  style={[styles.chip, chosenBatch?.id === b.id && styles.chipActive]}
                >
                  <Text style={[styles.chipText, chosenBatch?.id === b.id && styles.chipTextActive]}>
                    {b.batch_no} ({b.available_qty})
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          )}

          <Text style={styles.label}>Scan / Verify Batch QR or Barcode</Text>
          <TextInput
            value={scannedCode}
            onChangeText={setScannedCode}
            placeholder="Scan or enter Batch No"
            style={styles.input}
          />

          <View style={styles.row2}>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>Picked Qty</Text>
              <TextInput value={pickedQty} onChangeText={setPickedQty} keyboardType="numeric" style={styles.input} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>Packed Qty *</Text>
              <TextInput value={packedQty} onChangeText={setPackedQty} keyboardType="numeric" style={styles.input} />
            </View>
          </View>

          <View style={styles.row2}>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>Vehicle No</Text>
              <TextInput value={vehicleNo} onChangeText={setVehicleNo} style={styles.input} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>Dispatch Date</Text>
              <TextInput value={dispatchDate} onChangeText={setDispatchDate} style={styles.input} />
            </View>
          </View>

          <Text style={styles.label}>Driver Name</Text>
          <TextInput value={driverName} onChangeText={setDriverName} placeholder="Driver full name" style={styles.input} />

          <Text style={styles.label}>Transporter</Text>
          <TextInput value={transporter} onChangeText={setTransporter} style={styles.input} />

          <Text style={styles.label}>Dispatch Proof Document / Photo</Text>
          <View style={styles.row2}>
            <PrimaryButton title="Take Photo" variant="outline" onPress={() => pickPhoto(true)} style={{ flex: 1 }} />
            <PrimaryButton title="Gallery" variant="outline" onPress={() => pickPhoto(false)} style={{ flex: 1 }} />
          </View>
          {proofPhoto && <Image source={{ uri: proofPhoto.uri }} style={styles.previewImg} />}

          <PrimaryButton
            title="Confirm Dispatch"
            onPress={handleConfirmDispatch}
            loading={submitting}
            disabled={!chosenBatch}
            style={{ marginTop: 6 }}
          />
        </Card>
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
  previewImg: { width: 96, height: 96, borderRadius: RADIUS.md },
  confirmBox: { flex: 1, alignItems: "center", justifyContent: "center", padding: 28 },
  confirmTitle: { fontSize: 22, fontWeight: "900", color: COLORS.text, marginTop: 12 },
  confirmSub: { fontSize: 14, color: COLORS.textMuted, textAlign: "center", marginTop: 8 },
});

