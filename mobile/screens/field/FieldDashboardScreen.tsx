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
import { COLORS, RADIUS, SPACING } from "../../constants/theme";
import { useAuth } from "../../contexts/AuthContext";
import {
  Card,
  EmptyState,
  GradientBanner,
  StatusBadge,
} from "../../components/UiComponents";
import type { MobileDataState } from "../../hooks/useMobileData";
import { formatDate } from "../../utils/format";

export function FieldDashboardScreen({
  data,
  refreshing,
  onRefresh,
  navigation,
}: {
  data: MobileDataState;
  refreshing: boolean;
  onRefresh: () => void;
  navigation: any;
}) {
  const { employee } = useAuth();
  const activeTasks = data.tasks.filter(
    (t) => !["Approved", "Submitted"].includes(t.status)
  );

  const quickActions = [
    {
      title: "Institution Visits",
      icon: "business-outline" as const,
      tint: COLORS.primary,
      bg: COLORS.primarySoft,
      onPress: () => navigation.navigate("Tasks"),
    },
    {
      title: "Stock Survey",
      icon: "clipboard-outline" as const,
      tint: COLORS.info,
      bg: COLORS.infoSoft,
      onPress: () => navigation.navigate("FieldVisitFlow", { task: activeTasks[0] ?? null }),
    },
    {
      title: "Shortage Report",
      icon: "warning-outline" as const,
      tint: COLORS.danger,
      bg: COLORS.dangerSoft,
      onPress: () =>
        navigation.navigate("FieldVisitFlow", {
          task: activeTasks[0] ?? null,
          forceShortage: true,
        }),
    },
    {
      title: "Visit History",
      icon: "time-outline" as const,
      tint: COLORS.accent,
      bg: COLORS.accentSoft,
      onPress: () => navigation.navigate("History"),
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
            <Text style={styles.greeting}>Hello, {employee?.full_name} 👋</Text>
            <Text style={styles.roleLine}>
              Field Officer • {employee?.district}
              {employee?.block ? ` (${employee.block})` : ""}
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
          title={`My Tasks (${activeTasks.length})`}
          subtitle="View and complete your assigned field visits"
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

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Today&apos;s Plan</Text>
          <TouchableOpacity onPress={() => navigation.navigate("Tasks")}>
            <Text style={styles.viewAll}>View All</Text>
          </TouchableOpacity>
        </View>

        {activeTasks.length === 0 ? (
          <EmptyState
            icon="checkmark-done-circle-outline"
            title="No pending field tasks"
            subtitle="Tasks assigned by your Government Admin will appear here."
          />
        ) : (
          <View style={{ gap: 10 }}>
            {activeTasks.slice(0, 4).map((t) => (
              <TouchableOpacity
                key={t.id}
                activeOpacity={0.88}
                onPress={() => navigation.navigate("FieldVisitFlow", { task: t })}
              >
                <Card>
                  <View style={styles.rowBetween}>
                    <Text style={styles.taskInst}>{t.institution_name}</Text>
                    <StatusBadge label={t.status} />
                  </View>
                  <Text style={styles.taskMeta}>
                    {t.task_type} • {t.block || t.district}
                  </Text>
                  <Text style={styles.taskDeadline}>
                    Deadline: {formatDate(t.deadline)} • Priority: {t.priority}
                  </Text>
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
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginVertical: 16,
  },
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
  actionTitle: { fontSize: 13.5, fontWeight: "700", color: COLORS.text, textAlign: "center" },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  sectionTitle: { fontSize: 16, fontWeight: "800", color: COLORS.text },
  viewAll: { fontSize: 13, fontWeight: "700", color: COLORS.primary },
  rowBetween: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 8 },
  taskInst: { fontSize: 14.5, fontWeight: "800", color: COLORS.text, flex: 1 },
  taskMeta: { fontSize: 12.5, color: COLORS.textMuted, marginTop: 4 },
  taskDeadline: { fontSize: 11.5, color: COLORS.textLight, marginTop: 4 },
});

