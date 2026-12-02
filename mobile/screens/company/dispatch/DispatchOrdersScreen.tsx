import React from "react";
import { RefreshControl,  ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { COLORS, SPACING } from "../../../constants/theme";
import { Card, EmptyState, PrimaryButton, StatusBadge } from "../../../components/UiComponents";
import type { CompanyMobileDataState } from "../../../hooks/useCompanyMobileData";

export function DispatchOrdersScreen({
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
  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.container}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        <Text style={styles.title}>Assigned Dispatch Orders</Text>
        <Text style={styles.sub}>Select an order to pick, pack, and dispatch</Text>

        {data.dispatchAssignments.length === 0 && data.orders.length === 0 ? (
          <EmptyState
            title="No orders available"
            subtitle="Confirmed orders and dispatch tasks will appear here."
          />
        ) : (
          <View style={{ gap: 12 }}>
            {data.dispatchAssignments.map((a) => (
              <Card key={a.id}>
                <View style={styles.rowBetween}>
                  <Text style={styles.code}>{a.assignment_code} • {a.po_number}</Text>
                  <StatusBadge label={a.status} />
                </View>
                <Text style={styles.name}>{a.buyer_name}</Text>
                <Text style={styles.meta}>
                  {a.product_name} • Requested: {a.requested_qty.toLocaleString()} packs
                </Text>
                {a.status !== "Dispatched" && (
                  <PrimaryButton
                    title="Pick, Pack & Dispatch"
                    onPress={() => navigation.navigate("DispatchFlow", { assignment: a })}
                    style={{ marginTop: 10 }}
                  />
                )}
              </Card>
            ))}

            {data.orders
              .filter((o) => !data.dispatchAssignments.some((a) => a.order_id === o.id))
              .map((o) => (
                <Card key={o.id}>
                  <View style={styles.rowBetween}>
                    <Text style={styles.code}>{o.po_number}</Text>
                    <StatusBadge label={o.status} />
                  </View>
                  <Text style={styles.name}>{o.buyer_name}</Text>
                  <Text style={styles.meta}>
                    {o.product_name} • Qty: {o.quantity.toLocaleString()} packs
                  </Text>
                  <PrimaryButton
                    title="Prepare Dispatch"
                    onPress={() => navigation.navigate("DispatchFlow", { order: o })}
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
  title: { fontSize: 21, fontWeight: "900", color: COLORS.text },
  sub: { fontSize: 13, color: COLORS.textMuted, marginTop: 2, marginBottom: 14 },
  rowBetween: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  code: { fontSize: 12, fontWeight: "800", color: COLORS.primary },
  name: { fontSize: 15.5, fontWeight: "800", color: COLORS.text, marginTop: 4 },
  meta: { fontSize: 12.5, color: COLORS.textMuted, marginTop: 3 },
});

