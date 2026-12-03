import React, { useState } from "react";
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { COLORS, RADIUS, SPACING } from "../../../constants/theme";
import { useAuth } from "../../../contexts/AuthContext";
import { Card, EmptyState, StatTile, StatusBadge } from "../../../components/UiComponents";
import { TaskProofModal } from "../../../components/TaskProofModal";
import { supabase } from "../../../services/supabase";
import type { OrgMobileDataState } from "../../../hooks/useOrgMobileData";

export function NgoTasksScreen({
  data,
  reload,
}: {
  data: OrgMobileDataState;
  reload: () => Promise<void>;
}) {
  const { orgEmployee } = useAuth();
  const [proofTask, setProofTask] = useState<any | null>(null);
  const myTasks = data.tasks.filter(
    (t) => !t.assigned_to_employee_id || t.assigned_to_employee_id === orgEmployee?.id
  );

  const updateStatus = async (taskId: string, status: "In Progress") => {
    const { error } = await supabase
      .from("org_operational_tasks")
      .update({ status })
      .eq("id", taskId);
    if (error) {
      Alert.alert("Error", error.message);
      return;
    }
    await reload();
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.heading}>My Assigned Tasks ({myTasks.length})</Text>
        {myTasks.length === 0 ? (
          <EmptyState
            icon="list-outline"
            title="No tasks assigned"
            subtitle="Tasks assigned by your NGO Administrator will appear here."
          />
        ) : (
          myTasks.map((t) => (
            <Card key={t.id} style={{ marginBottom: 10 }}>
              <View style={styles.rowBetween}>
                <Text style={styles.title}>{t.title}</Text>
                <StatusBadge label={t.status} />
              </View>
              <Text style={styles.sub}>
                {t.task_code} • {t.task_type} • {t.location || "Field Area"}
              </Text>
              {t.instructions ? <Text style={styles.note}>{t.instructions}</Text> : null}
              {t.status !== "Completed" && (
                <View style={styles.btnRow}>
                  {t.status === "Assigned" && (
                    <TouchableOpacity
                      onPress={() => updateStatus(t.id, "In Progress")}
                      style={styles.secondaryBtn}
                    >
                      <Text style={styles.secondaryBtnText}>Start Task</Text>
                    </TouchableOpacity>
                  )}
                  <TouchableOpacity
                    onPress={() => setProofTask(t)}
                    style={styles.primaryBtn}
                  >
                    <Text style={styles.primaryBtnText}>Upload Proof & Complete</Text>
                  </TouchableOpacity>
                </View>
              )}
            </Card>
          ))
        )}
      </ScrollView>
      {orgEmployee && (
        <TaskProofModal
          task={proofTask}
          employeeId={orgEmployee.id}
          employeeName={orgEmployee.full_name}
          orgId={orgEmployee.org_id}
          orgType={orgEmployee.org_type}
          onClose={() => setProofTask(null)}
          onSubmitted={reload}
        />
      )}
    </SafeAreaView>
  );
}

export function NgoReportsScreen({ data }: { data: OrgMobileDataState }) {
  const { orgEmployee } = useAuth();
  const role = orgEmployee?.role || "Field Worker";

  const totalDist = data.ngoDistributions.reduce((s, d) => s + (d.quantity || 0), 0);
  const totalAttendance = data.awarenessSessions.reduce(
    (s, a) => s + (a.attendance_count || 0),
    0
  );

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.heading}>{role} — Reports & History</Text>

        {role === "Field Worker" && (
          <>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.statsRow}
          style={{ marginBottom: 14 }}
        >
          <View style={styles.statWrap}>
            <StatTile label="Distributions" value={data.ngoDistributions.length} icon="cube-outline" tint={COLORS.primary} />
          </View>
          <View style={styles.statWrap}>
            <StatTile label="Total Units" value={totalDist} icon="layers-outline" tint={COLORS.success} />
          </View>
          <View style={styles.statWrap}>
            <StatTile label="Beneficiaries" value={data.ngoBeneficiaries.length} icon="people-outline" tint={COLORS.info} />
          </View>
        </ScrollView>
            {data.ngoDistributions.map((d) => (
              <Card key={d.id} style={{ marginBottom: 8 }}>
                <View style={styles.rowBetween}>
                  <Text style={styles.title}>{d.product_name}</Text>
                  <StatusBadge label={`${d.quantity} packs`} />
                </View>
                <Text style={styles.sub}>
                  {d.location_label || d.village || "Community"} • {d.beneficiary_category} • {d.distribution_date}
                </Text>
              </Card>
            ))}
          </>
        )}

        {role === "Health Educator" && (
          <>
            <View style={styles.statsRow}>
              <StatTile label="Sessions" value={data.awarenessSessions.length} icon="megaphone-outline" tint={COLORS.primary} />
              <StatTile label="Reached" value={totalAttendance} icon="people-outline" tint={COLORS.success} />
            </View>
            {data.awarenessSessions.map((s) => (
              <Card key={s.id} style={{ marginBottom: 8 }}>
                <View style={styles.rowBetween}>
                  <Text style={styles.title}>{s.topic}</Text>
                  <StatusBadge label={`${s.attendance_count} people`} />
                </View>
                <Text style={styles.sub}>
                  {s.location} • {s.session_date}
                </Text>
              </Card>
            ))}
          </>
        )}

        {role === "Survey Officer" && (
          <>
            <View style={styles.statsRow}>
              <StatTile label="Surveys" value={data.surveys.length} icon="clipboard-outline" tint={COLORS.primary} />
              <StatTile label="Responses" value={data.surveyResponses.length} icon="chatbubbles-outline" tint={COLORS.success} />
            </View>
            {data.surveyResponses.map((r) => (
              <Card key={r.id} style={{ marginBottom: 8 }}>
                <View style={styles.rowBetween}>
                  <Text style={styles.title}>{r.location}</Text>
                  <StatusBadge label={r.product_availability} />
                </View>
                <Text style={styles.sub}>
                  Access: {r.product_accessibility} • Awareness: {r.awareness_level}
                </Text>
              </Card>
            ))}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  container: { padding: SPACING.md, paddingBottom: 30 },
  heading: { fontSize: 18, fontWeight: "800", color: COLORS.text, marginBottom: 12 },
  statsRow: { flexDirection: "row", gap: 10, paddingRight: 8 },
  statWrap: { width: 144 },
  rowBetween: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  title: { fontSize: 14, fontWeight: "700", color: COLORS.text, flex: 1, marginRight: 8 },
  sub: { fontSize: 12, color: COLORS.textMuted, marginTop: 4 },
  note: { fontSize: 12, color: COLORS.textLight, marginTop: 4 },
  btnRow: { flexDirection: "row", gap: 8, marginTop: 10 },
  primaryBtn: {
    flex: 1,
    backgroundColor: COLORS.primary,
    paddingVertical: 8,
    borderRadius: RADIUS.full,
    alignItems: "center",
  },
  primaryBtnText: { color: "#fff", fontSize: 12, fontWeight: "700" },
  secondaryBtn: {
    flex: 1,
    backgroundColor: COLORS.primarySoft,
    paddingVertical: 8,
    borderRadius: RADIUS.full,
    alignItems: "center",
  },
  secondaryBtnText: { color: COLORS.primaryDark, fontSize: 12, fontWeight: "700" },
});
