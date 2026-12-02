import React from "react";
import { Image,  ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { COLORS, RADIUS, SPACING } from "../../constants/theme";
import { Card, EmptyState, StatusBadge } from "../../components/UiComponents";
import type { MobileDataState } from "../../hooks/useMobileData";
import { formatDateTime } from "../../utils/format";

export function DistrictInspectionsScreen({ data }: { data: MobileDataState }) {
  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>Inspection Monitoring</Text>
        <Text style={styles.sub}>Official physical stock verification & compliance</Text>

        {data.inspections.length === 0 ? (
          <EmptyState
            icon="clipboard-outline"
            title="No inspections recorded"
            subtitle="Submitted inspection reports will appear here."
          />
        ) : (
          <View style={{ gap: 12 }}>
            {data.inspections.map((insp) => (
              <Card key={insp.id}>
                <View style={styles.rowBetween}>
                  <Text style={styles.code}>{insp.inspection_code}</Text>
                  <StatusBadge label={insp.outcome} />
                </View>
                <Text style={styles.instName}>{insp.institution_name}</Text>
                <Text style={styles.meta}>
                  Officer: {insp.employee_name} • {formatDateTime(insp.created_at)}
                </Text>

                <View style={styles.compareRow}>
                  <View style={styles.compareCell}>
                    <Text style={styles.cellLabel}>Recorded</Text>
                    <Text style={styles.cellVal}>{insp.recorded_stock}</Text>
                  </View>
                  <View style={styles.compareCell}>
                    <Text style={styles.cellLabel}>Verified</Text>
                    <Text style={styles.cellVal}>{insp.verified_stock}</Text>
                  </View>
                  <View style={styles.compareCell}>
                    <Text style={styles.cellLabel}>Difference</Text>
                    <Text
                      style={[
                        styles.cellVal,
                        insp.discrepancy !== 0 && { color: COLORS.danger },
                      ]}
                    >
                      {insp.discrepancy}
                    </Text>
                  </View>
                </View>

                <Text style={styles.meta}>
                  Expiry: {insp.expiry_status} • Damaged: {insp.damaged_qty} • Register:{" "}
                  {insp.register_verified ? "Verified" : "Unverified"}
                </Text>

                {insp.observations ? (
                  <Text style={styles.obs}>{insp.observations}</Text>
                ) : null}

                {insp.evidence_urls && insp.evidence_urls.length > 0 && (
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 8 }}>
                    <View style={{ flexDirection: "row", gap: 8 }}>
                      {insp.evidence_urls.map((u, idx) => (
                        <Image key={idx} source={{ uri: u }} style={styles.thumb} />
                      ))}
                    </View>
                  </ScrollView>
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
  instName: { fontSize: 15.5, fontWeight: "800", color: COLORS.text, marginTop: 4 },
  meta: { fontSize: 12, color: COLORS.textMuted, marginTop: 4 },
  compareRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 10,
    backgroundColor: COLORS.bg,
    borderRadius: RADIUS.md,
    padding: 10,
  },
  compareCell: { flex: 1, alignItems: "center" },
  cellLabel: { fontSize: 11, color: COLORS.textMuted, fontWeight: "600" },
  cellVal: { fontSize: 16, fontWeight: "900", color: COLORS.text, marginTop: 2 },
  obs: { fontSize: 12.5, color: COLORS.text, marginTop: 8, fontStyle: "italic" },
  thumb: { width: 68, height: 68, borderRadius: RADIUS.sm },
});

