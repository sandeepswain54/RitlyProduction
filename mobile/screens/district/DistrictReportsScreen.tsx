import React, { useState } from "react";
import {
  Alert,
  Image, 
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { COLORS, RADIUS, SPACING } from "../../constants/theme";
import { Card, EmptyState, StatusBadge } from "../../components/UiComponents";
import type { MobileDataState } from "../../hooks/useMobileData";
import { formatDateTime } from "../../utils/format";
import { supabase } from "../../services/supabase";

export function DistrictReportsScreen({
  data,
  reload,
}: {
  data: MobileDataState;
  reload: () => Promise<void>;
}) {
  const [filter, setFilter] = useState<"all" | "shortages" | "pending">("all");
  const [busyId, setBusyId] = useState<string | null>(null);

  const list = data.fieldReports.filter((r) => {
    if (filter === "shortages") return r.has_shortage;
    if (filter === "pending")
      return r.review_status === "Submitted" || r.review_status === "Under Review";
    return true;
  });

  const handleReview = async (id: string, status: "Approved" | "Rejected") => {
    setBusyId(id);
    try {
      const { error } = await supabase
        .from("field_visit_reports")
        .update({ review_status: status })
        .eq("id", id);
      if (error) throw new Error(error.message);
      await reload();
    } catch (err: any) {
      Alert.alert("Update Failed", err?.message || "Could not update report status.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>Field & Shortage Reports</Text>
        <Text style={styles.sub}>Review field visits and monitor district shortages</Text>

        <View style={styles.filterRow}>
          {[
            { id: "all", label: `All (${data.fieldReports.length})` },
            {
              id: "shortages",
              label: `Shortages (${data.fieldReports.filter((r) => r.has_shortage).length})`,
            },
            {
              id: "pending",
              label: `Pending (${data.fieldReports.filter((r) => r.review_status === "Submitted" || r.review_status === "Under Review").length})`,
            },
          ].map((f) => (
            <TouchableOpacity
              key={f.id}
              onPress={() => setFilter(f.id as any)}
              style={[styles.chip, filter === f.id && styles.chipActive]}
            >
              <Text style={[styles.chipText, filter === f.id && styles.chipTextActive]}>
                {f.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {list.length === 0 ? (
          <EmptyState
            title="No field reports found"
            subtitle="Submitted field reports will appear here in real time."
          />
        ) : (
          <View style={{ gap: 12 }}>
            {list.map((r) => (
              <Card key={r.id}>
                <View style={styles.rowBetween}>
                  <Text style={styles.code}>{r.report_code}</Text>
                  <StatusBadge label={r.review_status} />
                </View>
                <Text style={styles.instName}>{r.institution_name}</Text>
                <Text style={styles.meta}>
                  By {r.employee_name} • {formatDateTime(r.visit_at)}
                </Text>

                <View style={styles.metricsBox}>
                  <Text style={styles.metricText}>
                    Category: <Text style={styles.bold}>{r.product_category}</Text>
                  </Text>
                  <Text style={styles.metricText}>
                    Available: <Text style={styles.bold}>{r.available_qty}</Text> • Distributed:{" "}
                    <Text style={styles.bold}>{r.distributed_qty}</Text>
                  </Text>
                  <Text style={styles.metricText}>
                    Near Expiry: <Text style={styles.bold}>{r.near_expiry_qty}</Text> • Expired:{" "}
                    <Text style={styles.bold}>{r.expired_qty}</Text>
                  </Text>
                </View>

                {r.has_shortage && (
                  <View style={styles.shortageAlert}>
                    <Text style={styles.shortageText}>
                      Shortage Reported: {r.shortage_details || "Stock below required level"}
                    </Text>
                  </View>
                )}

                {r.photo_urls && r.photo_urls.length > 0 && (
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 10 }}>
                    <View style={{ flexDirection: "row", gap: 8 }}>
                      {r.photo_urls.map((url, idx) => (
                        <Image key={idx} source={{ uri: url }} style={styles.thumb} />
                      ))}
                    </View>
                  </ScrollView>
                )}

                {(r.review_status === "Submitted" || r.review_status === "Under Review") && (
                  <View style={styles.btnRow}>
                    <TouchableOpacity
                      disabled={busyId === r.id}
                      onPress={() => handleReview(r.id, "Approved")}
                      style={[styles.actionBtn, { backgroundColor: COLORS.successSoft }]}
                    >
                      <Text style={{ color: "#065F46", fontWeight: "800", fontSize: 12.5 }}>
                        Approve
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      disabled={busyId === r.id}
                      onPress={() => handleReview(r.id, "Rejected")}
                      style={[styles.actionBtn, { backgroundColor: COLORS.dangerSoft }]}
                    >
                      <Text style={{ color: "#991B1B", fontWeight: "800", fontSize: 12.5 }}>
                        Reject
                      </Text>
                    </TouchableOpacity>
                  </View>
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
  filterRow: { flexDirection: "row", gap: 8, marginBottom: 14, flexWrap: "wrap" },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  chipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  chipText: { fontSize: 12.5, fontWeight: "700", color: COLORS.textMuted },
  chipTextActive: { color: COLORS.white },
  rowBetween: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  code: { fontSize: 12, fontWeight: "800", color: COLORS.primary },
  instName: { fontSize: 15.5, fontWeight: "800", color: COLORS.text, marginTop: 4 },
  meta: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
  metricsBox: {
    marginTop: 10,
    backgroundColor: COLORS.bg,
    borderRadius: RADIUS.md,
    padding: 10,
    gap: 3,
  },
  metricText: { fontSize: 12.5, color: COLORS.textMuted },
  bold: { fontWeight: "800", color: COLORS.text },
  shortageAlert: {
    marginTop: 8,
    backgroundColor: COLORS.dangerSoft,
    padding: 8,
    borderRadius: RADIUS.sm,
  },
  shortageText: { fontSize: 12, fontWeight: "700", color: "#991B1B" },
  thumb: { width: 72, height: 72, borderRadius: RADIUS.sm },
  btnRow: { flexDirection: "row", gap: 10, marginTop: 12 },
  actionBtn: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: RADIUS.sm,
    alignItems: "center",
  },
});

