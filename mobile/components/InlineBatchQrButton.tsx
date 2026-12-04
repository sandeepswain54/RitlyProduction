import React, { useEffect, useState } from "react";
import {
  Alert,
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { CameraView, useCameraPermissions } from "expo-camera";
import { Ionicons } from "@expo/vector-icons";
import { COLORS, RADIUS, SPACING } from "../constants/theme";
import { supabase } from "../services/supabase";
import { PrimaryButton } from "./UiComponents";

export interface VerifiedBatchInfo {
  id: string;
  batch_no: string;
  product_name: string;
  quantity: number;
  available_qty: number;
  expiry_date: string;
  quality_status: string;
  qr_token?: string;
}

export function InlineBatchQrButton({
  expectedBatchNo,
  label = "Scan Batch QR to Verify",
  onVerified,
}: {
  expectedBatchNo?: string;
  label?: string;
  onVerified: (batch: VerifiedBatchInfo) => void;
}) {
  const [open, setOpen] = useState(false);
  const [permission, requestPermission] = useCameraPermissions();
  const [manualInput, setManualInput] = useState(expectedBatchNo || "");
  const [verifiedBatch, setVerifiedBatch] = useState<VerifiedBatchInfo | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (open && !permission) {
      void requestPermission();
    }
  }, [open, permission, requestPermission]);

  const extractToken = (raw: string) => {
    const trimmed = raw.trim();
    if (trimmed.includes("/verify/batch/")) {
      return trimmed.split("/verify/batch/").pop()?.split("?")[0] || trimmed;
    }
    return trimmed;
  };

  const verifyCode = async (raw: string) => {
    const token = extractToken(raw);
    if (!token || busy) return;
    setBusy(true);
    try {
      const { data: b, error } = await supabase
        .from("batches")
        .select("id, batch_no, product_name, quantity, available_qty, expiry_date, quality_status, qr_token")
        .or(`qr_token.eq.${token},batch_no.eq.${token}`)
        .maybeSingle();

      if (error) throw error;
      if (!b) {
        Alert.alert("Invalid QR", "No registered production batch matches this QR code.");
        return;
      }

      if (expectedBatchNo && b.batch_no !== expectedBatchNo) {
        Alert.alert(
          "Batch Mismatch",
          `Scanned ${b.batch_no}, expected ${expectedBatchNo}. Please verify the correct batch label.`
        );
        return;
      }

      const isExpired = b.expiry_date && new Date(b.expiry_date) <= new Date();
      if (b.quality_status === "Rejected" || isExpired) {
        Alert.alert(
          "Batch Flagged",
          `Batch ${b.batch_no} is ${b.quality_status === "Rejected" ? "Rejected" : `Expired (${b.expiry_date})`}.`
        );
      }

      setVerifiedBatch(b as VerifiedBatchInfo);
      onVerified(b as VerifiedBatchInfo);
      setOpen(false);
    } catch (err: any) {
      Alert.alert("QR Error", err?.message || "Could not verify QR.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <TouchableOpacity
        onPress={() => {
          setManualInput(expectedBatchNo || "");
          setOpen(true);
        }}
        activeOpacity={0.85}
        style={[styles.btn, verifiedBatch && styles.btnVerified]}
      >
        <Ionicons
          name={verifiedBatch ? "checkmark-circle" : "qr-code-outline"}
          size={18}
          color={verifiedBatch ? "#15803D" : COLORS.primaryDark}
        />
        <Text style={[styles.btnText, verifiedBatch && { color: "#15803D" }]}>
          {verifiedBatch
            ? `QR Verified: ${verifiedBatch.batch_no} (${verifiedBatch.product_name})`
            : label}
        </Text>
      </TouchableOpacity>

      <Modal visible={open} animationType="slide" onRequestClose={() => setOpen(false)}>
        <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
          <View style={styles.header}>
            <TouchableOpacity onPress={() => setOpen(false)} style={styles.closeBtn}>
              <Ionicons name="close" size={20} color={COLORS.text} />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Scan Batch QR</Text>
            <View style={{ width: 36 }} />
          </View>

          <View style={styles.body}>
            <View style={styles.cameraBox}>
              {permission?.granted ? (
                <CameraView
                  style={{ flex: 1 }}
                  facing="back"
                  barcodeScannerSettings={{ barcodeTypes: ["qr"] }}
                  onBarcodeScanned={(res) => {
                    if (res?.data && !busy) {
                      void verifyCode(res.data);
                    }
                  }}
                />
              ) : (
                <View style={styles.permBox}>
                  <Ionicons name="camera-outline" size={34} color={COLORS.primary} />
                  <Text style={styles.permText}>
                    Grant camera permission to scan Batch QR labels.
                  </Text>
                  <PrimaryButton
                    title="Allow Camera"
                    onPress={requestPermission}
                    style={{ marginTop: 10 }}
                  />
                </View>
              )}
            </View>

            <Text style={styles.label}>Or Enter Batch No / QR Token</Text>
            <TextInput
              value={manualInput}
              onChangeText={setManualInput}
              placeholder="e.g. B-2026-1001"
              style={styles.input}
            />
            <PrimaryButton
              title={busy ? "Verifying..." : "Verify Batch Details"}
              onPress={() => void verifyCode(manualInput)}
              disabled={busy || !manualInput.trim()}
              style={{ marginTop: 12 }}
            />
          </View>
        </SafeAreaView>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  btn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 11,
    paddingHorizontal: 14,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.primarySoft,
    borderWidth: 1,
    borderColor: COLORS.primaryLight,
    marginBottom: 12,
  },
  btnVerified: {
    backgroundColor: "#DCFCE7",
    borderColor: "#86EFAC",
  },
  btnText: { fontSize: 13, fontWeight: "700", color: COLORS.primaryDark },
  safe: { flex: 1, backgroundColor: COLORS.bg },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: SPACING.md,
    paddingVertical: 12,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.cardMuted,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: { fontSize: 16, fontWeight: "800", color: COLORS.text },
  body: { padding: SPACING.md, flex: 1 },
  cameraBox: {
    height: 260,
    borderRadius: RADIUS.lg,
    overflow: "hidden",
    backgroundColor: "#000",
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 16,
  },
  permBox: {
    flex: 1,
    backgroundColor: COLORS.white,
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  permText: { fontSize: 13, color: COLORS.textMuted, textAlign: "center", marginTop: 8 },
  label: { fontSize: 12, fontWeight: "700", color: COLORS.textMuted, marginBottom: 6 },
  input: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: COLORS.text,
  },
});

