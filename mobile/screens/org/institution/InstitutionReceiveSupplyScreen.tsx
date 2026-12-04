import React, { useState } from "react";
import { Alert,  ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { COLORS, RADIUS, SPACING } from "../../../constants/theme";
import { Card, PrimaryButton } from "../../../components/UiComponents";
import { InlineBatchQrButton } from "../../../components/InlineBatchQrButton";
import { useAuth } from "../../../contexts/AuthContext";
import { supabase } from "../../../services/supabase";

const PRODUCTS = ["Sanitary Pads (Regular)", "Sanitary Pads (XL)", "Menstrual Cups", "Reusable Cloth Pads"];

export function InstitutionReceiveSupplyScreen({
  navigation,
  reload,
}: {
  navigation: any;
  reload: () => Promise<void>;
}) {
  const { orgEmployee } = useAuth();
  const [shipmentNo, setShipmentNo] = useState("SH-2026-018");
  const [product, setProduct] = useState(PRODUCTS[0]);
  const [batchNo, setBatchNo] = useState("BCH-2026-001");
  const [hostelName, setHostelName] = useState(orgEmployee?.assigned_location || "Central Store");
  const [qty, setQty] = useState("2000");
  const [receivedDate, setReceivedDate] = useState(new Date().toISOString().slice(0, 10));
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const handleSubmit = async () => {
    if (!orgEmployee) return;
    const received = Number(qty) || 0;
    if (received <= 0) {
      Alert.alert("Invalid Quantity", "Enter a positive quantity received.");
      return;
    }
    setSubmitting(true);
    try {
      const { error } = await supabase.from("institution_inventory").insert({
        org_id: orgEmployee.org_id,
        product_name: product,
        batch_no: batchNo.trim(),
        hostel_name: hostelName.trim() || "Central Store",
        received_qty: received,
        available_qty: received,
        distributed_qty: 0,
        received_at: new Date(receivedDate).toISOString(),
      });
      if (error) throw new Error(error.message);
      await reload();
      setDone(true);
    } catch (err: any) {
      Alert.alert("Receipt Failed", err?.message || "Could not record supply receipt.");
    } finally {
      setSubmitting(false);
    }
  };

  if (done) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.confirmBox}>
          <Ionicons name="checkmark-circle" size={64} color={COLORS.success} />
          <Text style={styles.confirmTitle}>Supply Received</Text>
          <Text style={styles.confirmSub}>{qty} packs of {product} added to institution inventory.</Text>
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
          <Text style={styles.headerTitle}>Receive Supply</Text>
          <View style={{ width: 36 }} />
        </View>

        <Card style={{ gap: 12 }}>
          <InlineBatchQrButton
            label="Scan Batch QR to Verify Receipt"
            onVerified={(b) => {
              setProduct(b.product_name);
              setBatchNo(b.batch_no);
              setQty(String(b.available_qty || b.quantity));
            }}
          />
          <Text style={styles.label}>Shipment / Dispatch No</Text>
          <TextInput value={shipmentNo} onChangeText={setShipmentNo} style={styles.input} />

          <Text style={styles.label}>Product</Text>
          <View style={styles.chipWrap}>
            {PRODUCTS.map((p) => (
              <TouchableOpacity key={p} onPress={() => setProduct(p)} style={[styles.chip, product === p && styles.chipActive]}>
                <Text style={[styles.chipText, product === p && styles.chipTextActive]}>{p}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.label}>Batch Number</Text>
          <TextInput value={batchNo} onChangeText={setBatchNo} style={styles.input} />

          <Text style={styles.label}>Store / Hostel Allocation</Text>
          <TextInput value={hostelName} onChangeText={setHostelName} style={styles.input} />

          <Text style={styles.label}>Quantity Received (Packs)</Text>
          <TextInput value={qty} onChangeText={setQty} keyboardType="numeric" style={styles.input} />

          <Text style={styles.label}>Received Date</Text>
          <TextInput value={receivedDate} onChangeText={setReceivedDate} style={styles.input} />

          <PrimaryButton title="Confirm Supply Receipt" onPress={handleSubmit} loading={submitting} />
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
  input: { backgroundColor: COLORS.bg, borderWidth: 1, borderColor: COLORS.border, borderRadius: RADIUS.md, paddingHorizontal: 12, paddingVertical: 10, fontSize: 14, color: COLORS.text },
  chipWrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: RADIUS.full, backgroundColor: COLORS.bg, borderWidth: 1, borderColor: COLORS.border },
  chipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  chipText: { fontSize: 12, fontWeight: "700", color: COLORS.textMuted },
  chipTextActive: { color: COLORS.white },
  confirmBox: { flex: 1, alignItems: "center", justifyContent: "center", padding: 28 },
  confirmTitle: { fontSize: 22, fontWeight: "900", color: COLORS.text, marginTop: 12 },
  confirmSub: { fontSize: 14, color: COLORS.textMuted, textAlign: "center", marginTop: 8 },
});

