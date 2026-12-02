import React, { useState } from "react";
import { Alert, RefreshControl,  ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { COLORS, RADIUS, SPACING } from "../../../constants/theme";
import { Card, EmptyState, PrimaryButton, StatusBadge } from "../../../components/UiComponents";
import { useAuth } from "../../../contexts/AuthContext";
import { supabase } from "../../../services/supabase";
import type { OrgMobileDataState } from "../../../hooks/useOrgMobileData";

export function InstitutionStockScreen({
  data,
  refreshing,
  onRefresh,
  reload,
}: {
  data: OrgMobileDataState;
  refreshing: boolean;
  onRefresh: () => void;
  reload: () => Promise<void>;
}) {
  const { orgEmployee } = useAuth();
  const [tab, setTab] = useState<"stock" | "shortage" | "awareness">("stock");
  const [shortageProd, setShortageProd] = useState("Sanitary Pads (Regular)");
  const [shortageQty, setShortageQty] = useState("1000");
  const [awareTitle, setAwareTitle] = useState("");
  const [awareCount, setAwareCount] = useState("80");
  const [busy, setBusy] = useState(false);

  const handleShortage = async () => {
    if (!orgEmployee) return;
    setBusy(true);
    try {
      const reqNo = `REQ-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 8999)}`;
      const { error } = await supabase.from("supply_requests").insert({
        request_no: reqNo,
        requester_org_id: orgEmployee.org_id,
        requester_name: orgEmployee.full_name,
        requester_type: "Institution",
        product_name: shortageProd,
        quantity: Number(shortageQty) || 500,
        district: orgEmployee.assigned_location || "District",
        status: "Pending",
      });
      if (error) throw new Error(error.message);
      await reload();
      Alert.alert("Shortage Request Sent", `Request ${reqNo} submitted.`);
    } catch (err: any) {
      Alert.alert("Failed", err?.message || "Could not submit shortage request.");
    } finally {
      setBusy(false);
    }
  };

  const handleAwareness = async () => {
    if (!orgEmployee || !awareTitle.trim()) return;
    setBusy(true);
    try {
      const { error } = await supabase.from("institution_awareness_activities").insert({
        org_id: orgEmployee.org_id,
        employee_id: orgEmployee.id,
        employee_name: orgEmployee.full_name,
        title: awareTitle.trim(),
        participants_count: Number(awareCount) || 0,
        status: "Completed",
      });
      if (error) throw new Error(error.message);
      setAwareTitle("");
      await reload();
      Alert.alert("Saved", "Awareness activity recorded.");
    } catch (err: any) {
      Alert.alert("Failed", err?.message || "Could not save activity.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.container}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        <Text style={styles.title}>Stock, Shortages & Awareness</Text>
        <View style={styles.tabRow}>
          {[
            { id: "stock", label: "Inventory" },
            { id: "shortage", label: "Shortage Req" },
            { id: "awareness", label: "Awareness" },
          ].map((t) => (
            <TouchableOpacity key={t.id} onPress={() => setTab(t.id as any)} style={[styles.tabBtn, tab === t.id && styles.tabBtnActive]}>
              <Text style={[styles.tabText, tab === t.id && styles.tabTextActive]}>{t.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {tab === "stock" && (
          <View style={{ gap: 10 }}>
            {data.instInventory.length === 0 ? (
              <EmptyState title="No inventory items" subtitle="Receive supply to populate stock." />
            ) : (
              data.instInventory.map((inv) => (
                <Card key={inv.id}>
                  <View style={styles.rowBetween}>
                    <Text style={styles.name}>{inv.product_name}</Text>
                    <StatusBadge label={`${inv.available_qty} Avail`} />
                  </View>
                  <Text style={styles.meta}>Batch: {inv.batch_no || "—"} • Location: {inv.hostel_name}</Text>
                  <Text style={styles.meta}>Received: {inv.received_qty} • Distributed: {inv.distributed_qty}</Text>
                </Card>
              ))
            )}
          </View>
        )}

        {tab === "shortage" && (
          <Card style={{ gap: 12 }}>
            <Text style={styles.name}>Submit Shortage / Replenishment Request</Text>
            <TextInput value={shortageProd} onChangeText={setShortageProd} placeholder="Product" style={styles.input} />
            <TextInput value={shortageQty} onChangeText={setShortageQty} keyboardType="numeric" placeholder="Quantity Needed" style={styles.input} />
            <PrimaryButton title="Submit Shortage Request" onPress={handleShortage} loading={busy} />
          </Card>
        )}

        {tab === "awareness" && (
          <View style={{ gap: 12 }}>
            <Card style={{ gap: 10 }}>
              <Text style={styles.name}>Log Awareness Activity</Text>
              <TextInput value={awareTitle} onChangeText={setAwareTitle} placeholder="Session Title (e.g. Menstrual Hygiene Workshop)" style={styles.input} />
              <TextInput value={awareCount} onChangeText={setAwareCount} keyboardType="numeric" placeholder="Participants Count" style={styles.input} />
              <PrimaryButton title="Record Activity" onPress={handleAwareness} loading={busy} />
            </Card>
            {data.awareness.map((a) => (
              <Card key={a.id}>
                <Text style={styles.name}>{a.title}</Text>
                <Text style={styles.meta}>Participants: {a.participants_count} • By {a.employee_name}</Text>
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
  title: { fontSize: 20, fontWeight: "900", color: COLORS.text, marginBottom: 12 },
  tabRow: { flexDirection: "row", backgroundColor: COLORS.cardMuted, borderRadius: RADIUS.md, padding: 4, marginBottom: 14 },
  tabBtn: { flex: 1, paddingVertical: 8, alignItems: "center", borderRadius: RADIUS.sm },
  tabBtnActive: { backgroundColor: COLORS.white },
  tabText: { fontSize: 12, fontWeight: "700", color: COLORS.textMuted },
  tabTextActive: { color: COLORS.primaryDark },
  rowBetween: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  name: { fontSize: 15, fontWeight: "800", color: COLORS.text },
  meta: { fontSize: 12.5, color: COLORS.textMuted, marginTop: 3 },
  input: { backgroundColor: COLORS.bg, borderWidth: 1, borderColor: COLORS.border, borderRadius: RADIUS.md, paddingHorizontal: 12, paddingVertical: 10, fontSize: 14, color: COLORS.text },
});

