import React from "react";
import { RefreshControl, SafeAreaView, ScrollView, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { COLORS, RADIUS, SPACING } from "../../constants/theme";
import { Card, EmptyState } from "../../components/UiComponents";
import { formatDateTime } from "../../utils/format";
import type { NotificationItem } from "../../types/mobile";

export function NotificationsScreen({
  notifications,
  refreshing,
  onRefresh,
}: {
  notifications: NotificationItem[];
  refreshing: boolean;
  onRefresh: () => void;
}) {
  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.container}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        <Text style={styles.title}>Notifications</Text>
        <Text style={styles.sub}>Real-time updates from Government Portal</Text>

        {notifications.length === 0 ? (
          <EmptyState
            icon="notifications-off-outline"
            title="No notifications yet"
            subtitle="Task assignments, report reviews, and stock alerts will appear here."
          />
        ) : (
          <View style={{ gap: 10 }}>
            {notifications.map((n) => (
              <Card key={n.id} style={styles.row}>
                <View style={styles.iconBox}>
                  <Ionicons name="notifications" size={18} color={COLORS.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.nTitle}>{n.title}</Text>
                  <Text style={styles.nMsg}>{n.message}</Text>
                  <Text style={styles.nTime}>{formatDateTime(n.created_at)}</Text>
                </View>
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
  sub: { fontSize: 13, color: COLORS.textMuted, marginBottom: 16, marginTop: 2 },
  row: { flexDirection: "row", gap: 12, alignItems: "flex-start" },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  nTitle: { fontSize: 14.5, fontWeight: "800", color: COLORS.text },
  nMsg: { fontSize: 13, color: COLORS.textMuted, marginTop: 2, lineHeight: 18 },
  nTime: { fontSize: 11, color: COLORS.textLight, marginTop: 6 },
});

