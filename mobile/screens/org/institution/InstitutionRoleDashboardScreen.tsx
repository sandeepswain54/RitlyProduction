import React from "react";
import {
  RefreshControl, 
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { COLORS, RADIUS, SPACING } from "../../../constants/theme";
import { useAuth } from "../../../contexts/AuthContext";
import { Card, EmptyState, GradientBanner, StatTile, StatusBadge } from "../../../components/UiComponents";
import type { OrgMobileDataState } from "../../../hooks/useOrgMobileData";

export function InstitutionRoleDashboardScreen({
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
  const role = orgEmployee?.role || "Institution Coordinator";
  const totalAvail = data.instInventory.reduce((s, i) => s + (i.available_qty || 0), 0);
  const totalDist = data.distributions.reduce((s, d) => s + (d.quantity || 0), 0);
  const pendingTasks = data.tasks.filter((t) => t.status !== "Completed" && t.status !== "Cancelled");
  const unreadNotifs = data.notifications.filter((n) => !n.is_read).length;

  const quickActions =
    role === "Institution Coordinator"
      ? [
          { title: "Receive Supply", icon: "download-outline" as const, tint: COLORS.primary, bg: COLORS.primarySoft, onPress: () => navigation.navigate("InstitutionReceiveSupply") },
          { title: "Stock & Inventory", icon: "cube-outline" as const, tint: COLORS.info, bg: COLORS.infoSoft, onPress: () => navigation.navigate("Stock") },
          { title: "Distribution", icon: "hand-left-outline" as const, tint: COLORS.success, bg: COLORS.successSoft, onPress: () => navigation.navigate("InstitutionDistribution") },
          { title: "Awareness Activity", icon: "megaphone-outline" as const, tint: COLORS.accent, bg: COLORS.accentSoft, onPress: () => navigation.navigate("Stock", { tab: "awareness" }) },
        ]
      : role === "Hostel Warden"
      ? [
          { title: "Hostel Inventory", icon: "bed-outline" as const, tint: COLORS.primary, bg: COLORS.primarySoft, onPress: () => navigation.navigate("Stock") },
          { title: "Receive Supply", icon: "download-outline" as const, tint: COLORS.info, bg: COLORS.infoSoft, onPress: () => navigation.navigate("InstitutionReceiveSupply") },
          { title: "Distribute", icon: "hand-left-outline" as const, tint: COLORS.success, bg: COLORS.successSoft, onPress: () => navigation.navigate("InstitutionDistribution") },
          { title: "Shortage Report", icon: "warning-outline" as const, tint: COLORS.danger, bg: COLORS.dangerSoft, onPress: () => navigation.navigate("Stock", { tab: "shortage" }) },
        ]
      : [
          { title: "Distribution Entry", icon: "hand-left-outline" as const, tint: COLORS.primary, bg: COLORS.primarySoft, onPress: () => navigation.navigate("InstitutionDistribution") },
          { title: "My Tasks", icon: "list-outline" as const, tint: COLORS.info, bg: COLORS.infoSoft, onPress: () => navigation.navigate("Stock") },
          { title: "History", icon: "time-outline" as const, tint: COLORS.success, bg: COLORS.successSoft, onPress: () => navigation.navigate("History") },
          { title: "Shortage Report", icon: "warning-outline" as const, tint: COLORS.danger, bg: COLORS.dangerSoft, onPress: () => navigation.navigate("Stock", { tab: "shortage" }) },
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
            <Text style={styles.roleLine}>{role} • {orgEmployee?.assigned_location || "Institution"}</Text>
          </View>
          <TouchableOpacity onPress={() => navigation.navigate("Notifications")} style={styles.bellBtn}>
            <Ionicons name="notifications-outline" size={22} color={COLORS.primaryDark} />
            {unreadNotifs > 0 && <View style={styles.unreadDot} />}
          </TouchableOpacity>
        </View>

        <GradientBanner
          title={`My Tasks (${pendingTasks.length})`}
          subtitle="Manage institution supply, distribution & awareness"
          onPress={() => navigation.navigate("InstitutionDistribution")}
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
          <StatTile label="Available Stock" value={totalAvail.toLocaleString()} icon="cube-outline" />
          <StatTile label="Distributed" value={totalDist.toLocaleString()} icon="people-outline" tint={COLORS.success} bg={COLORS.successSoft} />
        </View>

        {pendingTasks.length > 0 && (
          <View style={{ marginBottom: 16 }}>
            <Text style={styles.sectionTitle}>Assigned Tasks ({pendingTasks.length})</Text>
            <View style={{ gap: 8 }}>
              {pendingTasks.slice(0, 4).map((t) => (
                <TouchableOpacity key={t.id} onPress={() => navigation.navigate("InstitutionDistribution")}>
                  <Card>
                    <View style={styles.rowBetween}>
                      <Text style={styles.itemTitle}>{t.title}</Text>
                      <StatusBadge label={t.status} />
                    </View>
                    <Text style={styles.itemMeta}>
                      {t.task_code} • {t.location || "Institution"} • Target: {t.target_qty} packs
                    </Text>
                  </Card>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        <Text style={styles.sectionTitle}>Current Stock ({data.instInventory.length})</Text>
        {data.instInventory.length === 0 ? (
          <EmptyState title="No stock received yet" subtitle="Use Receive Supply to record incoming stock." />
        ) : (
          <View style={{ gap: 10 }}>
            {data.instInventory.slice(0, 4).map((inv) => (
              <Card key={inv.id}>
                <View style={styles.rowBetween}>
                  <Text style={styles.itemTitle}>{inv.product_name}</Text>
                  <StatusBadge label={`${inv.available_qty} Packs`} />
                </View>
                <Text style={styles.itemMeta}>Batch: {inv.batch_no || "—"} • Location: {inv.hostel_name}</Text>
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
  topRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 14 },
  greeting: { fontSize: 20, fontWeight: "900", color: COLORS.text },
  roleLine: { fontSize: 13, color: COLORS.textMuted, marginTop: 2, fontWeight: "600" },
  bellBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: COLORS.white,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  unreadDot: {
    position: "absolute",
    top: 8,
    right: 9,
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: COLORS.accent,
  },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginVertical: 14 },
  actionTile: {
    width: "48%",
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    padding: 15,
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  actionIcon: { width: 42, height: 42, borderRadius: 21, alignItems: "center", justifyContent: "center", marginBottom: 8 },
  actionTitle: { fontSize: 13, fontWeight: "700", color: COLORS.text, textAlign: "center" },
  statsRow: { flexDirection: "row", gap: 10, marginBottom: 16 },
  sectionTitle: { fontSize: 15.5, fontWeight: "800", color: COLORS.text, marginBottom: 10 },
  rowBetween: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  itemTitle: { fontSize: 15, fontWeight: "800", color: COLORS.text },
  itemMeta: { fontSize: 12.5, color: COLORS.textMuted, marginTop: 4 },
});

