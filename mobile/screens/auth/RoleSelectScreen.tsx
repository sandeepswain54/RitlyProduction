import React, { useState } from "react";
import { SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { COLORS, RADIUS, SPACING } from "../../constants/theme";
import { PrimaryButton } from "../../components/UiComponents";
import { useAuth } from "../../contexts/AuthContext";
import type { CompanyRole, GovtRole } from "../../types/mobile";

const GOVT_ROLES: {
  role: GovtRole;
  desc: string;
  icon: keyof typeof Ionicons.glyphMap;
}[] = [
  {
    role: "District Officer",
    desc: "Monitor district supply, institutions, shortages & reports",
    icon: "people-outline",
  },
  {
    role: "Field Officer",
    desc: "Visit assigned institutions, survey stock & submit field reports",
    icon: "walk-outline",
  },
  {
    role: "Inspection Officer",
    desc: "Conduct official inspections & verify physical stock vs records",
    icon: "clipboard-outline",
  },
];

const COMPANY_ROLES: {
  role: CompanyRole;
  desc: string;
  icon: keyof typeof Ionicons.glyphMap;
}[] = [
  {
    role: "Production Operator",
    desc: "Record daily production and register manufacturing batches",
    icon: "construct-outline",
  },
  {
    role: "QC Inspector",
    desc: "Conduct quality tests, upload evidence & approve/reject batches",
    icon: "shield-checkmark-outline",
  },
  {
    role: "Dispatch Staff",
    desc: "Pick, pack, scan batches & create verified dispatches",
    icon: "cube-outline",
  },
];

export function RoleSelectScreen({ navigation }: { navigation: any }) {
  const { selectedOrg, setSelectedUiRole } = useAuth();
  const isCompany = selectedOrg === "company";
  const roleList = isCompany ? COMPANY_ROLES : GOVT_ROLES;
  const [picked, setPicked] = useState<GovtRole | CompanyRole>(
    isCompany ? "Production Operator" : "Field Officer"
  );

  const handleContinue = () => {
    setSelectedUiRole(picked);
    navigation.navigate("Login");
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={22} color={COLORS.text} />
        </TouchableOpacity>

        <View style={styles.header}>
          <View style={styles.headerBadge}>
            <Ionicons
              name={isCompany ? "construct" : "business"}
              size={24}
              color={COLORS.primary}
            />
          </View>
          <Text style={styles.title}>
            {isCompany ? "Company / Manufacturer" : "Government Department"}
          </Text>
          <Text style={styles.subtitle}>Select your role to continue</Text>
        </View>

        <View style={{ gap: 12, flex: 1 }}>
          {roleList.map((item) => {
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
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  container: { flex: 1, padding: SPACING.xl },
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
  header: { alignItems: "center", marginVertical: 20 },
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
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderWidth: 1.5,
    borderColor: COLORS.border,
  },
  roleCardActive: {
    borderColor: COLORS.primary,
    backgroundColor: "#FBF7FF",
  },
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
  radioDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: COLORS.primary,
  },
});
