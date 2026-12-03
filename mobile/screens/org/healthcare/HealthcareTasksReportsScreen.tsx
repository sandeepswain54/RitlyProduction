import React, { useState } from "react";
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { COLORS, RADIUS, SPACING } from "../../../constants/theme";
import { useAuth } from "../../../contexts/AuthContext";
import { Card, EmptyState, StatTile, StatusBadge } from "../../../components/UiComponents";
import { TaskProofModal } from "../../../components/TaskProofModal";
import { supabase } from "../../../services/supabase";
import type { OrgMobileDataState } from "../../../hooks/useOrgMobileData";

export function HealthcareTasksScreen({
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
        <Text style={styles.heading}>My Facility Tasks ({myTasks.length})</Text>
        {myTasks.length === 0 ? (
          <EmptyState
            icon="list-outline"
            title="No assigned tasks"
            subtitle="Tasks assigned by your Healthcare Administrator appear here."
          />
        ) : (
          myTasks.map((t) => (
            <Card key={t.id} style={{ marginBottom: 10 }}>
              <View style={styles.rowBetween}>
                <Text style={styles.title}>{t.title}</Text>
                <StatusBadge label={t.status} />
              </View>
              <Text style={styles.sub}>
                {t.task_code} • {t.task_type} • {t.location || "Facility"}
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

export function HealthcareReportsScreen({ data }: { data: OrgMobileDataState }) {
  const { orgEmployee } = useAuth();
  const role = orgEmployee?.role || "Healthcare Worker";
  const totalAvail = data.hcInventory.reduce((s, i) => s + (i.available_qty || 0), 0);
  const totalIssued = data.hcIssues.reduce((s, i) => s + (i.quantity || 0), 0);

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.heading}>{role} — Reports</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.statsRow}
          style={{ marginBottom: 14 }}
        >
          <View style={styles.statWrap}>
            <StatTile label="Available Stock" value={totalAvail} icon="cube-outline" tint={COLORS.primary} />
          </View>
          <View style={styles.statWrap}>
            <StatTile label="Issued Units" value={totalIssued} icon="medkit-outline" tint={COLORS.success} />
          </View>
          <View style={styles.statWrap}>
            <StatTile label="GRNs" value={data.hcReceipts.length} icon="document-text-outline" tint={COLORS.info} />
          </View>
        </ScrollView>

        {role === "Pharmacist / Storekeeper" &&
          data.hcReceipts.map((r) => (
            <Card key={r.id} style={{ marginBottom: 8 }}>
              <View style={styles.rowBetween}>
                <Text style={styles.title}>{r.grn_no}</Text>
                <StatusBadge label={r.verification_status} />
              </View>
              <Text style={styles.sub}>
                {r.product_name} ({r.batch_no}) • Received: {r.received_qty}
              </Text>
            </Card>
          ))}

        {role === "Healthcare Worker" &&
          data.hcIssues.map((i) => (
            <Card key={i.id} style={{ marginBottom: 8 }}>
              <View style={styles.rowBetween}>
                <Text style={styles.title}>{i.product_name}</Text>
                <StatusBadge label={`${i.quantity} packs`} />
              </View>
              <Text style={styles.sub}>
                {i.issue_code} • {i.patient_category} • {i.facility_name}
              </Text>
            </Card>
          ))}

        {role === "Health Educator" &&
          data.awarenessSessions.map((s) => (
            <Card key={s.id} style={{ marginBottom: 8 }}>
              <View style={styles.rowBetween}>
                <Text style={styles.title}>{s.topic}</Text>
                <StatusBadge label={`${s.attendance_count} attendees`} />
              </View>
              <Text style={styles.sub}>
                {s.location} • {s.session_date}
              </Text>
            </Card>
          ))}

        {role === "Facility Inspector" &&
          data.hcInspections.map((insp) => (
            <Card key={insp.id} style={{ marginBottom: 8 }}>
              <View style={styles.rowBetween}>
                <Text style={styles.title}>{insp.facility_name}</Text>
                <StatusBadge label={insp.compliance_status} />
              </View>
              <Text style={styles.sub}>
                {insp.inspection_code} • {insp.storage_condition}
              </Text>
            </Card>
          ))}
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
