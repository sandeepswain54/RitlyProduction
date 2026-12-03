import React from "react";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { COLORS, RADIUS, SPACING } from "../../constants/theme";
import { useAuth } from "../../contexts/AuthContext";
import type { SelectedOrgType } from "../../types/mobile";

const ORGANIZATIONS: {
  id: string;
  title: string;
  subtitle: string;
  icon: keyof typeof Ionicons.glyphMap;
  enabled: boolean;
  orgType?: SelectedOrgType;
}[] = [
  {
    id: "govt",
    title: "Government Department",
    subtitle: "District, Field & Inspection Officers",
    icon: "business",
    enabled: true,
    orgType: "government",
  },
  {
    id: "ngo",
    title: "NGO",
    subtitle: "Field Worker, Health Educator & Survey Officer",
    icon: "people",
    enabled: true,
    orgType: "ngo",
  },
  {
    id: "edu",
    title: "Educational Institution",
    subtitle: "Institution Coordinator, Hostel Warden & Distribution Staff",
    icon: "school",
    enabled: true,
    orgType: "institution",
  },
  {
    id: "health",
    title: "Healthcare Organization",
    subtitle: "Healthcare Worker, Pharmacist, Educator & Inspector",
    icon: "medkit",
    enabled: true,
    orgType: "healthcare",
  },
  {
    id: "company",
    title: "Company / Manufacturer",
    subtitle: "Production Operator, QC Inspector & Dispatch Staff",
    icon: "construct",
    enabled: true,
    orgType: "company",
  },
  {
    id: "warehouse",
    title: "Warehouse",
    subtitle: "Receiving, Inventory, Picker/Packer & Dispatch",
    icon: "cube",
    enabled: true,
    orgType: "warehouse",
  },
  {
    id: "logistics",
    title: "Logistic Partner",
    subtitle: "Driver, Delivery Agent & Fleet Supervisor",
    icon: "car",
    enabled: true,
    orgType: "logistics",
  },
];

export function OrgSelectScreen({ navigation }: { navigation: any }) {
  const { setSelectedOrg } = useAuth();

  const handleSelect = (orgType?: SelectedOrgType) => {
    if (!orgType) return;
    setSelectedOrg(orgType);
    navigation.navigate("RoleSelect");
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={22} color={COLORS.text} />
        </TouchableOpacity>

        <Text style={styles.title}>Staff / Partner Login</Text>
        <Text style={styles.subtitle}>Select your organization</Text>

        <View style={{ gap: 10 }}>
          {ORGANIZATIONS.map((org) => (
            <TouchableOpacity
              key={org.id}
              activeOpacity={org.enabled ? 0.88 : 1}
              disabled={!org.enabled}
              onPress={() => handleSelect(org.orgType)}
              style={[
                styles.orgCard,
                org.enabled ? styles.orgCardEnabled : styles.orgCardDisabled,
              ]}
            >
              <View style={[styles.iconBox, !org.enabled && { backgroundColor: COLORS.cardMuted }]}>
                <Ionicons
                  name={org.icon}
                  size={22}
                  color={org.enabled ? COLORS.primary : COLORS.textLight}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.orgTitle, !org.enabled && { color: COLORS.textMuted }]}>
                  {org.title}
                </Text>
                <Text style={styles.orgSub} numberOfLines={1}>
                  {org.subtitle}
                </Text>
              </View>
              {org.enabled ? (
                <Ionicons name="chevron-forward" size={20} color={COLORS.primary} />
              ) : (
                <View style={styles.soonPill}>
                  <Text style={styles.soonText}>Soon</Text>
                </View>
              )}
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  container: { padding: SPACING.xl, paddingBottom: 32 },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: COLORS.white,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 16,
  },
  title: {
    fontSize: 23,
    fontWeight: "900",
    color: COLORS.text,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 13.5,
    color: COLORS.textMuted,
    textAlign: "center",
    marginTop: 4,
    marginBottom: 20,
  },
  orgCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    padding: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderWidth: 1.5,
  },
  orgCardEnabled: {
    borderColor: COLORS.primary,
    shadowColor: COLORS.primary,
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
  orgCardDisabled: {
    borderColor: COLORS.border,
    opacity: 0.72,
  },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  orgTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: COLORS.text,
  },
  orgSub: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  soonPill: {
    backgroundColor: COLORS.cardMuted,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.full,
  },
  soonText: {
    fontSize: 10.5,
    fontWeight: "700",
    color: COLORS.textMuted,
  },
});
