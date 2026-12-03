import React, { useEffect, useRef } from "react";
import { Animated, Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { COLORS, RADIUS, SPACING } from "../../constants/theme";
import { PrimaryButton } from "../../components/UiComponents";

export function WelcomeScreen({ navigation }: { navigation: any }) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(18)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 550, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 550, useNativeDriver: true }),
    ]).start();
  }, [fadeAnim, slideAnim]);

  return (
    <LinearGradient colors={["#FAF8FC", "#F5ECFC", "#FCE7F3"]} style={{ flex: 1 }}>
      <SafeAreaView style={styles.safe}>
        <Animated.View
          style={[
            styles.container,
            { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
          ]}
        >
          {/* Top Brand Header */}
          <View style={styles.topRow}>
            <View style={styles.logoBadge}>
              <Image
                source={require("../../assets/ritly-logo.jpg")}
                style={styles.topLogo}
                resizeMode="contain"
              />
            </View>
            <View style={styles.langPill}>
              <Ionicons name="globe-outline" size={14} color={COLORS.primaryDark} />
              <Text style={styles.langText}>EN • HI • OR</Text>
            </View>
          </View>

          {/* Hero Card */}
          <LinearGradient colors={["#FFFFFF", "#FAF3FF"]} style={styles.heroCard}>
            <View style={styles.heroLogoWrap}>
              <Image
                source={require("../../assets/ritly-logo.jpg")}
                style={styles.heroLogo}
                resizeMode="contain"
              />
            </View>

            <View style={styles.livePill}>
              <Ionicons name="sparkles" size={13} color={COLORS.accent} />
              <Text style={styles.livePillTxt}>Supply • Distribute • Educate</Text>
            </View>

            <Text style={styles.title}>Menstrual Health{"\n"}for All</Text>
            <Text style={styles.subtitle}>
              A connected platform for supply monitoring, real-time field operations, 3D learning games, and multilingual AI guidance.
            </Text>

            {/* Quick Feature Highlights */}
            <View style={styles.featureRow}>
              <TouchableOpacity
                onPress={() => navigation.navigate("LearnAndPlay")}
                style={styles.featureChip}
              >
                <Ionicons name="game-controller-outline" size={15} color={COLORS.primary} />
                <Text style={styles.featureChipTxt}>3D Games</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => navigation.navigate("HumanAICompanion")}
                style={styles.featureChip}
              >
                <Ionicons name="mic-outline" size={15} color={COLORS.accent} />
                <Text style={styles.featureChipTxt}>Riya AI Voice</Text>
              </TouchableOpacity>
            </View>
          </LinearGradient>

          {/* Primary Actions */}
          <View style={styles.actions}>
            <PrimaryButton
              title="Explore Menstrual Health"
              onPress={() => navigation.navigate("PublicAwareness")}
            />
            <Text style={styles.helperText}>
              Learn, play 3D games & talk to Riya AI (No login required)
            </Text>

            <PrimaryButton
              title="Staff / Partner Login"
              variant="outline"
              onPress={() => navigation.navigate("OrgSelect")}
              style={{ marginTop: 14 }}
            />
            <Text style={styles.helperText}>
              For Government, Company, Institution, Warehouse & Logistics staff
            </Text>
          </View>
        </Animated.View>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  container: {
    flex: 1,
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.lg,
    justifyContent: "space-between",
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  logoBadge: {
    backgroundColor: COLORS.white,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  topLogo: {
    width: 118,
    height: 30,
  },
  langPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: COLORS.white,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  langText: {
    fontSize: 11.5,
    fontWeight: "700",
    color: COLORS.primaryDark,
  },
  heroCard: {
    borderRadius: RADIUS.xl,
    padding: 24,
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: COLORS.border,
    shadowColor: COLORS.primary,
    shadowOpacity: 0.12,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 5,
  },
  heroLogoWrap: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 14,
  },
  heroLogo: {
    width: 190,
    height: 54,
  },
  livePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: COLORS.accentSoft,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: RADIUS.full,
    marginBottom: 12,
  },
  livePillTxt: {
    fontSize: 11.5,
    fontWeight: "800",
    color: COLORS.primaryDark,
  },
  title: {
    fontSize: 27,
    fontWeight: "900",
    color: COLORS.text,
    textAlign: "center",
    lineHeight: 33,
  },
  subtitle: {
    fontSize: 13.5,
    color: COLORS.textMuted,
    textAlign: "center",
    marginTop: 10,
    lineHeight: 20,
  },
  featureRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: 16,
  },
  featureChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: COLORS.primarySoft,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADIUS.full,
  },
  featureChipTxt: {
    fontSize: 12,
    fontWeight: "800",
    color: COLORS.primaryDark,
  },
  actions: {
    paddingBottom: 6,
  },
  helperText: {
    fontSize: 11.5,
    color: COLORS.textMuted,
    textAlign: "center",
    marginTop: 7,
    fontWeight: "500",
  },
});
