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

export function NgoRoleDashboardScreen({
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
  const role = orgEmployee?.role || "Field Worker";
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

  const quickActions =
    role === "Field Worker"
      ? [
          {
            title: "Distribute Products",
            icon: "cube-outline" as const,
            tint: COLORS.primary,
            bg: COLORS.primarySoft,
            onPress: () => navigation.navigate("Operations", { tab: "distribute" }),
          },
          {
            title: "Beneficiary Reg.",
            icon: "people-outline" as const,
            tint: COLORS.info,
            bg: COLORS.infoSoft,
            onPress: () => navigation.navigate("Operations", { tab: "beneficiary" }),
          },
          {
            title: "Stock & Shortage",
            icon: "warning-outline" as const,
            tint: COLORS.accent,
            bg: COLORS.accentSoft,
            onPress: () => navigation.navigate("Operations", { tab: "shortage" }),
          },
          {
            title: "Visit History",
            icon: "time-outline" as const,
            tint: COLORS.success,
            bg: COLORS.successSoft,
            onPress: () => navigation.navigate("Reports"),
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
            title: "IEC Materials",
            icon: "document-text-outline" as const,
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
            title: "Activity Reports",
            icon: "bar-chart-outline" as const,
            tint: COLORS.accent,
            bg: COLORS.accentSoft,
            onPress: () => navigation.navigate("Reports"),
          },
        ]
      : [
          {
            title: "Assigned Surveys",
            icon: "clipboard-outline" as const,
            tint: COLORS.primary,
            bg: COLORS.primarySoft,
            onPress: () => navigation.navigate("Operations", { tab: "surveys" }),
          },
          {
            title: "Collect Feedback",
            icon: "chatbubbles-outline" as const,
            tint: COLORS.info,
            bg: COLORS.infoSoft,
            onPress: () => navigation.navigate("Operations", { tab: "collect" }),
          },
          {
            title: "Offline Queue",
            icon: "cloud-upload-outline" as const,
            tint: COLORS.warning,
            bg: COLORS.warningSoft,
            onPress: handleSync,
          },
          {
            title: "Survey Reports",
            icon: "bar-chart-outline" as const,
            tint: COLORS.success,
            bg: COLORS.successSoft,
            onPress: () => navigation.navigate("Reports"),
          },
        ];

  const totalDistQty = data.ngoDistributions.reduce((s, d) => s + (d.quantity || 0), 0);
  const totalAttendance = data.awarenessSessions.reduce(
    (s, a) => s + (a.attendance_count || 0),
    0
  );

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
              {role} — NGO {orgEmployee?.block ? `• ${orgEmployee.block}` : ""}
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
          <TouchableOpacity
            onPress={handleSync}
            disabled={syncing}
            style={styles.offlineBanner}
          >
            <Ionicons name="cloud-offline-outline" size={18} color="#92400E" />
            <Text style={styles.offlineBannerText}>
              {offlineCount} offline record(s) pending sync.{" "}
              {syncing ? "Syncing..." : "Tap to sync now"}
            </Text>
          </TouchableOpacity>
        )}

        <GradientBanner
          title={
            role === "Health Educator"
              ? `My Activities (${myTasks.length})`
              : `My Tasks (${myTasks.length})`
          }
          subtitle={
            role === "Field Worker"
              ? "View assigned villages, register beneficiaries & record distributions"
              : role === "Health Educator"
              ? "Conduct menstrual health sessions, IEC sharing & attendance"
              : "Collect community assessments & sync offline survey forms"
          }
          rightIcon={
            role === "Field Worker"
              ? "walk"
              : role === "Health Educator"
              ? "megaphone"
              : "clipboard"
          }
          onPress={() => navigation.navigate("Tasks")}
        />

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.statsRow}
          style={{ marginVertical: SPACING.md }}
        >
          {role === "Field Worker" ? (
            <>
              <View style={styles.statWrap}>
                <StatTile
                  label="Beneficiaries"
                  value={data.ngoBeneficiaries.length}
                  icon="people-outline"
                  tint={COLORS.primary}
                />
              </View>
              <View style={styles.statWrap}>
                <StatTile
                  label="Units Distributed"
                  value={totalDistQty}
                  icon="cube-outline"
                  tint={COLORS.success}
                />
              </View>
              <View style={styles.statWrap}>
                <StatTile
                  label="Shortages"
                  value={data.ngoShortageRequests.filter((r) => r.status === "Pending").length}
                  icon="warning-outline"
                  tint={COLORS.warning}
                />
              </View>
            </>
          ) : role === "Health Educator" ? (
            <>
              <View style={styles.statWrap}>
                <StatTile
                  label="Sessions"
                  value={data.awarenessSessions.length}
                  icon="megaphone-outline"
                  tint={COLORS.primary}
                />
              </View>
              <View style={styles.statWrap}>
                <StatTile label="Attendees" value={totalAttendance} icon="people-outline" tint={COLORS.success} />
              </View>
              <View style={styles.statWrap}>
                <StatTile label="Pending Tasks" value={myTasks.length} icon="list-outline" tint={COLORS.info} />
              </View>
            </>
          ) : (
            <>
              <View style={styles.statWrap}>
                <StatTile label="Active Surveys" value={data.surveys.length} icon="clipboard-outline" tint={COLORS.primary} />
              </View>
              <View style={styles.statWrap}>
                <StatTile
                  label="Responses"
                  value={data.surveyResponses.length}
                  icon="chatbubbles-outline"
                  tint={COLORS.success}
                />
              </View>
              <View style={styles.statWrap}>
                <StatTile label="Offline Queue" value={offlineCount} icon="cloud-upload-outline" tint={COLORS.warning} />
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
          <Text style={styles.sectionTitle}>
            {role === "Health Educator" ? "Upcoming Activities" : "Today's Plan"}
          </Text>
          <TouchableOpacity onPress={() => navigation.navigate("Tasks")}>
            <Text style={styles.viewAll}>View All</Text>
          </TouchableOpacity>
        </View>

        {myTasks.length === 0 ? (
          <EmptyState
            icon="checkmark-circle-outline"
            title="All caught up!"
            subtitle="Assigned field tasks, sessions, or surveys from NGO Admin will appear here."
          />
        ) : (
          myTasks.slice(0, 4).map((t) => (
            <Card key={t.id} style={{ marginBottom: 10 }}>
              <View style={styles.taskTop}>
                <Text style={styles.taskTitle}>{t.title}</Text>
                <StatusBadge label={t.status} />
              </View>
              <Text style={styles.taskSub}>
                {t.task_type} • {t.location || orgEmployee?.assigned_location || "Assigned Area"}
              </Text>
              {t.instructions ? (
                <Text style={styles.taskNote} numberOfLines={2}>
                  {t.instructions}
                </Text>
              ) : null}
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
  taskNote: { fontSize: 12, color: COLORS.textLight, marginTop: 4 },
});
