import React, { useState } from "react";
import { RefreshControl,  ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { COLORS, RADIUS, SPACING } from "../../../constants/theme";
import { Card, EmptyState, PrimaryButton, StatusBadge } from "../../../components/UiComponents";
import type { CompanyMobileDataState } from "../../../hooks/useCompanyMobileData";
import { formatDate } from "../../../utils/format";

export function QcBatchesScreen({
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
  const [filter, setFilter] = useState<"all" | "pending" | "approved" | "rejected">("all");

  const list = data.batches.filter((b) => {
    if (filter === "pending") return b.quality_status === "Under Testing";
    if (filter === "approved") return b.quality_status === "Approved";
    if (filter === "rejected") return b.quality_status === "Rejected";
    return true;
  });

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.container}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        <Text style={styles.title}>Batch Quality Queue</Text>
        <View style={styles.filterRow}>
          {[
            { id: "all", label: `All (${data.batches.length})` },
            { id: "pending", label: `Pending (${data.batches.filter((b) => b.quality_status === "Under Testing").length})` },
            { id: "approved", label: "Approved" },
            { id: "rejected", label: "Rejected" },
          ].map((f) => (
            <TouchableOpacity
              key={f.id}
              onPress={() => setFilter(f.id as any)}
              style={[styles.chip, filter === f.id && styles.chipActive]}
            >
              <Text style={[styles.chipText, filter === f.id && styles.chipTextActive]}>{f.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {list.length === 0 ? (
          <EmptyState title="No batches in this filter" subtitle="Pull down to refresh." />
        ) : (
          <View style={{ gap: 12 }}>
            {list.map((b) => (
              <Card key={b.id}>
                <View style={styles.rowBetween}>
                  <Text style={styles.code}>{b.batch_no}</Text>
                  <StatusBadge label={b.quality_status === "Under Testing" ? "Pending" : b.quality_status} />
                </View>
                <Text style={styles.name}>{b.product_name}</Text>
                <Text style={styles.meta}>
                  Qty: {b.quantity.toLocaleString()} • Exp: {formatDate(b.expiry_date)}
                </Text>
                <PrimaryButton
                  title={b.quality_status === "Under Testing" ? "Inspect Batch" : "Re-Inspect Batch"}
                  onPress={() => navigation.navigate("QcInspectionFlow", { batch: b })}
                  style={{ marginTop: 10 }}
                />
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
  filterRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 14 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  chipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  chipText: { fontSize: 12, fontWeight: "700", color: COLORS.textMuted },
  chipTextActive: { color: COLORS.white },
  rowBetween: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  code: { fontSize: 12.5, fontWeight: "800", color: COLORS.primary },
  name: { fontSize: 15.5, fontWeight: "800", color: COLORS.text, marginTop: 4 },
  meta: { fontSize: 12.5, color: COLORS.textMuted, marginTop: 3 },
});

