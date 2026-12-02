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
import { COLORS, SPACING } from "../../constants/theme";
import { useAuth } from "../../contexts/AuthContext";
import {
  Card,
  EmptyState,
  GradientBanner,
  StatTile,
  StatusBadge,
} from "../../components/UiComponents";
import type { MobileDataState } from "../../hooks/useMobileData";
import { formatDate } from "../../utils/format";

export function InspectionDashboardScreen({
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
  const pending = data.tasks.filter((t) => !["Approved", "Submitted"].includes(t.status));
  const discrepancies = data.inspections.filter((i) => i.discrepancy !== 0);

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
              Inspection Officer • {employee?.district}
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
          title={`Assigned Inspections (${pending.length})`}
          subtitle="Verify physical stock, expiry, and institutional registers"
          onPress={() => navigation.navigate("Inspections")}
        />

        <View style={styles.grid}>
          <StatTile
            label="Pending"
            value={pending.length}
            icon="clipboard-outline"
            onPress={() => navigation.navigate("Inspections")}
          />
          <StatTile
            label="Completed"
            value={data.inspections.length}
            icon="checkmark-done-outline"
            tint={COLORS.success}
            bg={COLORS.successSoft}
            onPress={() => navigation.navigate("History")}
          />
          <StatTile
            label="Discrepancies"
            value={discrepancies.length}
            icon="alert-circle-outline"
            tint={COLORS.danger}
            bg={COLORS.dangerSoft}
            onPress={() => navigation.navigate("History")}
          />
          <StatTile
            label="Start New"
            value="Inspect"
            icon="add-circle-outline"
            tint={COLORS.accent}
            bg={COLORS.accentSoft}
            onPress={() =>
              navigation.navigate("InspectionFlow", { task: pending[0] ?? null })
            }
          />
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Scheduled Inspections</Text>
          <TouchableOpacity onPress={() => navigation.navigate("Inspections")}>
            <Text style={styles.viewAll}>View All</Text>
          </TouchableOpacity>
        </View>

        {pending.length === 0 ? (
          <EmptyState
            title="No pending inspections"
            subtitle="Assigned inspection tasks will appear here."
          />
        ) : (
          <View style={{ gap: 10 }}>
            {pending.slice(0, 4).map((t) => (
              <TouchableOpacity
                key={t.id}
                onPress={() => navigation.navigate("InspectionFlow", { task: t })}
              >
                <Card>
                  <View style={styles.rowBetween}>
                    <Text style={styles.instName}>{t.institution_name}</Text>
                    <StatusBadge label={t.status} />
                  </View>
                  <Text style={styles.meta}>
                    {t.task_type} • {t.block || t.district}
                  </Text>
                  <Text style={styles.deadline}>Deadline: {formatDate(t.deadline)}</Text>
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
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginVertical: 16 },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  sectionTitle: { fontSize: 16, fontWeight: "800", color: COLORS.text },
  viewAll: { fontSize: 13, fontWeight: "700", color: COLORS.primary },
  rowBetween: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 8 },
  instName: { fontSize: 14.5, fontWeight: "800", color: COLORS.text, flex: 1 },
  meta: { fontSize: 12.5, color: COLORS.textMuted, marginTop: 4 },
  deadline: { fontSize: 11.5, color: COLORS.textLight, marginTop: 4 },
});

