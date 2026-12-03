import React, { useState } from "react";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { COLORS, RADIUS, SPACING } from "../../constants/theme";
import { PrimaryButton } from "../../components/UiComponents";
import { useAuth } from "../../contexts/AuthContext";
import type { CompanyRole, GovtRole, OrgEmployeeRole, SelectedOrgType } from "../../types/mobile";

type AnyRole = GovtRole | CompanyRole | OrgEmployeeRole;

const ROLES_CONFIG: Record<
  SelectedOrgType,
  {
    title: string;
    icon: keyof typeof Ionicons.glyphMap;
    roles: { role: AnyRole; desc: string; icon: keyof typeof Ionicons.glyphMap }[];
  }
> = {
  government: {
    title: "Government Department",
    icon: "business",
    roles: [
      { role: "District Officer", desc: "Monitor district supply, institutions & reports", icon: "people-outline" },
      { role: "Field Officer", desc: "Visit assigned institutions & submit field reports", icon: "walk-outline" },
      { role: "Inspection Officer", desc: "Conduct inspections & verify physical stock", icon: "clipboard-outline" },
    ],
  },
  company: {
    title: "Company / Manufacturer",
    icon: "construct",
    roles: [
      { role: "Production Operator", desc: "Record daily production and batch details", icon: "construct-outline" },
      { role: "QC Inspector", desc: "Conduct quality inspection and batch approval", icon: "shield-checkmark-outline" },
      { role: "Dispatch Staff", desc: "Prepare orders and manage dispatch", icon: "cube-outline" },
    ],
  },
  institution: {
    title: "Educational Institution",
    icon: "school",
    roles: [
      { role: "Institution Coordinator", desc: "Manage institution supply, hostels & awareness", icon: "school-outline" },
      { role: "Hostel Warden", desc: "Manage hostel stock & distribute to residents", icon: "bed-outline" },
      { role: "Distribution Staff", desc: "Handle physical student product distribution", icon: "hand-left-outline" },
    ],
  },
  warehouse: {
    title: "Warehouse",
    icon: "cube",
    roles: [
      { role: "Receiving Operator", desc: "Receive incoming supplies & generate GRNs", icon: "download-outline" },
      { role: "Inventory Operator", desc: "Manage stock, bins, racks & expiry monitoring", icon: "layers-outline" },
      { role: "Picker / Packer", desc: "Pick, scan & pack allocated orders", icon: "barcode-outline" },
      { role: "Dispatch Operator", desc: "Verify & hand over outgoing shipments", icon: "send-outline" },
    ],
  },
  logistics: {
    title: "Logistic Partner",
    icon: "car",
    roles: [
      { role: "Driver", desc: "Confirm pickup, update transit status & trips", icon: "car-outline" },
      { role: "Delivery Agent", desc: "Verify destination & capture delivery proof", icon: "checkmark-done-outline" },
      { role: "Fleet Supervisor", desc: "Manage vehicles, drivers & monitor trips", icon: "speedometer-outline" },
    ],
  },
  ngo: {
    title: "NGO",
    icon: "people",
    roles: [
      { role: "Field Worker", desc: "Register beneficiaries, distribute products & report visits", icon: "walk-outline" },
      { role: "Health Educator", desc: "Conduct awareness sessions, IEC & attendance", icon: "megaphone-outline" },
      { role: "Survey Officer", desc: "Collect community assessments & offline surveys", icon: "clipboard-outline" },
    ],
  },
  healthcare: {
    title: "Healthcare Organization",
    icon: "medkit",
    roles: [
      { role: "Healthcare Worker", desc: "Patient support, product issue & counselling", icon: "medkit-outline" },
      { role: "Pharmacist / Storekeeper", desc: "Receive GRN, manage batches & issue stock", icon: "cube-outline" },
      { role: "Health Educator", desc: "Patient & community menstrual health education", icon: "school-outline" },
      { role: "Facility Inspector", desc: "Audit facility stock, storage & compliance", icon: "shield-checkmark-outline" },
    ],
  },
};

export function RoleSelectScreen({ navigation }: { navigation: any }) {
  const { selectedOrg, setSelectedUiRole } = useAuth();
  const orgKey: SelectedOrgType = selectedOrg || "government";
  const cfg = ROLES_CONFIG[orgKey];
  const [picked, setPicked] = useState<AnyRole>(cfg.roles[0].role);

  const handleContinue = () => {
    setSelectedUiRole(picked);
    navigation.navigate("Login");
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={22} color={COLORS.text} />
        </TouchableOpacity>

        <View style={styles.header}>
          <View style={styles.headerBadge}>
            <Ionicons name={cfg.icon} size={24} color={COLORS.primary} />
          </View>
          <Text style={styles.title}>{cfg.title}</Text>
          <Text style={styles.subtitle}>Select your role to continue</Text>
        </View>

        <View style={{ gap: 12, marginBottom: 22 }}>
          {cfg.roles.map((item) => {
            const active = picked === item.role;
            return (
              <TouchableOpacity
                key={item.role}
                activeOpacity={0.88}
                onPress={() => setPicked(item.role)}
                style={[styles.roleCard, active && styles.roleCardActive]}
              >
                <View style={styles.roleIcon}>
                  <Ionicons name={item.icon} size={22} color={COLORS.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.roleTitle}>{item.role}</Text>
                  <Text style={styles.roleDesc}>{item.desc}</Text>
                </View>
                <View style={[styles.radio, active && styles.radioActive]}>
                  {active && <View style={styles.radioDot} />}
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        <PrimaryButton title="Continue" onPress={handleContinue} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  container: { flexGrow: 1, padding: SPACING.xl },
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
  header: { alignItems: "center", marginVertical: 18 },
  headerBadge: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.primarySoft,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  title: { fontSize: 21, fontWeight: "900", color: COLORS.text },
  subtitle: { fontSize: 13.5, color: COLORS.textMuted, marginTop: 4 },
  roleCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    padding: 15,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderWidth: 1.5,
    borderColor: COLORS.border,
  },
  roleCardActive: { borderColor: COLORS.primary, backgroundColor: "#FBF7FF" },
  roleIcon: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  roleTitle: { fontSize: 15.5, fontWeight: "800", color: COLORS.text },
  roleDesc: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: COLORS.border,
    alignItems: "center",
    justifyContent: "center",
  },
  radioActive: { borderColor: COLORS.primary },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: COLORS.primary },
});
