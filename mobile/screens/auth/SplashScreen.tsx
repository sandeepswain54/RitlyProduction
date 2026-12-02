import React, { useEffect } from "react";
import { Image, StyleSheet, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { COLORS } from "../../constants/theme";

export function SplashScreen({ onFinish }: { onFinish: () => void }) {
  useEffect(() => {
    const t = setTimeout(onFinish, 1400);
    return () => clearTimeout(t);
  }, [onFinish]);

  return (
    <LinearGradient colors={["#FAF8FC", "#F3E8FF", "#FCE7F3"]} style={styles.container}>
      <View style={styles.centerBox}>
        <View style={styles.logoCard}>
          <Image
            source={require("../../assets/ritly-logo.jpg")}
            style={styles.logoImg}
            resizeMode="contain"
          />
        </View>
        <Text style={styles.tagline}>Menstrual Health Supply Chain Platform</Text>
        <View style={styles.govtPill}>
          <Ionicons name="shield-checkmark" size={14} color={COLORS.primary} />
          <Text style={styles.govtPillText}>Unified Partner & Operations App</Text>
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
  logoCard: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    paddingHorizontal: 22,
    paddingVertical: 14,
    shadowColor: COLORS.primary,
    shadowOpacity: 0.16,
    shadowRadius: 14,
    elevation: 6,
    marginBottom: 18,
  },
  logoImg: {
    width: 220,
    height: 68,
  },
  tagline: {
    fontSize: 14,
    color: COLORS.textMuted,
    marginTop: 6,
    textAlign: "center",
    fontWeight: "600",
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
