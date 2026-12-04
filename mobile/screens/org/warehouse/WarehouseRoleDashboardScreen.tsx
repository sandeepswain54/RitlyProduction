import React from "react";
import { RefreshControl,  ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { COLORS, RADIUS, SPACING } from "../../../constants/theme";
import { useAuth } from "../../../contexts/AuthContext";
import { Card, EmptyState, GradientBanner, StatTile, StatusBadge } from "../../../components/UiComponents";
import type { OrgMobileDataState } from "../../../hooks/useOrgMobileData";

export function WarehouseRoleDashboardScreen({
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
  const role = orgEmployee?.role || "Receiving Operator";

  const totalStock = data.warehouseStock.reduce((s, w) => s + (w.total_qty || 0), 0);
  const availStock = data.warehouseStock.reduce((s, w) => s + (w.available_qty || 0), 0);
  const allocStock = data.warehouseStock.reduce((s, w) => s + (w.allocated_qty || 0), 0);
  const pendingPicks = data.pickingTasks.filter((p) => p.status !== "Dispatched" && p.status !== "Cancelled");

  const quickActions =
    role === "Receiving Operator"
      ? [
          { title: "Receive Goods", icon: "download-outline" as const, tint: COLORS.primary, bg: COLORS.primarySoft, onPress: () => navigation.navigate("WarehouseReceiveGoods") },
          { title: "GRN Records", icon: "document-text-outline" as const, tint: COLORS.info, bg: COLORS.infoSoft, onPress: () => navigation.navigate("Stock") },
          { title: "Stock Check", icon: "layers-outline" as const, tint: COLORS.success, bg: COLORS.successSoft, onPress: () => navigation.navigate("Stock") },
          { title: "Picking Tasks", icon: "cube-outline" as const, tint: COLORS.accent, bg: COLORS.accentSoft, onPress: () => navigation.navigate("Tasks") },
        ]
      : role === "Inventory Operator"
      ? [
          { title: "Stock Update", icon: "create-outline" as const, tint: COLORS.primary, bg: COLORS.primarySoft, onPress: () => navigation.navigate("Stock") },
          { title: "Batch Stock", icon: "layers-outline" as const, tint: COLORS.info, bg: COLORS.infoSoft, onPress: () => navigation.navigate("Stock") },
          { title: "Expiry Check", icon: "alert-circle-outline" as const, tint: COLORS.warning, bg: COLORS.warningSoft, onPress: () => navigation.navigate("Stock") },
          { title: "Receive Goods", icon: "download-outline" as const, tint: COLORS.success, bg: COLORS.successSoft, onPress: () => navigation.navigate("WarehouseReceiveGoods") },
        ]
      : [
          { title: "Pick & Pack", icon: "barcode-outline" as const, tint: COLORS.primary, bg: COLORS.primarySoft, onPress: () => navigation.navigate("Tasks") },
          { title: "Create Dispatch", icon: "send-outline" as const, tint: COLORS.info, bg: COLORS.infoSoft, onPress: () => navigation.navigate("Tasks") },
          { title: "Warehouse Stock", icon: "layers-outline" as const, tint: COLORS.success, bg: COLORS.successSoft, onPress: () => navigation.navigate("Stock") },
          { title: "GRN History", icon: "document-text-outline" as const, tint: COLORS.accent, bg: COLORS.accentSoft, onPress: () => navigation.navigate("Stock") },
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
            <Text style={styles.roleLine}>{role} • {orgEmployee?.assigned_location || "Warehouse"}</Text>
          </View>
          <TouchableOpacity onPress={() => navigation.navigate("Notifications")} style={styles.bellBtn}>
            <Ionicons name="notifications-outline" size={22} color={COLORS.primaryDark} />
          </TouchableOpacity>
        </View>

        <GradientBanner
          title={`My Tasks (${pendingPicks.length + data.tasks.filter((t) => t.status !== "Completed").length})`}
          subtitle="Receive, store, pick, pack & dispatch supplies"
          onPress={() => {
            const firstTask = data.tasks.find((t) => t.status !== "Completed");
            if (role === "Receiving Operator") {
              navigation.navigate("WarehouseReceiveGoods", firstTask ? { task: firstTask } : undefined);
            } else {
              navigation.navigate("Tasks");
            }
          }}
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
          <StatTile label="Total Stock" value={totalStock.toLocaleString()} icon="cube-outline" />
          <StatTile label="Available" value={availStock.toLocaleString()} icon="checkmark-circle-outline" tint={COLORS.success} bg={COLORS.successSoft} />
          <StatTile label="Allocated" value={allocStock.toLocaleString()} icon="send-outline" tint={COLORS.info} bg={COLORS.infoSoft} />
          <StatTile label="GRNs Logged" value={data.receipts.length} icon="document-text-outline" tint={COLORS.accent} bg={COLORS.accentSoft} />
        </View>

        {data.tasks.filter((t) => t.status !== "Completed").length > 0 && (
          <View style={{ marginBottom: 14 }}>
            <Text style={styles.sectionTitle}>Assigned Receiving Tasks</Text>
            <View style={{ gap: 8 }}>
              {data.tasks
                .filter((t) => t.status !== "Completed")
                .slice(0, 4)
                .map((t) => (
                  <TouchableOpacity
                    key={t.id}
                    activeOpacity={0.86}
                    onPress={() => navigation.navigate("WarehouseReceiveGoods", { task: t })}
                  >
                    <Card>
                      <View style={styles.rowBetween}>
                        <Text style={styles.code}>{t.reference_no || t.task_code}</Text>
                        <StatusBadge label={t.status} />
                      </View>
                      <Text style={styles.itemTitle}>{t.title}</Text>
                      <Text style={styles.itemMeta}>
                        Qty: {t.target_qty} • Tap to Scan QR & Confirm Receipt
                      </Text>
                    </Card>
                  </TouchableOpacity>
                ))}
            </View>
          </View>
        )}

        <Text style={styles.sectionTitle}>Recent Warehouse Batches</Text>
        {data.warehouseStock.length === 0 ? (
          <EmptyState title="No warehouse stock yet" subtitle="Confirm a Goods Receipt (GRN) to add verified stock." />
        ) : (
          <View style={{ gap: 10 }}>
            {data.warehouseStock.slice(0, 4).map((w) => (
              <Card key={w.id}>
                <View style={styles.rowBetween}>
                  <Text style={styles.code}>{w.batch_no}</Text>
                  <StatusBadge label={w.status || "Available"} />
                </View>
                <Text style={styles.itemTitle}>{w.product_name}</Text>
                <Text style={styles.itemMeta}>Available: {w.available_qty.toLocaleString()} • Zone: {w.aisle_location}</Text>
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

