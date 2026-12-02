import React, { useState } from "react";
import { Alert,  ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { COLORS, RADIUS, SPACING } from "../../../constants/theme";
import { Card, PrimaryButton } from "../../../components/UiComponents";
import { useAuth } from "../../../contexts/AuthContext";
import { supabase } from "../../../services/supabase";

const PRODUCTS = ["Sanitary Pads (Regular)", "Sanitary Pads (XL)", "Menstrual Cups", "Reusable Cloth Pads"];
const GROUPS = ["Students", "Hostel Residents", "NSS / Awareness Camp"];

export function InstitutionDistributionScreen({
  navigation,
  reload,
}: {
  navigation: any;
  reload: () => Promise<void>;
}) {
  const { orgEmployee } = useAuth();
  const [product, setProduct] = useState(PRODUCTS[0]);
  const [batchNo, setBatchNo] = useState("BCH-2026-001");
  const [qty, setQty] = useState("150");
  const [category, setCategory] = useState(GROUPS[0]);
  const [deptOrHostel, setDeptOrHostel] = useState(orgEmployee?.assigned_location || "Hostel - Girls Block A");
  const [remarks, setRemarks] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [doneCode, setDoneCode] = useState<string | null>(null);

  const handleSubmit = async () => {
    const q = Number(qty) || 0;
    if (q <= 0) {
      Alert.alert("Invalid Quantity", "Enter a positive quantity distributed.");
      return;
    }
    setSubmitting(true);
    try {
      const { data, error } = await supabase.rpc("record_institution_distribution", {
        p_product_name: product,
        p_batch_no: batchNo.trim(),
        p_distribution_date: new Date().toISOString().slice(0, 10),
        p_quantity: q,
        p_beneficiary_category: category,
        p_department_or_hostel: deptOrHostel.trim(),
        p_remarks: remarks.trim(),
      });
      if (error) throw new Error(error.message);
      await reload();
      setDoneCode((data as any)?.record_code || "Recorded");
    } catch (err: any) {
      Alert.alert("Submission Failed", err?.message || "Could not record distribution.");
    } finally {
      setSubmitting(false);
    }
  };

  if (doneCode) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.confirmBox}>
          <Ionicons name="checkmark-circle" size={64} color={COLORS.success} />
          <Text style={styles.confirmTitle}>Distribution Confirmed</Text>
          <Text style={styles.confirmSub}>
            Record {doneCode} ({qty} packs) saved and synced to the Institution Web Portal.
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
          <Text style={styles.headerTitle}>Distribute to Students</Text>
          <View style={{ width: 36 }} />
        </View>

        <Card style={{ gap: 12 }}>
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

          <Text style={styles.label}>Quantity Distributed (Packs)</Text>
          <TextInput value={qty} onChangeText={setQty} keyboardType="numeric" style={styles.input} />

          <Text style={styles.label}>Beneficiary Group (Aggregate — No Student Login Required)</Text>
          <View style={styles.chipWrap}>
            {GROUPS.map((g) => (
              <TouchableOpacity key={g} onPress={() => setCategory(g)} style={[styles.chip, category === g && styles.chipActive]}>
                <Text style={[styles.chipText, category === g && styles.chipTextActive]}>{g}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.label}>Class / Hostel / Department</Text>
          <TextInput value={deptOrHostel} onChangeText={setDeptOrHostel} style={styles.input} />

          <Text style={styles.label}>Remarks</Text>
          <TextInput value={remarks} onChangeText={setRemarks} placeholder="Notes..." style={styles.input} />

          <PrimaryButton title="Submit Distribution" onPress={handleSubmit} loading={submitting} />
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

