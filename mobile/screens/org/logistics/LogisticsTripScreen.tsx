import React, { useState } from "react";
import { Alert, RefreshControl,  ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { COLORS, RADIUS, SPACING } from "../../../constants/theme";
import { Card, EmptyState, PrimaryButton, StatusBadge } from "../../../components/UiComponents";
import { InlineBatchQrButton } from "../../../components/InlineBatchQrButton";
import { supabase } from "../../../services/supabase";
import type { OrgMobileDataState } from "../../../hooks/useOrgMobileData";

export function LogisticsTripScreen({
  data,
  refreshing,
  onRefresh,
  navigation,
  reload,
}: {
  data: OrgMobileDataState;
  refreshing: boolean;
  onRefresh: () => void;
  navigation: any;
  reload: () => Promise<void>;
}) {
  const [delayReason, setDelayReason] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  const updateTrip = async (id: string, status: string, reason = "") => {
    setBusyId(id);
    try {
      const { error } = await supabase
        .from("logistics_trips")
        .update({ status, delay_reason: reason })
        .eq("id", id);
      if (error) throw new Error(error.message);
      await reload();
    } catch (err: any) {
      Alert.alert("Update Failed", err?.message || "Could not update trip.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.container}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        <Text style={styles.title}>Assigned Trips & Tracking</Text>
        <Text style={styles.sub}>Scan Batch QR at pickup, update transit & destination arrival</Text>

        <InlineBatchQrButton
          label="Scan Batch QR at Pickup"
          onVerified={() => {}}
        />

        {data.trips.length === 0 ? (
          <EmptyState title="No trips assigned" subtitle="Trips assigned to your fleet will appear here." />
        ) : (
          <View style={{ gap: 12 }}>
            {data.trips.map((t) => (
              <Card key={t.id}>
                <View style={styles.rowBetween}>
                  <Text style={styles.code}>{t.trip_no}</Text>
                  <StatusBadge label={t.status} />
                </View>
                <Text style={styles.name}>{t.pickup_warehouse} → {t.destination_name}</Text>
                <Text style={styles.meta}>
                  {t.product_name} ({t.quantity}) • Vehicle: {t.vehicle_no || "—"} • Driver: {t.driver_name || "—"}
                </Text>

                <View style={styles.btnWrap}>
                  {t.status === "Assigned" && (
                    <PrimaryButton title="Confirm Pickup" onPress={() => updateTrip(t.id, "Pickup Confirmed")} loading={busyId === t.id} />
                  )}
                  {t.status === "Pickup Confirmed" && (
                    <PrimaryButton title="Start Trip (In Transit)" onPress={() => updateTrip(t.id, "In Transit")} loading={busyId === t.id} />
                  )}
                  {(t.status === "In Transit" || t.status === "Delayed") && (
                    <>
                      <PrimaryButton title="Reached Destination" onPress={() => updateTrip(t.id, "Reached Destination")} loading={busyId === t.id} />
                      <View style={styles.delayRow}>
                        <TextInput value={delayReason} onChangeText={setDelayReason} placeholder="Delay reason..." style={[styles.input, { flex: 1 }]} />
                        <TouchableOpacity onPress={() => updateTrip(t.id, "Delayed", delayReason || "Traffic / Route delay")} style={styles.delayBtn}>
                          <Text style={{ color: "#991B1B", fontWeight: "800", fontSize: 12 }}>Delay</Text>
                        </TouchableOpacity>
                      </View>
                    </>
                  )}
                  {t.status === "Reached Destination" && (
                    <PrimaryButton
                      title="Proceed to Delivery Proof (POD)"
                      onPress={() => navigation.navigate("LogisticsDeliveryConfirm", { trip: t })}
                    />
                  )}
                </View>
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
  title: { fontSize: 21, fontWeight: "900", color: COLORS.text },
  sub: { fontSize: 13, color: COLORS.textMuted, marginTop: 2, marginBottom: 14 },
  rowBetween: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  code: { fontSize: 12, fontWeight: "800", color: COLORS.primary },
  name: { fontSize: 15.5, fontWeight: "800", color: COLORS.text, marginTop: 4 },
  meta: { fontSize: 12.5, color: COLORS.textMuted, marginTop: 3 },
  btnWrap: { gap: 8, marginTop: 12 },
  delayRow: { flexDirection: "row", gap: 8, alignItems: "center" },
  input: { backgroundColor: COLORS.bg, borderWidth: 1, borderColor: COLORS.border, borderRadius: RADIUS.md, paddingHorizontal: 10, paddingVertical: 8, fontSize: 13 },
  delayBtn: { backgroundColor: COLORS.dangerSoft, paddingHorizontal: 14, paddingVertical: 10, borderRadius: RADIUS.md },
});

