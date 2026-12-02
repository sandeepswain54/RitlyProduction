import React from "react";
import { SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { COLORS, RADIUS, SPACING } from "../../constants/theme";

export function OrgSelectScreen({ navigation }: { navigation: any }) {
  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={22} color={COLORS.text} />
        </TouchableOpacity>

        <Text style={styles.title}>Staff / Partner Login</Text>
        <Text style={styles.subtitle}>Select your organization</Text>

        <TouchableOpacity
          activeOpacity={0.88}
          onPress={() => navigation.navigate("RoleSelect")}
          style={styles.orgCard}
        >
          <View style={styles.iconBox}>
            <Ionicons name="business" size={24} color={COLORS.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.orgTitle}>Government Department</Text>
            <Text style={styles.orgSub}>
              District Officers, Field Officers & Inspection Officers
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={COLORS.primary} />
        </TouchableOpacity>

        <View style={styles.infoBanner}>
          <Ionicons name="lock-closed-outline" size={18} color={COLORS.primaryDark} />
          <Text style={styles.infoText}>
            This mobile release is exclusively configured for Government Department field & inspection operations.
          </Text>
        </View>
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
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: "900",
    color: COLORS.text,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 14,
    color: COLORS.textMuted,
    textAlign: "center",
    marginTop: 6,
    marginBottom: 28,
  },
  orgCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    padding: 18,
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    borderWidth: 1.5,
    borderColor: COLORS.primary,
    shadowColor: COLORS.primary,
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 2,
  },
  iconBox: {
    width: 48,
    height: 48,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  orgTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: COLORS.text,
  },
  orgSub: {
    fontSize: 12.5,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  infoBanner: {
    marginTop: 24,
    flexDirection: "row",
    gap: 10,
    backgroundColor: COLORS.primarySoft,
    padding: 14,
    borderRadius: RADIUS.md,
    alignItems: "center",
  },
  infoText: {
    flex: 1,
    fontSize: 12.5,
    color: COLORS.primaryDark,
    lineHeight: 18,
  },
});

