import React, { useState } from "react";
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { COLORS, RADIUS, SPACING } from "../../constants/theme";
import { PrimaryButton } from "../../components/UiComponents";
import { useAuth } from "../../contexts/AuthContext";

export function ForgotPasswordScreen({ navigation }: { navigation: any }) {
  const { sendPasswordReset } = useAuth();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<{ ok: boolean; msg: string } | null>(null);

  const handleReset = async () => {
    if (!email.trim()) {
      setStatus({ ok: false, msg: "Enter your official email address." });
      return;
    }
    setLoading(true);
    setStatus(null);
    try {
      await sendPasswordReset(email);
      setStatus({
        ok: true,
        msg: "Password reset link sent! Check your official email inbox.",
      });
    } catch (err: any) {
      setStatus({
        ok: false,
        msg: err?.message || "Failed to send reset link.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={22} color={COLORS.text} />
        </TouchableOpacity>

        <Text style={styles.title}>Reset Password</Text>
        <Text style={styles.sub}>
          Enter your registered Government Department email address to receive a password reset link.
        </Text>

        {status && (
          <View
            style={[
              styles.alertBox,
              { backgroundColor: status.ok ? COLORS.successSoft : COLORS.dangerSoft },
            ]}
          >
            <Text style={{ color: status.ok ? "#065F46" : "#991B1B", fontSize: 13, fontWeight: "600" }}>
              {status.msg}
            </Text>
          </View>
        )}

        <View style={styles.inputRow}>
          <Ionicons name="mail-outline" size={18} color={COLORS.textMuted} />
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

        <PrimaryButton
          title="Send Reset Link"
          onPress={handleReset}
          loading={loading}
          style={{ marginTop: 18 }}
        />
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
  title: { fontSize: 24, fontWeight: "900", color: COLORS.text },
  sub: { fontSize: 13.5, color: COLORS.textMuted, marginTop: 6, marginBottom: 20, lineHeight: 19 },
  alertBox: { padding: 12, borderRadius: RADIUS.md, marginBottom: 14 },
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
});

