import React, { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform, 
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { COLORS, GRADIENTS, RADIUS, SPACING } from "../../constants/theme";
import { PrimaryButton } from "../../components/UiComponents";
import { useAuth } from "../../contexts/AuthContext";

export function LoginScreen({ navigation }: { navigation: any }) {
  const { signIn, selectedOrg, selectedUiRole } = useAuth();
  const orgLabels: Record<string, string> = {
    government: "Government Department",
    company: "Company / Manufacturer",
    institution: "Educational Institution",
    warehouse: "Warehouse",
    logistics: "Logistic Partner",
  };
  const orgLabel = orgLabels[selectedOrg || "government"] || "Organization";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async () => {
    if (!email.trim() || !password) {
      setError("Please enter your official email and password.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      await signIn(email, password);
      // RootNavigator automatically switches to Role Dashboard once employee is verified
    } catch (err: any) {
      setError(err?.message || "Invalid credentials or inactive employee account.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Ionicons name="chevron-back" size={22} color={COLORS.text} />
          </TouchableOpacity>

          <View style={styles.brandBox}>
            <LinearGradient colors={GRADIENTS.hero} style={styles.dropIcon}>
              <Ionicons name="water" size={30} color={COLORS.white} />
            </LinearGradient>
            <Text style={styles.brandTitle}>RitlyProduction</Text>
            <Text style={styles.loginTitle}>Login</Text>
            <Text style={styles.loginSub}>
              Sign in to your {orgLabel} account
              {selectedUiRole ? ` (${selectedUiRole})` : ""}
            </Text>
          </View>

          {error ? (
            <View style={styles.errorBox}>
              <Ionicons name="alert-circle" size={18} color={COLORS.danger} />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          <View style={styles.inputGroup}>
            <View style={styles.inputRow}>
              <Ionicons name="person-outline" size={18} color={COLORS.textMuted} />
              <TextInput
                value={email}
                onChangeText={setEmail}
                placeholder="Official Email"
                placeholderTextColor={COLORS.textLight}
                autoCapitalize="none"
                keyboardType="email-address"
                style={styles.input}
              />
            </View>

            <View style={styles.inputRow}>
              <Ionicons name="lock-closed-outline" size={18} color={COLORS.textMuted} />
              <TextInput
                value={password}
                onChangeText={setPassword}
                placeholder="Password"
                placeholderTextColor={COLORS.textLight}
                secureTextEntry={!showPass}
                style={styles.input}
              />
              <TouchableOpacity onPress={() => setShowPass((v) => !v)}>
                <Ionicons
                  name={showPass ? "eye-off-outline" : "eye-outline"}
                  size={19}
                  color={COLORS.textMuted}
                />
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              onPress={() => navigation.navigate("ForgotPassword")}
              style={{ alignSelf: "flex-end" }}
            >
              <Text style={styles.forgotLink}>Forgot Password?</Text>
            </TouchableOpacity>
          </View>

          <PrimaryButton
            title="Login"
            onPress={handleLogin}
            loading={loading}
            style={{ marginTop: 22 }}
          />

          <View style={styles.securityNote}>
            <Ionicons name="shield-checkmark-outline" size={16} color={COLORS.primary} />
            <Text style={styles.securityText}>
              Your actual organization, role, and permissions are verified from the Employee Directory after login.
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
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
  brandBox: { alignItems: "center", marginTop: 18, marginBottom: 24 },
  dropIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  brandTitle: { fontSize: 16, fontWeight: "800", color: COLORS.primaryDark },
  loginTitle: { fontSize: 26, fontWeight: "900", color: COLORS.text, marginTop: 8 },
  loginSub: {
    fontSize: 13,
    color: COLORS.textMuted,
    textAlign: "center",
    marginTop: 4,
  },
  errorBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: COLORS.dangerSoft,
    padding: 12,
    borderRadius: RADIUS.md,
    marginBottom: 16,
  },
  errorText: { flex: 1, fontSize: 12.5, color: "#991B1B", fontWeight: "600" },
  inputGroup: { gap: 14 },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: 14,
    height: 50,
    gap: 10,
  },
  input: { flex: 1, fontSize: 14.5, color: COLORS.text },
  forgotLink: { fontSize: 13, fontWeight: "700", color: COLORS.primary },
  securityNote: {
    marginTop: 24,
    flexDirection: "row",
    gap: 8,
    backgroundColor: COLORS.primarySoft,
    padding: 12,
    borderRadius: RADIUS.md,
    alignItems: "center",
  },
  securityText: { flex: 1, fontSize: 12, color: COLORS.primaryDark, lineHeight: 17 },
});

