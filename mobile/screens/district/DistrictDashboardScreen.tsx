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
import { COLORS, RADIUS, SPACING } from "../../constants/theme";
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

export function DistrictDashboardScreen({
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
  const district = employee?.district || "Assigned District";

  const districtInstitutions = data.institutions.filter(
    (i) => !i.district || i.district.toLowerCase() === district.toLowerCase()
  );
  const shortages = data.fieldReports.filter((r) => r.has_shortage);
  const pendingReviews = data.fieldReports.filter(
    (r) => r.review_status === "Submitted" || r.review_status === "Under Review" || r.review_status === "Pending"
  );
  const pendingInspections = data.inspections.filter(
    (i) => i.review_status === "Submitted" || i.review_status === "Pending"
  );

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
              District Officer • {district}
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
          title={`${district} Supply Overview`}
          subtitle={`${districtInstitutions.length} institutions monitored • ${shortages.length} shortage alerts`}
          onPress={() => navigation.navigate("Reports")}
        />

        <View style={styles.grid}>
          <StatTile
            label="Institutions"
            value={districtInstitutions.length}
            icon="business-outline"
            onPress={() => navigation.navigate("Institutions")}
          />
          <StatTile
            label="Field Reports"
            value={data.fieldReports.length}
            icon="document-text-outline"
            tint={COLORS.info}
            bg={COLORS.infoSoft}
            onPress={() => navigation.navigate("Reports")}
          />
          <StatTile
            label="Shortage Alerts"
            value={shortages.length}
            icon="warning-outline"
            tint={COLORS.danger}
            bg={COLORS.dangerSoft}
            onPress={() => navigation.navigate("Reports")}
          />
          <StatTile
            label="Inspections"
            value={data.inspections.length}
            icon="clipboard-outline"
            tint={COLORS.success}
            bg={COLORS.successSoft}
            onPress={() => navigation.navigate("Inspections")}
          />
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Pending Field Reviews ({pendingReviews.length})</Text>
          <TouchableOpacity onPress={() => navigation.navigate("Reports")}>
            <Text style={styles.viewAll}>View All</Text>
          </TouchableOpacity>
        </View>

        {pendingReviews.length === 0 ? (
          <EmptyState
            title="All field reports reviewed"
            subtitle="New reports submitted by Field Officers in your district will appear here."
          />
        ) : (
          <View style={{ gap: 10 }}>
            {pendingReviews.slice(0, 4).map((r) => (
              <Card key={r.id}>
                <View style={styles.rowBetween}>
                  <Text style={styles.itemTitle}>{r.institution_name}</Text>
                  <StatusBadge label={r.has_shortage ? "Shortage" : r.review_status} />
                </View>
                <Text style={styles.itemSub}>
                  By {r.employee_name} • {r.product_category} ({r.available_qty} avail)
                </Text>
                <Text style={styles.itemMeta}>{formatDate(r.visit_at)}</Text>
              </Card>
            ))}
          </View>
        )}

        <View style={[styles.sectionHeader, { marginTop: 18 }]}>
          <Text style={styles.sectionTitle}>
            Recent Inspections ({pendingInspections.length} pending)
          </Text>
          <TouchableOpacity onPress={() => navigation.navigate("Inspections")}>
            <Text style={styles.viewAll}>View All</Text>
          </TouchableOpacity>
        </View>

        {data.inspections.slice(0, 3).map((insp) => (
          <Card key={insp.id} style={{ marginBottom: 10 }}>
            <View style={styles.rowBetween}>
              <Text style={styles.itemTitle}>{insp.institution_name}</Text>
              <StatusBadge label={insp.outcome} />
            </View>
            <Text style={styles.itemSub}>
              Recorded: {insp.recorded_stock} • Verified: {insp.verified_stock} (Diff:{" "}
              {insp.discrepancy})
            </Text>
          </Card>
        ))}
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
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginVertical: 16,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  sectionTitle: { fontSize: 15.5, fontWeight: "800", color: COLORS.text },
  viewAll: { fontSize: 13, fontWeight: "700", color: COLORS.primary },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },
  itemTitle: { fontSize: 14.5, fontWeight: "800", color: COLORS.text, flex: 1 },
  itemSub: { fontSize: 12.5, color: COLORS.textMuted, marginTop: 4 },
  itemMeta: { fontSize: 11.5, color: COLORS.textLight, marginTop: 4 },
});

