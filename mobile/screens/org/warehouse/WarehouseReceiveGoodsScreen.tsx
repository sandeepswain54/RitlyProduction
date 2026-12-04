import React, { useState } from "react";
import { Alert, Image,  ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import * as ImagePicker from "expo-image-picker";
import { Ionicons } from "@expo/vector-icons";
import { COLORS, RADIUS, SPACING } from "../../../constants/theme";
import { Card, PrimaryButton } from "../../../components/UiComponents";
import { InlineBatchQrButton } from "../../../components/InlineBatchQrButton";
import { useAuth } from "../../../contexts/AuthContext";
import { supabase } from "../../../services/supabase";
import { uploadEvidencePhoto } from "../../../services/storage";
import { generateCode } from "../../../utils/format";

export function WarehouseReceiveGoodsScreen({
  route,
  navigation,
  reload,
}: {
  route?: any;
  navigation: any;
  reload: () => Promise<void>;
}) {
  const { orgEmployee } = useAuth();
  const task = route?.params?.task ?? null;
  const [poNo, setPoNo] = useState(task?.reference_no || "PO-2026-045");
  const [supplier, setSupplier] = useState("Company / Manufacturer");
  const [product, setProduct] = useState(
    task?.title?.replace(/^Receive\s+/i, "").replace(/\s*\([^)]*\)$/, "") || "Sanitary Pads (Regular)"
  );
  const [batchNo, setBatchNo] = useState(() => generateCode("WH"));
  const [mfgDate, setMfgDate] = useState(new Date().toISOString().slice(0, 10));
  const [expiryDate, setExpiryDate] = useState("2028-12-01");
  const [expectedQty, setExpectedQty] = useState(String(task?.target_qty || 5000));
  const [receivedQty, setReceivedQty] = useState(String(task?.target_qty || 5000));
  const [damagedQty, setDamagedQty] = useState("0");
  const [location, setLocation] = useState("Zone A / Rack A-02");
  const [remarks, setRemarks] = useState("");
  const [photo, setPhoto] = useState<{ uri: string; base64?: string | null } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [grnNo, setGrnNo] = useState<string | null>(null);

  const pickPhoto = async (useCamera: boolean) => {
    const perm = useCamera
      ? await ImagePicker.requestCameraPermissionsAsync()
      : await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) return;
    const res = useCamera
      ? await ImagePicker.launchCameraAsync({ quality: 0.7, base64: true })
      : await ImagePicker.launchImageLibraryAsync({ quality: 0.7, base64: true });
    if (!res.canceled && res.assets?.[0]?.uri) {
      setPhoto({ uri: res.assets[0].uri, base64: res.assets[0].base64 });
    }
  };

  const handleSubmit = async () => {
    if (!orgEmployee) return;
    setSubmitting(true);
    try {
      let proofUrl = "";
      if (photo) {
        proofUrl = await uploadEvidencePhoto(photo.uri, "org-evidence", orgEmployee.id, photo.base64);
      }
      const { data, error } = await supabase.rpc("confirm_warehouse_grn", {
        p_po_or_shipment_no: poNo.trim(),
        p_supplier_name: supplier.trim(),
        p_product_name: product.trim(),
        p_batch_no: batchNo.trim(),
        p_mfg_date: mfgDate,
        p_expiry_date: expiryDate,
        p_expected_qty: Number(expectedQty) || 0,
        p_received_qty: Number(receivedQty) || 0,
        p_damaged_qty: Number(damagedQty) || 0,
        p_storage_location: location.trim(),
        p_proof_url: proofUrl,
        p_remarks: remarks.trim(),
      });
      if (error) throw new Error(error.message);

      const expQ = Number(expectedQty) || 0;
      const recQ = Number(receivedQty) || 0;
      const discQ = Math.max(0, expQ - recQ);

      await supabase.rpc("record_batch_qr_action", {
        p_qr_token: batchNo.trim(),
        p_event_type: "WAREHOUSE_RECEIVED",
        p_org_id: orgEmployee.org_id,
        p_org_name: orgEmployee.assigned_location || "Warehouse",
        p_org_type: "warehouse",
        p_actor_id: orgEmployee.id,
        p_actor_name: orgEmployee.full_name,
        p_actor_role: orgEmployee.role,
        p_location: location.trim(),
        p_district: orgEmployee.district || "",
        p_quantity: recQ,
        p_discrepancy_qty: discQ,
        p_reference_code: (data as any)?.grn_no || poNo.trim(),
        p_notes: remarks.trim() || `Received at ${location.trim()}`,
      });

      if (task?.id) {
        await supabase
          .from("org_operational_tasks")
          .update({ status: "Completed" })
          .eq("id", task.id);
      }

      await supabase.from("notifications").insert({
        recipient_role: "Logistic Partner",
        title: `Warehouse Receipt Confirmed: ${(data as any)?.grn_no || batchNo.trim()}`,
        message: `${recQ} ${product.trim()} received (${discQ > 0 ? `${discQ} discrepancy` : "full qty"}). Ready for dispatch/delivery.`,
        target_tab: "shipments",
        actor_name: orgEmployee.full_name,
      });

      await reload();
      setGrnNo((data as any)?.grn_no || "GRN-Confirmed");
    } catch (err: any) {
      Alert.alert("GRN Failed", err?.message || "Could not generate GRN.");
    } finally {
      setSubmitting(false);
    }
  };

  if (grnNo) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.confirmBox}>
          <Ionicons name="checkmark-circle" size={64} color={COLORS.success} />
          <Text style={styles.confirmTitle}>GRN Generated: {grnNo}</Text>
          <Text style={styles.confirmSub}>
            Physical receipt verified and warehouse stock updated in real time.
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
          <Text style={styles.headerTitle}>Receive Goods & GRN</Text>
          <View style={{ width: 36 }} />
        </View>

        <Card style={{ gap: 11 }}>
          <InlineBatchQrButton
            label="Scan Incoming Batch QR (Auto-Fill)"
            onVerified={(b) => {
              setProduct(b.product_name);
              setBatchNo(b.batch_no);
              if (b.expiry_date) setExpiryDate(b.expiry_date);
              setExpectedQty(String(b.available_qty || b.quantity));
              setReceivedQty(String(b.available_qty || b.quantity));
            }}
          />
          <Text style={styles.label}>PO / Shipment Number</Text>
          <TextInput value={poNo} onChangeText={setPoNo} style={styles.input} />
          <Text style={styles.label}>Supplier / From</Text>
          <TextInput value={supplier} onChangeText={setSupplier} style={styles.input} />
          <Text style={styles.label}>Product</Text>
          <TextInput value={product} onChangeText={setProduct} style={styles.input} />
          <Text style={styles.label}>Batch Number</Text>
          <TextInput value={batchNo} onChangeText={setBatchNo} style={styles.input} />

          <View style={styles.row2}>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>Mfg Date</Text>
              <TextInput value={mfgDate} onChangeText={setMfgDate} style={styles.input} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>Expiry Date</Text>
              <TextInput value={expiryDate} onChangeText={setExpiryDate} style={styles.input} />
            </View>
          </View>

          <View style={styles.row2}>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>Expected Qty</Text>
              <TextInput value={expectedQty} onChangeText={setExpectedQty} keyboardType="numeric" style={styles.input} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>Received Qty *</Text>
              <TextInput value={receivedQty} onChangeText={setReceivedQty} keyboardType="numeric" style={styles.input} />
            </View>
          </View>

          <View style={styles.row2}>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>Damaged Qty</Text>
              <TextInput value={damagedQty} onChangeText={setDamagedQty} keyboardType="numeric" style={styles.input} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>Storage Location</Text>
              <TextInput value={location} onChangeText={setLocation} style={styles.input} />
            </View>
          </View>

          <Text style={styles.label}>Remarks</Text>
          <TextInput value={remarks} onChangeText={setRemarks} placeholder="Receipt notes..." style={styles.input} />

          <View style={styles.row2}>
            <PrimaryButton title="Take Photo" variant="outline" onPress={() => pickPhoto(true)} style={{ flex: 1 }} />
            <PrimaryButton title="Gallery" variant="outline" onPress={() => pickPhoto(false)} style={{ flex: 1 }} />
          </View>
          {photo && <Image source={{ uri: photo.uri }} style={styles.previewImg} />}

          <PrimaryButton title="Confirm Receipt & Generate GRN" onPress={handleSubmit} loading={submitting} />
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  container: { padding: SPACING.lg, paddingBottom: 40 },
  headerRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 14 },
  backBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: COLORS.white, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: COLORS.border },
  headerTitle: { fontSize: 18, fontWeight: "900", color: COLORS.text },
  label: { fontSize: 12.5, fontWeight: "700", color: COLORS.text },
  input: { backgroundColor: COLORS.bg, borderWidth: 1, borderColor: COLORS.border, borderRadius: RADIUS.md, paddingHorizontal: 12, paddingVertical: 9, fontSize: 14, color: COLORS.text },
  row2: { flexDirection: "row", gap: 10 },
  previewImg: { width: 90, height: 90, borderRadius: RADIUS.md },
  confirmBox: { flex: 1, alignItems: "center", justifyContent: "center", padding: 28 },
  confirmTitle: { fontSize: 20, fontWeight: "900", color: COLORS.text, marginTop: 12 },
  confirmSub: { fontSize: 14, color: COLORS.textMuted, textAlign: "center", marginTop: 8 },
});

