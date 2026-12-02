import React, { useState } from "react";
import { Alert, RefreshControl,  ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import * as ImagePicker from "expo-image-picker";
import { COLORS, RADIUS, SPACING } from "../../../constants/theme";
import { Card, EmptyState, PrimaryButton, StatusBadge } from "../../../components/UiComponents";
import { useAuth } from "../../../contexts/AuthContext";
import { supabase } from "../../../services/supabase";
import { uploadEvidencePhoto } from "../../../services/storage";
import type { OrgMobileDataState } from "../../../hooks/useOrgMobileData";

export function WarehousePickingDispatchScreen({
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
  const { orgEmployee } = useAuth();
  const isDispatch = orgEmployee?.role === "Dispatch Operator";
  const [selectedTask, setSelectedTask] = useState<any>(null);
  const [scanCode, setScanCode] = useState("");
  const [packedQty, setPackedQty] = useState("");
  const [vehicleNo, setVehicleNo] = useState("OD-02-WH-2026");
  const [logisticsName, setLogisticsName] = useState("Ritly Logistics");
  const [driverName, setDriverName] = useState("Ramesh Swain");
  const [proof, setProof] = useState<{ uri: string; base64?: string | null } | null>(null);
  const [busy, setBusy] = useState(false);

  const handlePack = async () => {
    if (!selectedTask) return;
    const q = Number(packedQty) || selectedTask.requested_qty;
    if (scanCode.trim() && selectedTask.batch_no && scanCode.trim() !== selectedTask.batch_no) {
      Alert.alert("Scan Mismatch", `Expected batch ${selectedTask.batch_no}`);
      return;
    }
    setBusy(true);
    try {
      const { error } = await supabase
        .from("picking_tasks")
        .update({ picked_qty: q, packed_qty: q, status: "Packed", packed_at: new Date().toISOString() })
        .eq("id", selectedTask.id);
      if (error) throw new Error(error.message);
      setSelectedTask(null);
      await reload();
      Alert.alert("Packed", "Order marked Packed and ready for Dispatch Operator.");
    } catch (err: any) {
      Alert.alert("Failed", err?.message || "Could not confirm packing.");
    } finally {
      setBusy(false);
    }
  };

  const handleDispatch = async () => {
    if (!selectedTask || !orgEmployee) return;
    const stock = data.warehouseStock.find((w) => w.batch_no === selectedTask.batch_no) || data.warehouseStock[0];
    if (!stock) {
      Alert.alert("No Stock", "No matching warehouse stock batch found.");
      return;
    }
    setBusy(true);
    try {
      let proofUrl = "";
      if (proof) {
        proofUrl = await uploadEvidencePhoto(proof.uri, "org-evidence", orgEmployee.id, proof.base64);
      }
      const { data: res, error } = await supabase.rpc("confirm_warehouse_dispatch", {
        p_pick_task_id: selectedTask.id,
        p_stock_id: stock.id,
        p_destination_name: selectedTask.destination_name,
        p_quantity: Number(packedQty) || selectedTask.packed_qty || selectedTask.requested_qty,
        p_vehicle_no: vehicleNo.trim(),
        p_logistics_name: logisticsName.trim(),
        p_driver_name: driverName.trim(),
        p_proof_url: proofUrl,
      });
      if (error) throw new Error(error.message);
      setSelectedTask(null);
      await reload();
      Alert.alert("Dispatched", `Shipment ${(res as any)?.shipment_no || ""} created.`);
    } catch (err: any) {
      Alert.alert("Dispatch Failed", err?.message || "Could not dispatch.");
    } finally {
      setBusy(false);
    }
  };

  const pickDoc = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({ quality: 0.7, base64: true });
    if (!res.canceled && res.assets?.[0]?.uri) {
      setProof({ uri: res.assets[0].uri, base64: res.assets[0].base64 });
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.container}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        <Text style={styles.title}>{isDispatch ? "Outward Dispatch" : "Picking & Packing"}</Text>

        {selectedTask && (
          <Card style={{ gap: 10, marginBottom: 16, borderColor: COLORS.primary }}>
            <Text style={styles.name}>{selectedTask.pick_code} — {selectedTask.destination_name}</Text>
            <Text style={styles.meta}>{selectedTask.product_name} • Batch: {selectedTask.batch_no} • Loc: {selectedTask.storage_location}</Text>
            <TextInput value={scanCode} onChangeText={setScanCode} placeholder={`Scan / Verify Batch (${selectedTask.batch_no})`} style={styles.input} />
            <TextInput value={packedQty} onChangeText={setPackedQty} keyboardType="numeric" placeholder={`Qty (${selectedTask.requested_qty})`} style={styles.input} />

            {isDispatch && (
              <>
                <TextInput value={vehicleNo} onChangeText={setVehicleNo} placeholder="Vehicle No" style={styles.input} />
                <TextInput value={logisticsName} onChangeText={setLogisticsName} placeholder="Logistics Partner" style={styles.input} />
                <TextInput value={driverName} onChangeText={setDriverName} placeholder="Driver Name" style={styles.input} />
                <PrimaryButton title={proof ? "Document Attached ✓" : "Upload Dispatch Document"} variant="outline" onPress={pickDoc} />
              </>
            )}

            <View style={{ flexDirection: "row", gap: 10 }}>
              <PrimaryButton title="Cancel" variant="outline" onPress={() => setSelectedTask(null)} style={{ flex: 1 }} />
              <PrimaryButton
                title={isDispatch ? "Confirm Handover" : "Confirm Packing"}
                onPress={isDispatch ? handleDispatch : handlePack}
                loading={busy}
                style={{ flex: 1 }}
              />
            </View>
          </Card>
        )}

        {data.pickingTasks.length === 0 ? (
          <EmptyState title="No picking tasks" subtitle="Tasks assigned from Warehouse Web will appear here." />
        ) : (
          <View style={{ gap: 10 }}>
            {data.pickingTasks.map((t) => (
              <TouchableOpacity
                key={t.id}
                onPress={() => {
                  setSelectedTask(t);
                  setScanCode(t.batch_no || "");
                  setPackedQty(String(t.requested_qty));
                }}
              >
                <Card>
                  <View style={styles.rowBetween}>
                    <Text style={styles.code}>{t.pick_code}</Text>
                    <StatusBadge label={t.status} />
                  </View>
                  <Text style={styles.name}>{t.destination_name}</Text>
                  <Text style={styles.meta}>{t.product_name} ({t.requested_qty}) • Batch: {t.batch_no}</Text>
                </Card>
              </TouchableOpacity>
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
  rowBetween: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  code: { fontSize: 12, fontWeight: "800", color: COLORS.primary },
  name: { fontSize: 15, fontWeight: "800", color: COLORS.text, marginTop: 4 },
  meta: { fontSize: 12.5, color: COLORS.textMuted, marginTop: 3 },
  input: { backgroundColor: COLORS.bg, borderWidth: 1, borderColor: COLORS.border, borderRadius: RADIUS.md, paddingHorizontal: 12, paddingVertical: 9, fontSize: 13.5, color: COLORS.text },
});

