import React from "react";
import { RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { COLORS, RADIUS, SPACING } from "../../constants/theme";
import { Card, EmptyState } from "../../components/UiComponents";
import { formatDateTime } from "../../utils/format";
import { supabase } from "../../services/supabase";
import type { NotificationItem } from "../../types/mobile";

export function NotificationsScreen({
  notifications,
  refreshing,
  onRefresh,
  navigation,
}: {
  notifications: NotificationItem[];
  refreshing: boolean;
  onRefresh: () => void;
  navigation?: any;
}) {
  const handleMarkRead = async (id: string) => {
    await supabase.from("notifications").update({ is_read: true }).eq("id", id);
    onRefresh();
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.container}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        <View style={styles.headerRow}>
          {navigation?.canGoBack?.() && (
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
              <Ionicons name="chevron-back" size={20} color={COLORS.text} />
            </TouchableOpacity>
          )}
          <View style={{ flex: 1 }}>
            <Text style={styles.title}>Notifications</Text>
            <Text style={styles.sub}>Real-time updates & assigned tasks</Text>
          </View>
        </View>

        {notifications.length === 0 ? (
          <EmptyState
            icon="notifications-off-outline"
            title="No notifications yet"
            subtitle="Task assignments, report reviews, and stock alerts will appear here."
          />
        ) : (
          <View style={{ gap: 10 }}>
            {notifications.map((n) => (
              <TouchableOpacity
                key={n.id}
                activeOpacity={0.85}
                onPress={() => handleMarkRead(n.id)}
              >
                <Card style={!n.is_read ? { ...styles.row, ...styles.unreadCard } : styles.row}>
                  <View style={styles.iconBox}>
                    <Ionicons name="notifications" size={18} color={COLORS.primary} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <View style={styles.titleRow}>
                      <Text style={styles.nTitle}>{n.title}</Text>
                      {!n.is_read && <View style={styles.unreadDot} />}
                    </View>
                    <Text style={styles.nMsg}>{n.message}</Text>
                    <Text style={styles.nTime}>{formatDateTime(n.created_at)}</Text>
                  </View>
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
  headerRow: { flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 14 },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: COLORS.white,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  title: { fontSize: 22, fontWeight: "900", color: COLORS.text },
  sub: { fontSize: 13, color: COLORS.textMuted, marginTop: 2 },
  row: { flexDirection: "row", gap: 12, alignItems: "flex-start" },
  unreadCard: { borderColor: COLORS.primary, backgroundColor: "#FBF7FF" },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  titleRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
  nTitle: { fontSize: 14.5, fontWeight: "800", color: COLORS.text, flex: 1 },
  unreadDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.accent },
  nMsg: { fontSize: 13, color: COLORS.textMuted, marginTop: 2, lineHeight: 18 },
  nTime: { fontSize: 11, color: COLORS.textLight, marginTop: 6 },
});
