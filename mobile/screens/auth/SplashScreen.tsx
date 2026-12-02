import React, { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { COLORS, GRADIENTS } from "../../constants/theme";

export function SplashScreen({ onFinish }: { onFinish: () => void }) {
  useEffect(() => {
    const t = setTimeout(onFinish, 1400);
    return () => clearTimeout(t);
  }, [onFinish]);

  return (
    <LinearGradient colors={["#FAF8FC", "#F3E8FF", "#FCE7F3"]} style={styles.container}>
      <View style={styles.centerBox}>
        <LinearGradient colors={GRADIENTS.hero} style={styles.logoCircle}>
          <Ionicons name="water" size={44} color={COLORS.white} />
        </LinearGradient>
        <Text style={styles.brand}>RitlyProduction</Text>
        <Text style={styles.tagline}>Menstrual Health Supply Chain Platform</Text>
        <View style={styles.govtPill}>
          <Ionicons name="shield-checkmark" size={14} color={COLORS.primary} />
          <Text style={styles.govtPillText}>Government Department Portal</Text>
        </View>
      </View>

      <Text style={styles.footer}>Supply  •  Distribute  •  Educate</Text>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 64,
    paddingHorizontal: 24,
  },
  centerBox: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  logoCircle: {
    width: 88,
    height: 88,
    borderRadius: 44,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: COLORS.primary,
    shadowOpacity: 0.28,
    shadowRadius: 16,
    elevation: 8,
    marginBottom: 20,
  },
  brand: {
    fontSize: 28,
    fontWeight: "900",
    color: COLORS.primaryDark,
    letterSpacing: -0.5,
  },
  tagline: {
    fontSize: 14,
    color: COLORS.textMuted,
    marginTop: 6,
    textAlign: "center",
    fontWeight: "500",
  },
  govtPill: {
    marginTop: 18,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: COLORS.white,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  govtPillText: {
    fontSize: 12,
    fontWeight: "700",
    color: COLORS.primaryDark,
  },
  footer: {
    fontSize: 13,
    fontWeight: "700",
    color: COLORS.textMuted,
    letterSpacing: 0.8,
  },
});

