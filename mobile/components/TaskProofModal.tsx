import React, { useState } from "react";
import {
  Alert,
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import * as ImagePicker from "expo-image-picker";
import { Ionicons } from "@expo/vector-icons";
import { COLORS, RADIUS, SPACING } from "../constants/theme";
import { PrimaryButton } from "./UiComponents";
import { uploadEvidencePhoto } from "../services/storage";
import { supabase } from "../services/supabase";

export function TaskProofModal({
  task,
  employeeId,
  employeeName,
  orgId,
  orgType,
  onClose,
  onSubmitted,
}: {
  task: any | null;
  employeeId: string;
  employeeName: string;
  orgId: string;
  orgType: string;
  onClose: () => void;
  onSubmitted: () => Promise<void>;
}) {
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [photoBase64, setPhotoBase64] = useState<string | null>(null);
  const [capturedAt, setCapturedAt] = useState<string | null>(null);
  const [notes, setNotes] = useState("");
  const [busy, setBusy] = useState(false);

  const pickFromCamera = async () => {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      Alert.alert("Permission Needed", "Camera permission is required to capture task proof.");
      return;
    }
    const res = await ImagePicker.launchCameraAsync({
      mediaTypes: ["images"],
      base64: true,
      quality: 0.65,
    });
    if (!res.canceled && res.assets[0]) {
      setPhotoUri(res.assets[0].uri);
      setPhotoBase64(res.assets[0].base64 ?? null);
      setCapturedAt(new Date().toISOString());
    }
  };

  const pickFromGallery = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      base64: true,
      quality: 0.65,
    });
    if (!res.canceled && res.assets[0]) {
      setPhotoUri(res.assets[0].uri);
      setPhotoBase64(res.assets[0].base64 ?? null);
      setCapturedAt(new Date().toISOString());
    }
  };

  const handleSubmit = async () => {
    if (!task) return;
    if (!photoUri) {
      Alert.alert(
        "Photo Proof Required",
        "Please click or upload a photo showing that the task has been completed."
      );
      return;
    }

    setBusy(true);
    try {
      const proofUrl = await uploadEvidencePhoto(
        photoUri,
        "org-evidence",
        employeeId,
        photoBase64
      );
      const submittedAt = capturedAt || new Date().toISOString();

      const { error } = await supabase
        .from("org_operational_tasks")
        .update({
          status: "Completed",
          proof_photo_url: proofUrl,
          proof_submitted_at: submittedAt,
          proof_notes: notes.trim(),
        })
        .eq("id", task.id);

      if (error) throw error;

      await supabase.from("notifications").insert({
        recipient_org_id: orgId,
        recipient_role: orgType,
        title: `Task Completed with Photo: ${task.task_code}`,
        message: `${employeeName} completed "${task.title}" and uploaded photo proof for AI verification.`,
        target_tab: orgType === "ngo" || orgType === "healthcare" ? "mobile_ops" : "dashboard",
        actor_name: employeeName,
      });

      setPhotoUri(null);
      setPhotoBase64(null);
      setCapturedAt(null);
      setNotes("");
      await onSubmitted();
      onClose();
      Alert.alert(
        "Task Completed",
        "Photo proof uploaded with timestamp and sent to the Web Portal for Gemini AI verification."
      );
    } catch (err: any) {
      Alert.alert("Upload Failed", err?.message || "Could not submit task proof.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal visible={!!task} animationType="slide" onRequestClose={onClose}>
      <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
            <Ionicons name="close" size={20} color={COLORS.text} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Submit Task Proof</Text>
          <View style={{ width: 36 }} />
        </View>

        {task && (
          <ScrollView contentContainerStyle={styles.body}>
            <View style={styles.taskCard}>
              <Text style={styles.taskCode}>{task.task_code}</Text>
              <Text style={styles.taskTitle}>{task.title}</Text>
              <Text style={styles.taskSub}>
                {task.task_type} • {task.location || "Assigned Area"}
              </Text>
              {task.instructions ? (
                <Text style={styles.taskInstructions}>{task.instructions}</Text>
              ) : null}
            </View>

            <Text style={styles.sectionLabel}>
              1. Capture or Upload Proof Photo *
            </Text>
            <View style={styles.btnRow}>
              <TouchableOpacity onPress={pickFromCamera} style={styles.captureBtn}>
                <Ionicons name="camera" size={20} color="#fff" />
                <Text style={styles.captureBtnText}>Click Photo</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={pickFromGallery} style={styles.galleryBtn}>
                <Ionicons name="image-outline" size={20} color={COLORS.primaryDark} />
                <Text style={styles.galleryBtnText}>Upload Image</Text>
              </TouchableOpacity>
            </View>

            {photoUri && (
              <View style={styles.previewWrap}>
                <Image source={{ uri: photoUri }} style={styles.previewImg} />
                <View style={styles.timestampBar}>
                  <Ionicons name="time-outline" size={14} color="#fff" />
                  <Text style={styles.timestampText}>
                    Captured:{" "}
                    {capturedAt
                      ? new Date(capturedAt).toLocaleString("en-IN", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })
                      : "Now"}
                  </Text>
                </View>
              </View>
            )}

            <Text style={styles.sectionLabel}>2. Completion Remarks (Optional)</Text>
            <TextInput
              value={notes}
              onChangeText={setNotes}
              placeholder="Describe what was completed on site..."
              multiline
              style={styles.input}
            />

            <PrimaryButton
              title={busy ? "Uploading Proof..." : "Submit Proof & Mark Completed"}
              onPress={handleSubmit}
              disabled={busy || !photoUri}
              style={{ marginTop: 18 }}
            />
          </ScrollView>
        )}
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: SPACING.md,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    backgroundColor: COLORS.white,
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
  body: { padding: SPACING.md, paddingBottom: 30 },
  taskCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 16,
  },
  taskCode: { fontSize: 11, fontWeight: "800", color: COLORS.primary },
  taskTitle: { fontSize: 16, fontWeight: "800", color: COLORS.text, marginTop: 2 },
  taskSub: { fontSize: 12.5, color: COLORS.textMuted, marginTop: 4 },
  taskInstructions: { fontSize: 12.5, color: COLORS.text, marginTop: 8, lineHeight: 18 },
  sectionLabel: {
    fontSize: 13,
    fontWeight: "800",
    color: COLORS.text,
    marginTop: 8,
    marginBottom: 8,
  },
  btnRow: { flexDirection: "row", gap: 10 },
  captureBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: COLORS.primary,
    paddingVertical: 13,
    borderRadius: RADIUS.md,
  },
  captureBtnText: { color: "#fff", fontSize: 13.5, fontWeight: "700" },
  galleryBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: COLORS.primarySoft,
    borderWidth: 1,
    borderColor: COLORS.primaryLight,
    paddingVertical: 13,
    borderRadius: RADIUS.md,
  },
  galleryBtnText: { color: COLORS.primaryDark, fontSize: 13.5, fontWeight: "700" },
  previewWrap: {
    marginTop: 14,
    borderRadius: RADIUS.lg,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: "#000",
  },
  previewImg: { width: "100%", height: 220, resizeMode: "cover" },
  timestampBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(30,22,51,0.88)",
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  timestampText: { color: "#fff", fontSize: 12, fontWeight: "700" },
  input: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    minHeight: 74,
    fontSize: 14,
    color: COLORS.text,
    textAlignVertical: "top",
  },
});

