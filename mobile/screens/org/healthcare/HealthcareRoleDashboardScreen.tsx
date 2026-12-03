import React, { useEffect, useState } from "react";
import {
  Alert,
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
import {
  Card,
  EmptyState,
  GradientBanner,
  StatTile,
  StatusBadge,
} from "../../../components/UiComponents";
import type { OrgMobileDataState } from "../../../hooks/useOrgMobileData";
import { getOfflineQueue, syncOfflineQueue } from "../../../services/offlineQueue";

export function HealthcareRoleDashboardScreen({
  data,
  refreshing,
  onRefresh,
  reload,
  navigation,
}: {
  data: OrgMobileDataState;
  refreshing: boolean;
  onRefresh: () => void;
  reload: () => Promise<void>;
  navigation: any;
}) {
  const { orgEmployee } = useAuth();
  const role = orgEmployee?.role || "Healthcare Worker";
  const [offlineCount, setOfflineCount] = useState(0);
  const [syncing, setSyncing] = useState(false);

  const myTasks = data.tasks.filter(
    (t) =>
      (!t.assigned_to_employee_id || t.assigned_to_employee_id === orgEmployee?.id) &&
      t.status !== "Completed" &&
      t.status !== "Cancelled"
  );
  const unreadNotifs = data.notifications.filter((n) => !n.is_read).length;

  useEffect(() => {
    if (!orgEmployee) return;
    getOfflineQueue(orgEmployee.org_id).then((q) => setOfflineCount(q.length));
  }, [orgEmployee, data]);

  const handleSync = async () => {
    if (!orgEmployee) return;
    setSyncing(true);
    try {
      const res = await syncOfflineQueue(orgEmployee.org_id);
      setOfflineCount(res.remaining);
      await reload();
      Alert.alert(
        "Offline Sync Complete",
        `Synced ${res.synced} record(s).${res.failed ? ` ${res.failed} failed: ${res.lastError}` : ""}`
      );
    } finally {
      setSyncing(false);
    }
  };

  const totalStock = data.hcInventory.reduce((s, i) => s + (i.available_qty || 0), 0);
  const lowStockCount = data.hcInventory.filter((i) => (i.available_qty || 0) <= 25).length;
  const expiringSoonQty = data.hcInventory
    .filter((i) => {
      if (!i.expiry_date) return false;
      const diffDays = (new Date(i.expiry_date).getTime() - Date.now()) / (1000 * 60 * 60 * 24);
      return diffDays <= 45;
    })
    .reduce((s, i) => s + (i.available_qty || 0), 0);

  const quickActions =
    role === "Healthcare Worker"
      ? [
          {
            title: "Provide Products",
            icon: "medkit-outline" as const,
            tint: COLORS.primary,
            bg: COLORS.primarySoft,
            onPress: () => navigation.navigate("Operations", { tab: "provide" }),
          },
          {
            title: "Patient Support",
            icon: "person-outline" as const,
            tint: COLORS.info,
            bg: COLORS.infoSoft,
            onPress: () => navigation.navigate("Operations", { tab: "provide" }),
          },
          {
            title: "Counselling",
            icon: "chatbubbles-outline" as const,
            tint: COLORS.success,
            bg: COLORS.successSoft,
            onPress: () => navigation.navigate("Operations", { tab: "history" }),
          },
          {
            title: "Follow-up",
            icon: "calendar-outline" as const,
            tint: COLORS.accent,
            bg: COLORS.accentSoft,
            onPress: () => navigation.navigate("Operations", { tab: "history" }),
          },
        ]
      : role === "Pharmacist / Storekeeper"
      ? [
          {
            title: "Receive Supply (GRN)",
            icon: "download-outline" as const,
            tint: COLORS.primary,
            bg: COLORS.primarySoft,
            onPress: () => navigation.navigate("Operations", { tab: "receive" }),
          },
          {
            title: "Issue Products",
            icon: "send-outline" as const,
            tint: COLORS.info,
            bg: COLORS.infoSoft,
            onPress: () => navigation.navigate("Operations", { tab: "issue" }),
          },
          {
            title: "Stock & Expiry",
            icon: "layers-outline" as const,
            tint: COLORS.warning,
            bg: COLORS.warningSoft,
            onPress: () => navigation.navigate("Operations", { tab: "inventory" }),
          },
          {
            title: "Stock Request",
            icon: "warning-outline" as const,
            tint: COLORS.danger,
            bg: COLORS.dangerSoft,
            onPress: () => navigation.navigate("Operations", { tab: "adjust" }),
          },
        ]
      : role === "Health Educator"
      ? [
          {
            title: "Awareness Session",
            icon: "megaphone-outline" as const,
            tint: COLORS.primary,
            bg: COLORS.primarySoft,
            onPress: () => navigation.navigate("Operations", { tab: "session" }),
          },
          {
            title: "Education Materials",
            icon: "book-outline" as const,
            tint: COLORS.info,
            bg: COLORS.infoSoft,
            onPress: () => navigation.navigate("Operations", { tab: "iec" }),
          },
          {
            title: "Attendance",
            icon: "checkmark-done-outline" as const,
            tint: COLORS.success,
            bg: COLORS.successSoft,
            onPress: () => navigation.navigate("Operations", { tab: "session" }),
          },
          {
            title: "Program Reports",
            icon: "bar-chart-outline" as const,
            tint: COLORS.accent,
            bg: COLORS.accentSoft,
            onPress: () => navigation.navigate("Reports"),
          },
        ]
      : [
          {
            title: "Stock Inspection",
            icon: "cube-outline" as const,
            tint: COLORS.primary,
            bg: COLORS.primarySoft,
            onPress: () => navigation.navigate("Operations", { tab: "inspect" }),
          },
          {
            title: "Storage Check",
            icon: "shield-checkmark-outline" as const,
            tint: COLORS.info,
            bg: COLORS.infoSoft,
            onPress: () => navigation.navigate("Operations", { tab: "inspect" }),
          },
          {
            title: "Facilities",
            icon: "business-outline" as const,
            tint: COLORS.success,
            bg: COLORS.successSoft,
            onPress: () => navigation.navigate("Operations", { tab: "facilities" }),
          },
          {
            title: "Inspection Reports",
            icon: "document-text-outline" as const,
            tint: COLORS.accent,
            bg: COLORS.accentSoft,
            onPress: () => navigation.navigate("Operations", { tab: "history" }),
          },
        ];

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <ScrollView
        contentContainerStyle={styles.container}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        <View style={styles.topRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.hello}>Hello, {orgEmployee?.full_name.split(" ")[0]}</Text>
            <Text style={styles.roleTag}>
              {role} {orgEmployee?.assigned_location ? `• ${orgEmployee.assigned_location}` : ""}
            </Text>
          </View>
          <TouchableOpacity
            onPress={() => navigation.navigate("Notifications")}
            style={styles.bellBtn}
          >
            <Ionicons name="notifications-outline" size={22} color={COLORS.primary} />
            {unreadNotifs > 0 && (
              <View style={styles.badgeDot}>
                <Text style={styles.badgeText}>{unreadNotifs}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        {offlineCount > 0 && (
          <TouchableOpacity onPress={handleSync} disabled={syncing} style={styles.offlineBanner}>
            <Ionicons name="cloud-offline-outline" size={18} color="#92400E" />
            <Text style={styles.offlineBannerText}>
              {offlineCount} offline record(s) pending sync. {syncing ? "Syncing..." : "Tap to sync"}
            </Text>
          </TouchableOpacity>
        )}

        <GradientBanner
          title={
            role === "Pharmacist / Storekeeper"
              ? "Inventory Overview"
              : `My Tasks (${myTasks.length})`
          }
          subtitle={
            role === "Healthcare Worker"
              ? "Provide menstrual health products, counselling & patient follow-up"
              : role === "Pharmacist / Storekeeper"
              ? "Receive GRNs, monitor batch expiry & issue facility stock"
              : role === "Health Educator"
              ? "Conduct patient & community menstrual health education"
              : "Verify facility stock, storage conditions & compliance"
          }
          rightIcon={
            role === "Pharmacist / Storekeeper"
              ? "cube"
              : role === "Facility Inspector"
              ? "shield-checkmark"
              : "medkit"
          }
          onPress={() =>
            navigation.navigate(
              role === "Pharmacist / Storekeeper" ? "Operations" : "Tasks"
            )
          }
        />

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.statsRow}
          style={{ marginVertical: SPACING.md }}
        >
          {role === "Pharmacist / Storekeeper" ? (
            <>
              <View style={styles.statWrap}>
                <StatTile label="Total Stock" value={totalStock} icon="cube-outline" tint={COLORS.primary} />
              </View>
              <View style={styles.statWrap}>
                <StatTile label="Low Stock" value={lowStockCount} icon="warning-outline" tint={COLORS.danger} />
              </View>
              <View style={styles.statWrap}>
                <StatTile label="Expiring Soon" value={expiringSoonQty} icon="time-outline" tint={COLORS.warning} />
              </View>
            </>
          ) : role === "Healthcare Worker" ? (
            <>
              <View style={styles.statWrap}>
                <StatTile label="Issued" value={data.hcIssues.length} icon="medkit-outline" tint={COLORS.primary} />
              </View>
              <View style={styles.statWrap}>
                <StatTile label="Available Stock" value={totalStock} icon="cube-outline" tint={COLORS.success} />
              </View>
              <View style={styles.statWrap}>
                <StatTile label="Pending Tasks" value={myTasks.length} icon="list-outline" tint={COLORS.info} />
              </View>
            </>
          ) : role === "Health Educator" ? (
            <>
              <View style={styles.statWrap}>
                <StatTile label="Sessions" value={data.awarenessSessions.length} icon="megaphone-outline" tint={COLORS.primary} />
              </View>
              <View style={styles.statWrap}>
                <StatTile
                  label="Attendees"
                  value={data.awarenessSessions.reduce((s, a) => s + (a.attendance_count || 0), 0)}
                  icon="people-outline"
                  tint={COLORS.success}
                />
              </View>
              <View style={styles.statWrap}>
                <StatTile label="Tasks" value={myTasks.length} icon="list-outline" tint={COLORS.info} />
              </View>
            </>
          ) : (
            <>
              <View style={styles.statWrap}>
                <StatTile label="Facilities" value={data.facilities.length} icon="business-outline" tint={COLORS.primary} />
              </View>
              <View style={styles.statWrap}>
                <StatTile label="Inspections" value={data.hcInspections.length} icon="shield-checkmark-outline" tint={COLORS.success} />
              </View>
              <View style={styles.statWrap}>
                <StatTile
                  label="Issues Found"
                  value={data.hcInspections.filter((i) => i.compliance_status !== "Compliant").length}
                  icon="alert-circle-outline"
                  tint={COLORS.warning}
                />
              </View>
            </>
          )}
        </ScrollView>

        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.quickGrid}>
          {quickActions.map((qa) => (
            <TouchableOpacity
              key={qa.title}
              style={styles.quickTile}
              onPress={qa.onPress}
              activeOpacity={0.86}
            >
              <View style={[styles.quickIcon, { backgroundColor: qa.bg }]}>
                <Ionicons name={qa.icon} size={22} color={qa.tint} />
              </View>
              <Text style={styles.quickLabel}>{qa.title}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.sectionRow}>
          <Text style={styles.sectionTitle}>Assigned Tasks</Text>
          <TouchableOpacity onPress={() => navigation.navigate("Tasks")}>
            <Text style={styles.viewAll}>View All</Text>
          </TouchableOpacity>
        </View>

        {myTasks.length === 0 ? (
          <EmptyState
            icon="checkmark-circle-outline"
            title="No pending tasks"
            subtitle="Tasks assigned by your Healthcare Administrator appear here in real time."
          />
        ) : (
          myTasks.slice(0, 4).map((t) => (
            <Card key={t.id} style={{ marginBottom: 10 }}>
              <View style={styles.taskTop}>
                <Text style={styles.taskTitle}>{t.title}</Text>
                <StatusBadge label={t.status} />
              </View>
              <Text style={styles.taskSub}>
                {t.task_type} • {t.location || orgEmployee?.assigned_location || "Facility"}
              </Text>
            </Card>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  container: { padding: SPACING.md, paddingBottom: 30 },
  topRow: { flexDirection: "row", alignItems: "center", marginBottom: SPACING.md },
  hello: { fontSize: 22, fontWeight: "800", color: COLORS.text },
  roleTag: { fontSize: 13, fontWeight: "600", color: COLORS.primary, marginTop: 2 },
  bellBtn: {
    width: 42,
    height: 42,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: "center",
    justifyContent: "center",
  },
  badgeDot: {
    position: "absolute",
    top: 4,
    right: 4,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: COLORS.danger,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 3,
  },
  badgeText: { fontSize: 9, fontWeight: "800", color: "#fff" },
  offlineBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#FEF3C7",
    borderColor: "#FCD34D",
    borderWidth: 1,
    borderRadius: RADIUS.md,
    padding: 10,
    marginBottom: 12,
  },
  offlineBannerText: { fontSize: 12.5, fontWeight: "700", color: "#92400E", flex: 1 },
  statsRow: { flexDirection: "row", gap: 10, paddingRight: 8 },
  statWrap: { width: 144 },
  sectionTitle: { fontSize: 16, fontWeight: "800", color: COLORS.text, marginBottom: 10 },
  sectionRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 8,
  },
  viewAll: { fontSize: 13, fontWeight: "700", color: COLORS.primary },
  quickGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: 10,
    marginBottom: SPACING.md,
  },
  quickTile: {
    width: "48.2%",
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.md,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: "center",
  },
  quickIcon: {
    width: 46,
    height: 46,
    borderRadius: RADIUS.md,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  quickLabel: { fontSize: 13, fontWeight: "700", color: COLORS.text, textAlign: "center" },
  taskTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  taskTitle: { fontSize: 14, fontWeight: "700", color: COLORS.text, flex: 1, marginRight: 8 },
  taskSub: { fontSize: 12, color: COLORS.textMuted, marginTop: 4 },
});
