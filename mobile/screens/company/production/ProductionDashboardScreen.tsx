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
import { Card, EmptyState, GradientBanner, StatusBadge } from "../../../components/UiComponents";
import type { CompanyMobileDataState } from "../../../hooks/useCompanyMobileData";

export function ProductionDashboardScreen({
  data,
  refreshing,
  onRefresh,
  navigation,
}: {
  data: CompanyMobileDataState;
  refreshing: boolean;
  onRefresh: () => void;
  navigation: any;
}) {
  const { companyEmployee } = useAuth();
  const pendingTasks = data.productionTasks.filter(
    (t) => t.status === "Assigned" || t.status === "In Progress"
  );
  const totalTarget = data.productionTasks.reduce((s, t) => s + t.target_qty, 0) || 20000;
  const totalProduced = data.productionRecords.reduce((s, r) => s + r.actual_qty, 0);
  const progressPct = Math.min(100, Math.round((totalProduced / totalTarget) * 100));

  const quickActions = [
    {
      title: "Production Task",
      icon: "settings-outline" as const,
      tint: COLORS.primary,
      bg: COLORS.primarySoft,
      onPress: () => navigation.navigate("Tasks"),
    },
    {
      title: "Batch Entry",
      icon: "layers-outline" as const,
      tint: COLORS.info,
      bg: COLORS.infoSoft,
      onPress: () => navigation.navigate("ProductionEntry", { task: pendingTasks[0] ?? null }),
    },
    {
      title: "Production Log",
      icon: "bar-chart-outline" as const,
      tint: COLORS.success,
      bg: COLORS.successSoft,
      onPress: () => navigation.navigate("Batches"),
    },
    {
      title: "Materials Info",
      icon: "cube-outline" as const,
      tint: COLORS.accent,
      bg: COLORS.accentSoft,
      onPress: () => navigation.navigate("Tasks", { showMaterials: true }),
    },
  ];

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.container}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        <View style={styles.topRow}>
          <View>
            <Text style={styles.greeting}>Hello, {companyEmployee?.full_name} 👋</Text>
            <Text style={styles.roleLine}>
              Production Operator • {companyEmployee?.manufacturing_unit}
            </Text>
          </View>
          <TouchableOpacity
            onPress={() => navigation.navigate("Notifications")}
            style={styles.bellBtn}
          >
            <Ionicons name="notifications-outline" size={22} color={COLORS.primaryDark} />
          </TouchableOpacity>
        </View>

        <GradientBanner
          title={`My Tasks (${pendingTasks.length})`}
          subtitle="View and complete your production activities"
          onPress={() => navigation.navigate("Tasks")}
        />

        <View style={styles.grid}>
          {quickActions.map((qa) => (
            <TouchableOpacity
              key={qa.title}
              activeOpacity={0.85}
              onPress={qa.onPress}
              style={styles.actionTile}
            >
              <View style={[styles.actionIcon, { backgroundColor: qa.bg }]}>
                <Ionicons name={qa.icon} size={22} color={qa.tint} />
              </View>
              <Text style={styles.actionTitle}>{qa.title}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Card style={{ marginBottom: 16 }}>
          <View style={styles.rowBetween}>
            <Text style={styles.sectionTitle}>This Week&apos;s Target</Text>
            <Text style={styles.pctText}>{progressPct}%</Text>
          </View>
          <Text style={styles.targetVal}>
            {totalProduced.toLocaleString()} / {totalTarget.toLocaleString()} packs
          </Text>
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${progressPct}%` }]} />
          </View>
        </Card>

        <View style={styles.rowBetween}>
          <Text style={styles.sectionTitle}>Recent Batches</Text>
          <TouchableOpacity onPress={() => navigation.navigate("Batches")}>
            <Text style={styles.viewAll}>View All</Text>
          </TouchableOpacity>
        </View>

        {data.batches.length === 0 ? (
          <EmptyState
            title="No batches recorded yet"
            subtitle="Tap Batch Entry to submit your first production batch."
          />
        ) : (
          <View style={{ gap: 10, marginTop: 10 }}>
            {data.batches.slice(0, 4).map((b) => (
              <Card key={b.id}>
                <View style={styles.rowBetween}>
                  <Text style={styles.batchCode}>{b.batch_no}</Text>
                  <StatusBadge label={b.quality_status} />
                </View>
                <Text style={styles.batchProd}>{b.product_name}</Text>
                <Text style={styles.batchMeta}>
                  Qty: {b.quantity.toLocaleString()} packs • Unit: {b.unit_location}
                </Text>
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
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },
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
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginVertical: 16 },
  actionTile: {
    width: "48%",
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    padding: 16,
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  actionIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  actionTitle: { fontSize: 13.5, fontWeight: "700", color: COLORS.text },
  rowBetween: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  sectionTitle: { fontSize: 15.5, fontWeight: "800", color: COLORS.text },
  pctText: { fontSize: 14, fontWeight: "900", color: COLORS.primary },
  targetVal: { fontSize: 13, color: COLORS.textMuted, marginTop: 4, fontWeight: "600" },
  progressTrack: {
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.primarySoft,
    marginTop: 10,
    overflow: "hidden",
  },
  progressFill: { height: "100%", backgroundColor: COLORS.primary, borderRadius: 4 },
  viewAll: { fontSize: 13, fontWeight: "700", color: COLORS.primary },
  batchCode: { fontSize: 12.5, fontWeight: "800", color: COLORS.primary },
  batchProd: { fontSize: 15, fontWeight: "800", color: COLORS.text, marginTop: 4 },
  batchMeta: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
});

