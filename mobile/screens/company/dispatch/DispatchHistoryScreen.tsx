import React from "react";
import { RefreshControl,  ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { COLORS, SPACING } from "../../../constants/theme";
import { Card, EmptyState, StatusBadge } from "../../../components/UiComponents";
import type { CompanyMobileDataState } from "../../../hooks/useCompanyMobileData";
import { formatDate } from "../../../utils/format";

export function DispatchHistoryScreen({
  data,
  refreshing,
  onRefresh,
}: {
  data: CompanyMobileDataState;
  refreshing: boolean;
  onRefresh: () => void;
}) {
  const dispatched = data.dispatchAssignments.filter((d) => d.status === "Dispatched");

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.container}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        <Text style={styles.title}>Dispatch History</Text>
        <Text style={styles.sub}>Completed dispatches & shipment numbers</Text>

        {dispatched.length === 0 ? (
          <EmptyState
            title="No dispatches completed yet"
            subtitle="Confirmed dispatches will appear here."
          />
        ) : (
          <View style={{ gap: 10 }}>
            {dispatched.map((d) => (
              <Card key={d.id}>
                <View style={styles.rowBetween}>
                  <Text style={styles.code}>{d.shipment_no || d.assignment_code}</Text>
                  <StatusBadge label={d.status} />
                </View>
                <Text style={styles.name}>{d.buyer_name} ({d.po_number})</Text>
                <Text style={styles.meta}>
                  Batch: {d.batch_no} • Packed: {d.packed_qty.toLocaleString()} • Vehicle: {d.vehicle_no}
                </Text>
                <Text style={styles.meta}>Dispatched: {formatDate(d.dispatch_date)}</Text>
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
  name: { fontSize: 15, fontWeight: "800", color: COLORS.text, marginTop: 4 },
  meta: { fontSize: 12.5, color: COLORS.textMuted, marginTop: 3 },
});

