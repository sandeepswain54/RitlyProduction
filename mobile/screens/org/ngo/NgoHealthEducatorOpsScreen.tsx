import React, { useState } from "react";
import {
  Alert,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import * as ImagePicker from "expo-image-picker";
import { Ionicons } from "@expo/vector-icons";
import { COLORS, RADIUS, SPACING } from "../../../constants/theme";
import { useAuth } from "../../../contexts/AuthContext";
import { Card, PrimaryButton, StatusBadge } from "../../../components/UiComponents";
import { supabase } from "../../../services/supabase";
import { uploadEvidencePhoto } from "../../../services/storage";
import { enqueueOfflineAction, makeIdempotencyKey } from "../../../services/offlineQueue";
import type { OrgMobileDataState } from "../../../hooks/useOrgMobileData";

const IEC_LIBRARY = [
  { title: "Menstrual Cycle Basics Flipbook", format: "PDF / Poster • EN, HI, OR" },
  { title: "Reusable Cloth Pad Care Guide", format: "Illustrated Chart • EN, HI, OR" },
  { title: "Myths vs Facts Community Deck", format: "Audio-Visual Guide • EN, HI, OR" },
  { title: "Safe Pad Disposal Poster", format: "School & Anganwadi Poster" },
];

export function NgoHealthEducatorOpsScreen({
  data,
  reload,
  route,
}: {
  data: OrgMobileDataState;
  reload: () => Promise<void>;
  route?: any;
}) {
  const { orgEmployee } = useAuth();
  const initialTab = route?.params?.tab || "session";
  const [tab, setTab] = useState<"session" | "iec" | "history">(initialTab);
  const [busy, setBusy] = useState(false);

  const [topic, setTopic] = useState("Menstrual Hygiene & Reusable Pad Care");
  const [location, setLocation] = useState(orgEmployee?.assigned_location || "");
  const [attendance, setAttendance] = useState("45");
  const [iecShared, setIecShared] = useState("Menstrual Cycle Flipbook & Hygiene Pamphlets");
  const [feedback, setFeedback] = useState("");
  const [consentGiven, setConsentGiven] = useState(true);
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [photoBase64, setPhotoBase64] = useState<string | null>(null);

  const pickPhoto = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      base64: true,
      quality: 0.6,
    });
    if (!res.canceled && res.assets[0]) {
      setPhotoUri(res.assets[0].uri);
      setPhotoBase64(res.assets[0].base64 ?? null);
    }
  };

  const handleSubmitSession = async () => {
    if (!orgEmployee) return;
    const count = Number(attendance);
    if (!topic.trim() || !location.trim() || !Number.isFinite(count) || count <= 0) {
      Alert.alert("Validation Error", "Enter topic, location, and valid attendance count.");
      return;
    }
    if (photoUri && !consentGiven) {
      Alert.alert("Consent Required", "Confirm participant consent before uploading session photos.");
      return;
    }

    setBusy(true);
    const idempotencyKey = makeIdempotencyKey("ngo-sess");
    let photoUrl = "";
    try {
      if (photoUri) {
        photoUrl = await uploadEvidencePhoto(photoUri, "org-evidence", orgEmployee.id, photoBase64);
      }

      const payload = {
        session_code: `AW-NGO-${Date.now().toString().slice(-6)}`,
        org_id: orgEmployee.org_id,
        org_type: orgEmployee.org_type,
        employee_id: orgEmployee.id,
        employee_name: orgEmployee.full_name,
        topic: topic.trim(),
        location: location.trim(),
        session_date: new Date().toISOString().slice(0, 10),
        attendance_count: count,
        iec_materials_shared: iecShared.trim(),
        photo_url: photoUrl,
        consent_given: consentGiven,
        feedback_summary: feedback.trim(),
        status: "Completed",
        idempotency_key: idempotencyKey,
      };

      const { data: created, error } = await supabase
        .from("awareness_sessions")
        .insert(payload)
        .select()
        .single();
      if (error) throw error;

      if (created?.id) {
        await supabase.from("session_attendance").insert({
          session_id: created.id,
          org_id: orgEmployee.org_id,
          participant_group: "Community Participants",
          attendee_count: count,
          notes: feedback.trim(),
        });
      }

      await supabase.from("notifications").insert({
        recipient_org_id: orgEmployee.org_id,
        recipient_role: orgEmployee.org_type,
        title: "Awareness Session Completed",
        message: `${orgEmployee.full_name} conducted "${topic.trim()}" at ${location.trim()} (${count} attendees).`,
        target_tab: "outreach",
        actor_name: orgEmployee.full_name,
      });

      setFeedback("");
      setPhotoUri(null);
      setPhotoBase64(null);
      await reload();
      Alert.alert("Submitted", "Awareness session & attendance recorded.");
    } catch {
      await enqueueOfflineAction(
        orgEmployee.org_id,
        orgEmployee.id,
        "awareness_session",
        `Session: ${topic.trim()}`,
        {
          session_code: `AW-NGO-${Date.now().toString().slice(-6)}`,
          org_id: orgEmployee.org_id,
          org_type: orgEmployee.org_type,
          employee_id: orgEmployee.id,
          employee_name: orgEmployee.full_name,
          topic: topic.trim(),
          location: location.trim(),
          session_date: new Date().toISOString().slice(0, 10),
          attendance_count: count,
          iec_materials_shared: iecShared.trim(),
          photo_url: photoUrl,
          consent_given: consentGiven,
          feedback_summary: feedback.trim(),
          status: "Completed",
          idempotency_key: idempotencyKey,
        }
      );
      Alert.alert("Saved Offline", "Session queued offline and will sync automatically.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <View style={styles.tabRow}>
        {[
          { key: "session", label: "Conduct Session" },
          { key: "iec", label: "IEC Materials" },
          { key: "history", label: "Completed" },
        ].map((t) => (
          <TouchableOpacity
            key={t.key}
            onPress={() => setTab(t.key as any)}
            style={[styles.tabBtn, tab === t.key && styles.tabBtnActive]}
          >
            <Text style={[styles.tabText, tab === t.key && styles.tabTextActive]}>
              {t.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView contentContainerStyle={styles.container}>
        {tab === "session" && (
          <Card>
            <Text style={styles.heading}>Record Awareness Session</Text>
            <Text style={styles.label}>Session Topic *</Text>
            <TextInput value={topic} onChangeText={setTopic} style={styles.input} />
            <Text style={styles.label}>Location / School / Community *</Text>
            <TextInput
              value={location}
              onChangeText={setLocation}
              placeholder="e.g. Govt. School, Ward 4"
              style={styles.input}
            />
            <Text style={styles.label}>Attendance Count *</Text>
            <TextInput
              value={attendance}
              onChangeText={setAttendance}
              keyboardType="numeric"
              style={styles.input}
            />
            <Text style={styles.label}>IEC Materials Shared</Text>
            <TextInput value={iecShared} onChangeText={setIecShared} style={styles.input} />
            <Text style={styles.label}>Anonymous Community Feedback</Text>
            <TextInput
              value={feedback}
              onChangeText={setFeedback}
              placeholder="Questions raised, feedback or barriers noted..."
              multiline
              style={[styles.input, { minHeight: 68 }]}
            />

            <TouchableOpacity onPress={pickPhoto} style={styles.photoBtn}>
              <Ionicons name="camera-outline" size={18} color={COLORS.primary} />
              <Text style={styles.photoBtnText}>
                {photoUri ? "Session Photo Attached ✓" : "Upload Session Photo (Optional)"}
              </Text>
            </TouchableOpacity>

            <View style={styles.consentRow}>
              <Switch value={consentGiven} onValueChange={setConsentGiven} />
              <Text style={styles.consentText}>
                Participant consent confirmed for photo & anonymous feedback.
              </Text>
            </View>

            <PrimaryButton
              title={busy ? "Submitting..." : "Submit Session Report"}
              onPress={handleSubmitSession}
              disabled={busy}
              style={{ marginTop: 14 }}
            />
          </Card>
        )}

        {tab === "iec" && (
          <View style={{ gap: 10 }}>
            <Text style={styles.heading}>Approved IEC Materials</Text>
            {IEC_LIBRARY.map((m) => (
              <Card key={m.title}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
                  <View style={styles.iecIcon}>
                    <Ionicons name="document-text" size={20} color={COLORS.primary} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.rowTitle}>{m.title}</Text>
                    <Text style={styles.rowSub}>{m.format}</Text>
                  </View>
                  <TouchableOpacity
                    onPress={() => {
                      setIecShared(m.title);
                      setTab("session");
                    }}
                    style={styles.useBtn}
                  >
                    <Text style={styles.useBtnText}>Use</Text>
                  </TouchableOpacity>
                </View>
              </Card>
            ))}
          </View>
        )}

        {tab === "history" && (
          <View style={{ gap: 10 }}>
            <Text style={styles.heading}>
              Awareness Sessions ({data.awarenessSessions.length})
            </Text>
            {data.awarenessSessions.map((s) => (
              <Card key={s.id}>
                <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                  <Text style={styles.rowTitle}>{s.topic}</Text>
                  <StatusBadge label={s.status} />
                </View>
                <Text style={styles.rowSub}>
                  {s.location} • {s.attendance_count} attendees • {s.session_date}
                </Text>
                {s.feedback_summary ? (
                  <Text style={styles.feedbackNote}>Feedback: {s.feedback_summary}</Text>
                ) : null}
              </Card>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  tabRow: {
    flexDirection: "row",
    paddingHorizontal: SPACING.md,
    paddingVertical: 10,
    gap: 8,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.cardMuted,
    alignItems: "center",
  },
  tabBtnActive: { backgroundColor: COLORS.primary },
  tabText: { fontSize: 12, fontWeight: "700", color: COLORS.textMuted },
  tabTextActive: { color: COLORS.white },
  container: { padding: SPACING.md, paddingBottom: 30 },
  heading: { fontSize: 17, fontWeight: "800", color: COLORS.text, marginBottom: 10 },
  label: { fontSize: 12, fontWeight: "700", color: COLORS.textMuted, marginTop: 10, marginBottom: 4 },
  input: {
    backgroundColor: COLORS.bg,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: COLORS.text,
  },
  photoBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 12,
    padding: 12,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.primarySoft,
    borderWidth: 1,
    borderColor: COLORS.primaryLight,
  },
  photoBtnText: { fontSize: 13, fontWeight: "700", color: COLORS.primaryDark },
  consentRow: { flexDirection: "row", alignItems: "center", gap: 10, marginTop: 12 },
  consentText: { flex: 1, fontSize: 12, color: COLORS.textMuted },
  iecIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: COLORS.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  useBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
  },
  useBtnText: { color: "#fff", fontSize: 12, fontWeight: "700" },
  rowTitle: { fontSize: 14, fontWeight: "700", color: COLORS.text, flex: 1, marginRight: 8 },
  rowSub: { fontSize: 12, color: COLORS.textMuted, marginTop: 3 },
  feedbackNote: { fontSize: 12, color: COLORS.textLight, marginTop: 5 },
});

