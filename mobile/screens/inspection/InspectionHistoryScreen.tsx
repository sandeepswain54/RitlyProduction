import React from "react";
import { RefreshControl,  ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { COLORS, SPACING } from "../../constants/theme";
import { Card, EmptyState, StatusBadge } from "../../components/UiComponents";
import type { MobileDataState } from "../../hooks/useMobileData";
import { formatDateTime } from "../../utils/format";

export function InspectionHistoryScreen({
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
        <Text style={styles.title}>Inspection History</Text>
        <Text style={styles.sub}>Completed institutional inspections</Text>

        {data.inspections.length === 0 ? (
          <EmptyState
            title="No inspections submitted yet"
            subtitle="Your completed inspection reports will appear here."
          />
        ) : (
          <View style={{ gap: 12 }}>
            {data.inspections.map((insp) => (
              <Card key={insp.id}>
                <View style={styles.rowBetween}>
                  <Text style={styles.code}>{insp.inspection_code}</Text>
                  <StatusBadge label={insp.outcome} />
                </View>
                <Text style={styles.inst}>{insp.institution_name}</Text>
                <Text style={styles.meta}>
                  Recorded: {insp.recorded_stock} • Verified: {insp.verified_stock} • Diff:{" "}
                  {insp.discrepancy}
                </Text>
                <Text style={styles.meta}>
                  Expiry: {insp.expiry_status} • {formatDateTime(insp.created_at)}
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
  title: { fontSize: 22, fontWeight: "900", color: COLORS.text },
  sub: { fontSize: 13, color: COLORS.textMuted, marginTop: 2, marginBottom: 14 },
  rowBetween: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  code: { fontSize: 12, fontWeight: "800", color: COLORS.primary },
  inst: { fontSize: 15, fontWeight: "800", color: COLORS.text, marginTop: 4 },
  meta: { fontSize: 12.5, color: COLORS.textMuted, marginTop: 3 },
});

