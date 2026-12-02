import React, { useState } from "react";
import { Alert, RefreshControl,  ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { COLORS, RADIUS, SPACING } from "../../../constants/theme";
import { Card, EmptyState, PrimaryButton, StatusBadge } from "../../../components/UiComponents";
import { supabase } from "../../../services/supabase";
import type { OrgMobileDataState } from "../../../hooks/useOrgMobileData";

const ADJ_TYPES = ["Cycle Count", "Damage Write-Off", "Location Transfer", "Expiry Quarantine", "Addition"];

export function WarehouseStockUpdateScreen({
  data,
  refreshing,
  onRefresh,
  reload,
}: {
  data: OrgMobileDataState;
  refreshing: boolean;
  onRefresh: () => void;
  reload: () => Promise<void>;
}) {
  const [selectedId, setSelectedId] = useState(data.warehouseStock[0]?.id || "");
  const [delta, setDelta] = useState("0");
  const [zone, setZone] = useState("Zone A");
  const [rack, setRack] = useState("Rack A-02");
  const [bin, setBin] = useState("Bin 01");
  const [adjType, setAdjType] = useState(ADJ_TYPES[0]);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);

  const handleAdjust = async () => {
    const stockId = selectedId || data.warehouseStock[0]?.id;
    if (!stockId) {
      Alert.alert("No Batch", "Select a batch to adjust.");
      return;
    }
    if (!reason.trim()) {
      Alert.alert("Reason Required", "Manual stock adjustments require a reason.");
      return;
    }
    setBusy(true);
    try {
      const { error } = await supabase.rpc("adjust_warehouse_stock", {
        p_stock_id: stockId,
        p_quantity_delta: Number(delta) || 0,
        p_storage_zone: zone.trim(),
        p_rack_no: rack.trim(),
        p_bin_no: bin.trim(),
        p_adjustment_type: adjType,
        p_reason: reason.trim(),
        p_remarks: "",
      });
      if (error) throw new Error(error.message);
      setReason("");
      await reload();
      Alert.alert("Updated", "Stock & location updated with audit log.");
    } catch (err: any) {
      Alert.alert("Update Failed", err?.message || "Could not adjust stock.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.container}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        <Text style={styles.title}>Inventory & Stock Update</Text>

        {data.warehouseStock.length > 0 && (
          <Card style={{ gap: 10, marginBottom: 16 }}>
            <Text style={styles.subTitle}>Stock & Bin Update</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={{ flexDirection: "row", gap: 8 }}>
                {data.warehouseStock.map((w) => {
                  const active = (selectedId || data.warehouseStock[0]?.id) === w.id;
                  return (
                    <TouchableOpacity key={w.id} onPress={() => setSelectedId(w.id)} style={[styles.chip, active && styles.chipActive]}>
                      <Text style={[styles.chipText, active && styles.chipTextActive]}>{w.batch_no} ({w.available_qty})</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </ScrollView>

            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
              {ADJ_TYPES.map((t) => (
                <TouchableOpacity key={t} onPress={() => setAdjType(t)} style={[styles.chip, adjType === t && styles.chipActive]}>
                  <Text style={[styles.chipText, adjType === t && styles.chipTextActive]}>{t}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={{ flexDirection: "row", gap: 8 }}>
              <TextInput value={delta} onChangeText={setDelta} keyboardType="numbers-and-punctuation" placeholder="Qty Delta (+/-)" style={[styles.input, { flex: 1 }]} />
              <TextInput value={zone} onChangeText={setZone} placeholder="Zone" style={[styles.input, { flex: 1 }]} />
            </View>
            <View style={{ flexDirection: "row", gap: 8 }}>
              <TextInput value={rack} onChangeText={setRack} placeholder="Rack" style={[styles.input, { flex: 1 }]} />
              <TextInput value={bin} onChangeText={setBin} placeholder="Bin" style={[styles.input, { flex: 1 }]} />
            </View>
            <TextInput value={reason} onChangeText={setReason} placeholder="Reason (Mandatory) *" style={styles.input} />
            <PrimaryButton title="Save Stock Update" onPress={handleAdjust} loading={busy} />
          </Card>
        )}

        <Text style={styles.subTitle}>Batch-Wise Stock ({data.warehouseStock.length})</Text>
        {data.warehouseStock.length === 0 ? (
          <EmptyState title="No batches in warehouse" subtitle="Generate a GRN first." />
        ) : (
          <View style={{ gap: 10, marginTop: 8 }}>
            {data.warehouseStock.map((w) => (
              <Card key={w.id}>
                <View style={styles.rowBetween}>
                  <Text style={styles.code}>{w.batch_no}</Text>
                  <StatusBadge label={w.status || "Available"} />
                </View>
                <Text style={styles.name}>{w.product_name}</Text>
                <Text style={styles.meta}>Avail: {w.available_qty} • Loc: {w.aisle_location} • Exp: {w.expiry_date || "—"}</Text>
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
  container: { padding: SPACING.lg, paddingBottom: 32 },
  title: { fontSize: 21, fontWeight: "900", color: COLORS.text, marginBottom: 12 },
  subTitle: { fontSize: 15, fontWeight: "800", color: COLORS.text },
  chip: { paddingHorizontal: 11, paddingVertical: 6, borderRadius: RADIUS.full, backgroundColor: COLORS.bg, borderWidth: 1, borderColor: COLORS.border },
  chipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  chipText: { fontSize: 11.5, fontWeight: "700", color: COLORS.textMuted },
  chipTextActive: { color: COLORS.white },
  input: { backgroundColor: COLORS.bg, borderWidth: 1, borderColor: COLORS.border, borderRadius: RADIUS.md, paddingHorizontal: 12, paddingVertical: 9, fontSize: 13.5, color: COLORS.text },
  rowBetween: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  code: { fontSize: 12, fontWeight: "800", color: COLORS.primary },
  name: { fontSize: 15, fontWeight: "800", color: COLORS.text, marginTop: 4 },
  meta: { fontSize: 12, color: COLORS.textMuted, marginTop: 3 },
});

