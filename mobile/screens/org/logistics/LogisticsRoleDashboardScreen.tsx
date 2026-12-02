import React from "react";
import { RefreshControl,  ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { COLORS, RADIUS, SPACING } from "../../../constants/theme";
import { useAuth } from "../../../contexts/AuthContext";
import { Card, EmptyState, GradientBanner, StatTile, StatusBadge } from "../../../components/UiComponents";
import type { OrgMobileDataState } from "../../../hooks/useOrgMobileData";

export function LogisticsRoleDashboardScreen({
  data,
  refreshing,
  onRefresh,
  navigation,
}: {
  data: OrgMobileDataState;
  refreshing: boolean;
  onRefresh: () => void;
  navigation: any;
}) {
  const { orgEmployee } = useAuth();
  const role = orgEmployee?.role || "Driver";
  const activeTrips = data.trips.filter((t) => !["Delivered", "Failed Delivery"].includes(t.status));
  const completed = data.trips.filter((t) => t.status === "Delivered").length;
  const delayed = data.trips.filter((t) => t.status === "Delayed").length;

  const quickActions =
    role === "Fleet Supervisor"
      ? [
          { title: "Fleet Vehicles", icon: "car-outline" as const, tint: COLORS.primary, bg: COLORS.primarySoft, onPress: () => navigation.navigate("Fleet") },
          { title: "Assign Trip", icon: "add-circle-outline" as const, tint: COLORS.info, bg: COLORS.infoSoft, onPress: () => navigation.navigate("Fleet") },
          { title: "Trip Monitor", icon: "map-outline" as const, tint: COLORS.success, bg: COLORS.successSoft, onPress: () => navigation.navigate("Trips") },
          { title: "POD History", icon: "document-text-outline" as const, tint: COLORS.accent, bg: COLORS.accentSoft, onPress: () => navigation.navigate("LogisticsDeliveryConfirm", { trip: activeTrips[0] ?? null }) },
        ]
      : role === "Delivery Agent"
      ? [
          { title: "Deliveries", icon: "cube-outline" as const, tint: COLORS.primary, bg: COLORS.primarySoft, onPress: () => navigation.navigate("Trips") },
          { title: "Confirm POD", icon: "checkmark-done-outline" as const, tint: COLORS.success, bg: COLORS.successSoft, onPress: () => navigation.navigate("LogisticsDeliveryConfirm", { trip: activeTrips[0] ?? null }) },
          { title: "Trip Status", icon: "navigate-outline" as const, tint: COLORS.info, bg: COLORS.infoSoft, onPress: () => navigation.navigate("Trips") },
          { title: "History", icon: "time-outline" as const, tint: COLORS.accent, bg: COLORS.accentSoft, onPress: () => navigation.navigate("Trips") },
        ]
      : [
          { title: "Assigned Trips", icon: "car-outline" as const, tint: COLORS.primary, bg: COLORS.primarySoft, onPress: () => navigation.navigate("Trips") },
          { title: "Scan & Load", icon: "qr-code-outline" as const, tint: COLORS.info, bg: COLORS.infoSoft, onPress: () => navigation.navigate("Trips") },
          { title: "Update Status", icon: "refresh-outline" as const, tint: COLORS.warning, bg: COLORS.warningSoft, onPress: () => navigation.navigate("Trips") },
          { title: "Delivery Proof", icon: "camera-outline" as const, tint: COLORS.success, bg: COLORS.successSoft, onPress: () => navigation.navigate("LogisticsDeliveryConfirm", { trip: activeTrips[0] ?? null }) },
        ];

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.container}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        <View style={styles.topRow}>
          <View>
            <Text style={styles.greeting}>Hello, {orgEmployee?.full_name} 👋</Text>
            <Text style={styles.roleLine}>{role} • {orgEmployee?.assigned_location || "Logistics"}</Text>
          </View>
          <TouchableOpacity onPress={() => navigation.navigate("Notifications")} style={styles.bellBtn}>
            <Ionicons name="notifications-outline" size={22} color={COLORS.primaryDark} />
          </TouchableOpacity>
        </View>

        <GradientBanner
          title={`My Deliveries (${activeTrips.length})`}
          subtitle="Pick, transport & deliver assigned shipments with proof"
          onPress={() => navigation.navigate("Trips")}
        />

        <View style={styles.grid}>
          {quickActions.map((qa) => (
            <TouchableOpacity key={qa.title} activeOpacity={0.85} onPress={qa.onPress} style={styles.actionTile}>
              <View style={[styles.actionIcon, { backgroundColor: qa.bg }]}>
                <Ionicons name={qa.icon} size={22} color={qa.tint} />
              </View>
              <Text style={styles.actionTitle}>{qa.title}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.statsRow}>
          <StatTile label="In Progress" value={activeTrips.length} icon="navigate-outline" />
          <StatTile label="Delivered" value={completed} icon="checkmark-done-outline" tint={COLORS.success} bg={COLORS.successSoft} />
          <StatTile label="Delayed" value={delayed} icon="alert-circle-outline" tint={COLORS.danger} bg={COLORS.dangerSoft} />
          <StatTile label="Vehicles" value={data.fleetVehicles.length} icon="car-outline" tint={COLORS.info} bg={COLORS.infoSoft} />
        </View>

        <Text style={styles.sectionTitle}>Today&apos;s Trips</Text>
        {data.trips.length === 0 ? (
          <EmptyState title="No trips assigned yet" subtitle="Trips assigned by Fleet Supervisor will appear here." />
        ) : (
          <View style={{ gap: 10 }}>
            {data.trips.slice(0, 4).map((t) => (
              <TouchableOpacity key={t.id} onPress={() => navigation.navigate("Trips")}>
                <Card>
                  <View style={styles.rowBetween}>
                    <Text style={styles.code}>{t.trip_no}</Text>
                    <StatusBadge label={t.status} />
                  </View>
                  <Text style={styles.itemTitle}>{t.pickup_warehouse} → {t.destination_name}</Text>
                  <Text style={styles.itemMeta}>{t.product_name} ({t.quantity}) • Vehicle: {t.vehicle_no || "—"}</Text>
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
  topRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 14 },
  greeting: { fontSize: 20, fontWeight: "900", color: COLORS.text },
  roleLine: { fontSize: 13, color: COLORS.textMuted, marginTop: 2, fontWeight: "600" },
  bellBtn: { width: 42, height: 42, borderRadius: 21, backgroundColor: COLORS.white, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: COLORS.border },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginVertical: 14 },
  actionTile: { width: "48%", backgroundColor: COLORS.white, borderRadius: RADIUS.lg, padding: 15, alignItems: "center", borderWidth: 1, borderColor: COLORS.border },
  actionIcon: { width: 42, height: 42, borderRadius: 21, alignItems: "center", justifyContent: "center", marginBottom: 8 },
  actionTitle: { fontSize: 13, fontWeight: "700", color: COLORS.text },
  statsRow: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginBottom: 16 },
  sectionTitle: { fontSize: 15.5, fontWeight: "800", color: COLORS.text, marginBottom: 10 },
  rowBetween: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  code: { fontSize: 12, fontWeight: "800", color: COLORS.primary },
  itemTitle: { fontSize: 15, fontWeight: "800", color: COLORS.text, marginTop: 4 },
  itemMeta: { fontSize: 12.5, color: COLORS.textMuted, marginTop: 3 },
});

