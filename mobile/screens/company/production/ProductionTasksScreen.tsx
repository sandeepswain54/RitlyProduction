import React, { useState } from "react";
import { RefreshControl,  ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { COLORS, RADIUS, SPACING } from "../../../constants/theme";
import { Card, EmptyState, PrimaryButton, StatusBadge } from "../../../components/UiComponents";
import type { CompanyMobileDataState } from "../../../hooks/useCompanyMobileData";
import { formatDate } from "../../../utils/format";

export function ProductionTasksScreen({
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
  const [tab, setTab] = useState<"tasks" | "materials">("tasks");

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.container}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        <Text style={styles.title}>Production Tasks & Materials</Text>
        <View style={styles.tabRow}>
          <TouchableOpacity
            onPress={() => setTab("tasks")}
            style={[styles.tabBtn, tab === "tasks" && styles.tabBtnActive]}
          >
            <Text style={[styles.tabText, tab === "tasks" && styles.tabTextActive]}>
              Assigned Tasks ({data.productionTasks.length})
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setTab("materials")}
            style={[styles.tabBtn, tab === "materials" && styles.tabBtnActive]}
          >
            <Text style={[styles.tabText, tab === "materials" && styles.tabTextActive]}>
              Product Catalogue ({data.products.length})
            </Text>
          </TouchableOpacity>
        </View>

        {tab === "tasks" ? (
          data.productionTasks.length === 0 ? (
            <EmptyState
              title="No production tasks assigned"
              subtitle="Tasks assigned by your Company Admin will appear here."
            />
          ) : (
            <View style={{ gap: 12 }}>
              {data.productionTasks.map((t) => (
                <Card key={t.id}>
                  <View style={styles.rowBetween}>
                    <Text style={styles.code}>{t.task_code}</Text>
                    <StatusBadge label={t.status} />
                  </View>
                  <Text style={styles.name}>{t.product_name}</Text>
                  <Text style={styles.meta}>
                    Unit: {t.manufacturing_unit} • Shift: {t.shift}
                  </Text>
                  <Text style={styles.meta}>
                    Target: {t.target_qty} • Produced: {t.produced_qty} • Due: {formatDate(t.target_date)}
                  </Text>
                  <PrimaryButton
                    title="Record Production"
                    onPress={() => navigation.navigate("ProductionEntry", { task: t })}
                    style={{ marginTop: 12 }}
                  />
                </Card>
              ))}
            </View>
          )
        ) : (
          <View style={{ gap: 10 }}>
            {data.products.map((p) => (
              <Card key={p.id}>
                <View style={styles.rowBetween}>
                  <Text style={styles.name}>{p.name}</Text>
                  <StatusBadge label={p.status || "Active"} />
                </View>
                <Text style={styles.meta}>
                  SKU: {p.sku || "—"} • Category: {p.category} • Pack Size: {p.pack_size || 6}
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
  title: { fontSize: 21, fontWeight: "900", color: COLORS.text, marginBottom: 12 },
  tabRow: {
    flexDirection: "row",
    backgroundColor: COLORS.cardMuted,
    borderRadius: RADIUS.md,
    padding: 4,
    marginBottom: 14,
  },
  tabBtn: { flex: 1, paddingVertical: 8, alignItems: "center", borderRadius: RADIUS.sm },
  tabBtnActive: { backgroundColor: COLORS.white },
  tabText: { fontSize: 12.5, fontWeight: "700", color: COLORS.textMuted },
  tabTextActive: { color: COLORS.primaryDark },
  rowBetween: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  code: { fontSize: 12, fontWeight: "800", color: COLORS.primary },
  name: { fontSize: 15.5, fontWeight: "800", color: COLORS.text, marginTop: 4 },
  meta: { fontSize: 12.5, color: COLORS.textMuted, marginTop: 3 },
});

