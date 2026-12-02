import React from "react";
import { RefreshControl,  ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { COLORS, SPACING } from "../../../constants/theme";
import { Card, EmptyState, StatusBadge } from "../../../components/UiComponents";
import type { CompanyMobileDataState } from "../../../hooks/useCompanyMobileData";
import { formatDate } from "../../../utils/format";

export function QcHistoryScreen({
  data,
  refreshing,
  onRefresh,
}: {
  data: CompanyMobileDataState;
  refreshing: boolean;
  onRefresh: () => void;
}) {
  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.container}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        <Text style={styles.title}>QC Inspection History</Text>
        <Text style={styles.sub}>Submitted quality test reports</Text>

        {data.inspections.length === 0 ? (
          <EmptyState
            title="No QC inspections yet"
            subtitle="Completed batch inspections will appear here."
          />
        ) : (
          <View style={{ gap: 10 }}>
            {data.inspections.map((q) => (
              <Card key={q.id}>
                <View style={styles.rowBetween}>
                  <Text style={styles.code}>{q.batch_no}</Text>
                  <StatusBadge label={q.result === "Pass" ? "Approved" : q.result === "Fail" ? "Rejected" : "Reinspection"} />
                </View>
                <Text style={styles.name}>{q.product_name}</Text>
                <Text style={styles.meta}>
                  Officer: {q.quality_officer} • Date: {formatDate(q.inspection_date)}
                </Text>
                {q.test_parameters ? (
                  <Text style={styles.meta}>{q.test_parameters}</Text>
                ) : null}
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
  title: { fontSize: 21, fontWeight: "900", color: COLORS.text },
  sub: { fontSize: 13, color: COLORS.textMuted, marginTop: 2, marginBottom: 14 },
  rowBetween: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  code: { fontSize: 12.5, fontWeight: "800", color: COLORS.primary },
  name: { fontSize: 15.5, fontWeight: "800", color: COLORS.text, marginTop: 4 },
  meta: { fontSize: 12.5, color: COLORS.textMuted, marginTop: 3 },
});

