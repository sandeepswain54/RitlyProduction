import React, { useState } from "react";
import { Alert, RefreshControl,  ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { COLORS, RADIUS, SPACING } from "../../../constants/theme";
import { Card, EmptyState, PrimaryButton } from "../../../components/UiComponents";
import { useAuth } from "../../../contexts/AuthContext";
import { supabase } from "../../../services/supabase";
import type { OrgMobileDataState } from "../../../hooks/useOrgMobileData";

export function LogisticsFleetScreen({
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
  const [vehNo, setVehNo] = useState("OD-02-LP-2026");
  const [driverName, setDriverName] = useState("");
  const [zone, setZone] = useState("Bhubaneswar - Cuttack");
  const [busy, setBusy] = useState(false);

  const handleAddVehicle = async () => {
    if (!orgEmployee || !vehNo.trim()) return;
    setBusy(true);
    try {
      const { error } = await supabase.from("fleet_vehicles").insert({
        org_id: orgEmployee.org_id,
        vehicle_no: vehNo.trim(),
        driver_name: driverName.trim() || "Assigned Driver",
        route_zone: zone.trim(),
      });
      if (error) throw new Error(error.message);
      await reload();
      Alert.alert("Vehicle Added", `${vehNo} registered to fleet.`);
    } catch (err: any) {
      Alert.alert("Failed", err?.message || "Could not add vehicle.");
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
        <Text style={styles.title}>Fleet & Vehicle Management</Text>

        <Card style={{ gap: 10, marginBottom: 16 }}>
          <Text style={styles.subTitle}>Register Vehicle</Text>
          <TextInput value={vehNo} onChangeText={setVehNo} placeholder="Registration No" style={styles.input} />
          <TextInput value={driverName} onChangeText={setDriverName} placeholder="Assigned Driver" style={styles.input} />
          <TextInput value={zone} onChangeText={setZone} placeholder="Route Zone" style={styles.input} />
          <PrimaryButton title="Add Vehicle" onPress={handleAddVehicle} loading={busy} />
        </Card>

        <Text style={styles.subTitle}>Active Fleet ({data.fleetVehicles.length})</Text>
        {data.fleetVehicles.length === 0 ? (
          <EmptyState title="No vehicles registered" subtitle="Add a vehicle above." />
        ) : (
          <View style={{ gap: 10, marginTop: 8 }}>
            {data.fleetVehicles.map((v) => (
              <Card key={v.id}>
                <Text style={styles.name}>{v.vehicle_no}</Text>
                <Text style={styles.meta}>Driver: {v.driver_name} • Zone: {v.route_zone}</Text>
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
  input: { backgroundColor: COLORS.bg, borderWidth: 1, borderColor: COLORS.border, borderRadius: RADIUS.md, paddingHorizontal: 12, paddingVertical: 9, fontSize: 13.5, color: COLORS.text },
  name: { fontSize: 15.5, fontWeight: "800", color: COLORS.text },
  meta: { fontSize: 12.5, color: COLORS.textMuted, marginTop: 3 },
});

