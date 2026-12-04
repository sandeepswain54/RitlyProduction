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

const OUTCOMES = ["Delivered", "Partial Delivery", "Failed Delivery"] as const;

export function LogisticsDeliveryConfirmScreen({
  route,
  navigation,
  reload,
}: {
  route: any;
  navigation: any;
  reload: () => Promise<void>;
}) {
  const { orgEmployee } = useAuth();
  const trip = route?.params?.trip ?? null;

  const [destination, setDestination] = useState(trip?.destination_name || "Govt. High School");
  const [product, setProduct] = useState(trip?.product_name || "Sanitary Pads (Regular)");
  const [batchNo, setBatchNo] = useState(trip?.batch_no || "");
  const [expectedQty, setExpectedQty] = useState(String(trip?.quantity || 2000));
  const [deliveredQty, setDeliveredQty] = useState(String(trip?.quantity || 2000));
  const [recipientName, setRecipientName] = useState("");
  const [recipientDesig, setRecipientDesig] = useState("Principal / Storekeeper");
  const [signature, setSignature] = useState("");
  const [remarks, setRemarks] = useState("");
  const [status, setStatus] = useState<(typeof OUTCOMES)[number]>("Delivered");
  const [photo, setPhoto] = useState<{ uri: string; base64?: string | null } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [delNo, setDelNo] = useState<string | null>(null);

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
    if (!recipientName.trim()) {
      Alert.alert("Recipient Required", "Enter the recipient's name to confirm delivery.");
      return;
    }
    setSubmitting(true);
    try {
      let photoUrl = "";
      if (photo) {
        photoUrl = await uploadEvidencePhoto(photo.uri, "org-evidence", orgEmployee.id, photo.base64);
      }
      const { data, error } = await supabase.rpc("confirm_logistics_delivery", {
        p_trip_id: trip?.id ?? null,
        p_shipment_id: trip?.shipment_id ?? null,
        p_destination_name: destination.trim(),
        p_product_name: product.trim(),
        p_batch_no: batchNo.trim(),
        p_expected_qty: Number(expectedQty) || 0,
        p_delivered_qty: Number(deliveredQty) || 0,
        p_recipient_name: recipientName.trim(),
        p_recipient_designation: recipientDesig.trim(),
        p_photo_url: photoUrl,
        p_signature_text: signature.trim() || recipientName.trim(),
        p_remarks: remarks.trim(),
        p_status: status,
      });
      if (error) throw new Error(error.message);
      await reload();
      setDelNo((data as any)?.delivery_no || "Confirmed");
    } catch (err: any) {
      Alert.alert("POD Failed", err?.message || "Could not submit proof of delivery.");
    } finally {
      setSubmitting(false);
    }
  };

  if (delNo) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.confirmBox}>
          <Ionicons name="checkmark-circle" size={64} color={COLORS.success} />
          <Text style={styles.confirmTitle}>Delivery Confirmed: {delNo}</Text>
          <Text style={styles.confirmSub}>Proof of delivery and recipient signature synced in real time.</Text>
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
          <Text style={styles.headerTitle}>Delivery Confirmation (POD)</Text>
          <View style={{ width: 36 }} />
        </View>

        <Card style={{ gap: 11 }}>
          <InlineBatchQrButton
            expectedBatchNo={batchNo || undefined}
            label="Scan Batch QR at Delivery"
            onVerified={(b) => {
              setProduct(b.product_name);
              setBatchNo(b.batch_no);
            }}
          />
          <Text style={styles.label}>Destination</Text>
          <TextInput value={destination} onChangeText={setDestination} style={styles.input} />
          <Text style={styles.label}>Product</Text>
          <TextInput value={product} onChangeText={setProduct} style={styles.input} />
          <Text style={styles.label}>Batch No</Text>
          <TextInput value={batchNo} onChangeText={setBatchNo} style={styles.input} />

          <View style={styles.row2}>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>Expected Qty</Text>
              <TextInput value={expectedQty} onChangeText={setExpectedQty} keyboardType="numeric" style={styles.input} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>Delivered Qty *</Text>
              <TextInput value={deliveredQty} onChangeText={setDeliveredQty} keyboardType="numeric" style={styles.input} />
            </View>
          </View>

          <Text style={styles.label}>Delivery Outcome</Text>
          <View style={styles.chipWrap}>
            {OUTCOMES.map((o) => (
              <TouchableOpacity key={o} onPress={() => setStatus(o)} style={[styles.chip, status === o && styles.chipActive]}>
                <Text style={[styles.chipText, status === o && styles.chipTextActive]}>{o}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.label}>Recipient Name *</Text>
          <TextInput value={recipientName} onChangeText={setRecipientName} placeholder="e.g. Ms. Reena Das" style={styles.input} />
          <Text style={styles.label}>Recipient Designation</Text>
          <TextInput value={recipientDesig} onChangeText={setRecipientDesig} style={styles.input} />
          <Text style={styles.label}>Recipient Signature / Sign-off</Text>
          <TextInput value={signature} onChangeText={setSignature} placeholder="Type signature confirmation..." style={styles.input} />
          <Text style={styles.label}>Remarks</Text>
          <TextInput value={remarks} onChangeText={setRemarks} placeholder="Delivery notes..." style={styles.input} />

          <View style={styles.row2}>
            <PrimaryButton title="Take Photo" variant="outline" onPress={() => pickPhoto(true)} style={{ flex: 1 }} />
            <PrimaryButton title="Gallery" variant="outline" onPress={() => pickPhoto(false)} style={{ flex: 1 }} />
          </View>
          {photo && <Image source={{ uri: photo.uri }} style={styles.previewImg} />}

          <PrimaryButton title="Submit Proof of Delivery" onPress={handleSubmit} loading={submitting} />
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
  headerTitle: { fontSize: 17, fontWeight: "900", color: COLORS.text },
  label: { fontSize: 12.5, fontWeight: "700", color: COLORS.text },
  input: { backgroundColor: COLORS.bg, borderWidth: 1, borderColor: COLORS.border, borderRadius: RADIUS.md, paddingHorizontal: 12, paddingVertical: 9, fontSize: 14, color: COLORS.text },
  row2: { flexDirection: "row", gap: 10 },
  chipWrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: RADIUS.full, backgroundColor: COLORS.bg, borderWidth: 1, borderColor: COLORS.border },
  chipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  chipText: { fontSize: 12, fontWeight: "700", color: COLORS.textMuted },
  chipTextActive: { color: COLORS.white },
  previewImg: { width: 90, height: 90, borderRadius: RADIUS.md },
  confirmBox: { flex: 1, alignItems: "center", justifyContent: "center", padding: 28 },
  confirmTitle: { fontSize: 20, fontWeight: "900", color: COLORS.text, marginTop: 12 },
  confirmSub: { fontSize: 14, color: COLORS.textMuted, textAlign: "center", marginTop: 8 },
});

