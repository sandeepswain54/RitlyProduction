import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { COLORS, GRADIENTS, RADIUS, SPACING } from "../../constants/theme";
import { PrimaryButton } from "../../components/UiComponents";

export function WelcomeScreen({ navigation }: { navigation: any }) {
  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <View style={styles.topRow}>
          <View style={styles.langPill}>
            <Ionicons name="globe-outline" size={14} color={COLORS.primaryDark} />
            <Text style={styles.langText}>English</Text>
          </View>
        </View>

        <LinearGradient colors={GRADIENTS.softCard} style={styles.heroCard}>
          <View style={styles.heroIconWrap}>
            <LinearGradient colors={GRADIENTS.hero} style={styles.heroIcon}>
              <Ionicons name="heart" size={38} color={COLORS.white} />
            </LinearGradient>
          </View>
          <Text style={styles.title}>Menstrual Health{"\n"}for All</Text>
          <Text style={styles.subtitle}>
            A connected platform for supply monitoring, field verification, and menstrual health awareness.
          </Text>
        </LinearGradient>

        <View style={styles.actions}>
          <PrimaryButton
            title="Explore Menstrual Health"
            onPress={() => navigation.navigate("PublicAwareness")}
          />
          <Text style={styles.helperText}>
            Learn, read, watch and stay informed (No login required)
          </Text>

          <PrimaryButton
            title="Staff / Partner Login"
            variant="outline"
            onPress={() => navigation.navigate("OrgSelect")}
            style={{ marginTop: 14 }}
          />
          <Text style={styles.helperText}>
            For authorized Government Department officers
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  container: {
    flex: 1,
    padding: SPACING.xl,
    justifyContent: "space-between",
  },
  topRow: {
    alignItems: "flex-end",
  },
  langPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: COLORS.white,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  langText: {
    fontSize: 12,
    fontWeight: "700",
    color: COLORS.primaryDark,
  },
  heroCard: {
    borderRadius: RADIUS.xl,
    padding: 28,
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  heroIconWrap: {
    marginBottom: 18,
  },
  heroIcon: {
    width: 78,
    height: 78,
    borderRadius: 39,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontSize: 26,
    fontWeight: "900",
    color: COLORS.text,
    textAlign: "center",
    lineHeight: 32,
  },
  subtitle: {
    fontSize: 14,
    color: COLORS.textMuted,
    textAlign: "center",
    marginTop: 10,
    lineHeight: 20,
  },
  actions: {
    paddingBottom: 12,
  },
  helperText: {
    fontSize: 12,
    color: COLORS.textMuted,
    textAlign: "center",
    marginTop: 8,
  },
});

