import React from "react";
import { RefreshControl,  ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { COLORS, SPACING } from "../../../constants/theme";
import { Card, EmptyState, StatusBadge } from "../../../components/UiComponents";
import type { CompanyMobileDataState } from "../../../hooks/useCompanyMobileData";
import { formatDate } from "../../../utils/format";

export function ProductionHistoryScreen({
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
        <Text style={styles.title}>Production & Batch History</Text>
        <Text style={styles.sub}>All registered manufacturing batches</Text>

        {data.batches.length === 0 ? (
          <EmptyState
            title="No batches yet"
            subtitle="Submitted production batches will appear here."
          />
        ) : (
          <View style={{ gap: 10 }}>
            {data.batches.map((b) => (
              <Card key={b.id}>
                <View style={styles.rowBetween}>
                  <Text style={styles.code}>{b.batch_no}</Text>
                  <StatusBadge label={b.quality_status} />
                </View>
                <Text style={styles.name}>{b.product_name}</Text>
                <Text style={styles.meta}>
                  Qty: {b.quantity.toLocaleString()} • Avail: {b.available_qty.toLocaleString()} • Unit: {b.unit_location}
                </Text>
                <Text style={styles.meta}>
                  Mfg: {formatDate(b.mfg_date)} • Exp: {formatDate(b.expiry_date)}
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
  title: { fontSize: 21, fontWeight: "900", color: COLORS.text },
  sub: { fontSize: 13, color: COLORS.textMuted, marginTop: 2, marginBottom: 14 },
  rowBetween: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  code: { fontSize: 12, fontWeight: "800", color: COLORS.primary },
  name: { fontSize: 15.5, fontWeight: "800", color: COLORS.text, marginTop: 4 },
  meta: { fontSize: 12.5, color: COLORS.textMuted, marginTop: 3 },
});

