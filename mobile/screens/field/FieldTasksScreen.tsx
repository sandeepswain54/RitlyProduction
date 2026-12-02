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
import { COLORS, SPACING } from "../../constants/theme";
import { Card, EmptyState, PrimaryButton, StatusBadge } from "../../components/UiComponents";
import type { MobileDataState } from "../../hooks/useMobileData";
import { formatDate } from "../../utils/format";

export function FieldTasksScreen({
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
  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.container}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        <Text style={styles.title}>My Assigned Tasks</Text>
        <Text style={styles.sub}>Select an institution to start a field visit</Text>

        {data.tasks.length === 0 ? (
          <EmptyState
            title="No assigned tasks"
            subtitle="When Government Admin assigns a field visit, it will appear here."
          />
        ) : (
          <View style={{ gap: 12 }}>
            {data.tasks.map((task) => (
              <Card key={task.id}>
                <View style={styles.rowBetween}>
                  <Text style={styles.code}>{task.task_code}</Text>
                  <StatusBadge label={task.status} />
                </View>
                <Text style={styles.instName}>{task.institution_name}</Text>
                <Text style={styles.meta}>
                  {task.institution_type} • Block: {task.block || "—"} • District: {task.district}
                </Text>
                {task.address ? <Text style={styles.meta}>Address: {task.address}</Text> : null}
                {task.contact_person ? (
                  <Text style={styles.meta}>Contact: {task.contact_person}</Text>
                ) : null}
                {task.instructions ? (
                  <Text style={styles.instructions}>{task.instructions}</Text>
                ) : null}
                <Text style={styles.deadline}>
                  Deadline: {formatDate(task.deadline)} • Priority: {task.priority}
                </Text>

                <TouchableOpacity style={{ marginTop: 12 }}>
                  <PrimaryButton
                    title={
                      task.status === "Submitted" || task.status === "Approved"
                        ? "View / Submit Another Visit"
                        : "Start Visit"
                    }
                    onPress={() => navigation.navigate("FieldVisitFlow", { task })}
                  />
                </TouchableOpacity>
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
  title: { fontSize: 22, fontWeight: "900", color: COLORS.text },
  sub: { fontSize: 13, color: COLORS.textMuted, marginTop: 2, marginBottom: 14 },
  rowBetween: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  code: { fontSize: 12, fontWeight: "800", color: COLORS.primary },
  instName: { fontSize: 16, fontWeight: "800", color: COLORS.text, marginTop: 4 },
  meta: { fontSize: 12.5, color: COLORS.textMuted, marginTop: 3 },
  instructions: {
    fontSize: 12.5,
    color: COLORS.primaryDark,
    backgroundColor: COLORS.primarySoft,
    padding: 8,
    borderRadius: 8,
    marginTop: 8,
  },
  deadline: { fontSize: 12, color: COLORS.textLight, marginTop: 8 },
});

