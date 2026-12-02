import React from "react";
import { RefreshControl,  ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { COLORS, SPACING } from "../../constants/theme";
import { Card, EmptyState, StatusBadge } from "../../components/UiComponents";
import type { MobileDataState } from "../../hooks/useMobileData";
import { formatDateTime } from "../../utils/format";

export function FieldHistoryScreen({
  data,
  refreshing,
  onRefresh,
}: {
  data: MobileDataState;
  refreshing: boolean;
  onRefresh: () => void;
}) {
  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.container}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        <Text style={styles.title}>Visit History</Text>
        <Text style={styles.sub}>Submitted field reports and review status</Text>

        {data.fieldReports.length === 0 ? (
          <EmptyState
            title="No visits submitted yet"
            subtitle="Completed field visits will appear here."
          />
        ) : (
          <View style={{ gap: 12 }}>
            {data.fieldReports.map((r) => (
              <Card key={r.id}>
                <View style={styles.rowBetween}>
                  <Text style={styles.code}>{r.report_code}</Text>
                  <StatusBadge label={r.review_status} />
                </View>
                <Text style={styles.inst}>{r.institution_name}</Text>
                <Text style={styles.meta}>
                  {r.product_category} • Available: {r.available_qty} • Distributed:{" "}
                  {r.distributed_qty}
                </Text>
                <Text style={styles.meta}>{formatDateTime(r.visit_at)}</Text>
                {r.has_shortage && (
                  <Text style={styles.shortage}>
                    Shortage: {r.shortage_details || "Reported"}
                  </Text>
                )}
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
  inst: { fontSize: 15, fontWeight: "800", color: COLORS.text, marginTop: 4 },
  meta: { fontSize: 12.5, color: COLORS.textMuted, marginTop: 3 },
  shortage: { fontSize: 12, color: COLORS.danger, fontWeight: "700", marginTop: 6 },
});

