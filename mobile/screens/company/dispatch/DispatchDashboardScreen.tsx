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
import { COLORS, RADIUS, SPACING } from "../../../constants/theme";
import { useAuth } from "../../../contexts/AuthContext";
import { Card, EmptyState, GradientBanner, StatusBadge } from "../../../components/UiComponents";
import type { CompanyMobileDataState } from "../../../hooks/useCompanyMobileData";

export function DispatchDashboardScreen({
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
  const { companyEmployee } = useAuth();
  const pending = data.dispatchAssignments.filter((d) => d.status !== "Dispatched" && d.status !== "Cancelled");

  const quickActions = [
    {
      title: "Dispatch Orders",
      icon: "car-outline" as const,
      tint: COLORS.primary,
      bg: COLORS.primarySoft,
      onPress: () => navigation.navigate("Orders"),
    },
    {
      title: "Pick & Pack",
      icon: "cube-outline" as const,
      tint: COLORS.info,
      bg: COLORS.infoSoft,
      onPress: () => navigation.navigate("DispatchFlow", { assignment: pending[0] ?? null }),
    },
    {
      title: "Scan & Verify",
      icon: "qr-code-outline" as const,
      tint: COLORS.accent,
      bg: COLORS.accentSoft,
      onPress: () => navigation.navigate("DispatchFlow", { assignment: pending[0] ?? null, focusScan: true }),
    },
    {
      title: "Dispatch History",
      icon: "time-outline" as const,
      tint: COLORS.success,
      bg: COLORS.successSoft,
      onPress: () => navigation.navigate("Dispatch"),
    },
  ];

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.container}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        <View style={styles.topRow}>
          <View>
            <Text style={styles.greeting}>Hello, {companyEmployee?.full_name} 👋</Text>
            <Text style={styles.roleLine}>
              Dispatch Staff • {companyEmployee?.manufacturing_unit}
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
          title={`Dispatch Tasks (${pending.length})`}
          subtitle="Prepare and dispatch confirmed orders with approved batches"
          onPress={() => navigation.navigate("Orders")}
        />

        <View style={styles.grid}>
          {quickActions.map((qa) => (
            <TouchableOpacity
              key={qa.title}
              activeOpacity={0.85}
              onPress={qa.onPress}
              style={styles.actionTile}
            >
              <View style={[styles.actionIcon, { backgroundColor: qa.bg }]}>
                <Ionicons name={qa.icon} size={22} color={qa.tint} />
              </View>
              <Text style={styles.actionTitle}>{qa.title}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.rowBetween}>
          <Text style={styles.sectionTitle}>Today&apos;s Dispatch</Text>
          <TouchableOpacity onPress={() => navigation.navigate("Orders")}>
            <Text style={styles.viewAll}>View All</Text>
          </TouchableOpacity>
        </View>

        {data.dispatchAssignments.length === 0 && data.orders.length === 0 ? (
          <EmptyState
            title="No dispatch tasks yet"
            subtitle="Confirmed orders assigned to you will appear here."
          />
        ) : (
          <View style={{ gap: 10, marginTop: 10 }}>
            {(data.dispatchAssignments.length > 0
              ? data.dispatchAssignments.slice(0, 4)
              : data.orders.slice(0, 4)
            ).map((item: any) => (
              <TouchableOpacity
                key={item.id}
                onPress={() =>
                  navigation.navigate(
                    "DispatchFlow",
                    item.assignment_code ? { assignment: item } : { order: item }
                  )
                }
              >
                <Card>
                  <View style={styles.rowBetween}>
                    <Text style={styles.code}>{item.po_number}</Text>
                    <StatusBadge label={item.status} />
                  </View>
                  <Text style={styles.name}>{item.buyer_name}</Text>
                  <Text style={styles.meta}>
                    {item.product_name} • Qty: {(item.requested_qty ?? item.quantity ?? 0).toLocaleString()} packs
                  </Text>
                </Card>
              </TouchableOpacity>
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
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginVertical: 16 },
  actionTile: {
    width: "48%",
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    padding: 16,
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  actionIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  actionTitle: { fontSize: 13.5, fontWeight: "700", color: COLORS.text },
  rowBetween: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  sectionTitle: { fontSize: 15.5, fontWeight: "800", color: COLORS.text },
  viewAll: { fontSize: 13, fontWeight: "700", color: COLORS.primary },
  code: { fontSize: 12.5, fontWeight: "800", color: COLORS.primary },
  name: { fontSize: 15, fontWeight: "800", color: COLORS.text, marginTop: 4 },
  meta: { fontSize: 12.5, color: COLORS.textMuted, marginTop: 2 },
});

