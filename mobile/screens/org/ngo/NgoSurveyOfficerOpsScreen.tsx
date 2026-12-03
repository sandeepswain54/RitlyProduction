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
import { COLORS, RADIUS, SPACING } from "../../../constants/theme";
import { useAuth } from "../../../contexts/AuthContext";
import { Card, EmptyState, PrimaryButton, StatusBadge } from "../../../components/UiComponents";
import { supabase } from "../../../services/supabase";
import { enqueueOfflineAction, makeIdempotencyKey } from "../../../services/offlineQueue";
import type { OrgMobileDataState } from "../../../hooks/useOrgMobileData";

export function NgoSurveyOfficerOpsScreen({
  data,
  reload,
  route,
}: {
  data: OrgMobileDataState;
  reload: () => Promise<void>;
  route?: any;
}) {
  const { orgEmployee } = useAuth();
  const initialTab = route?.params?.tab || "collect";
  const [tab, setTab] = useState<"collect" | "surveys" | "history">(initialTab);
  const [busy, setBusy] = useState(false);

  const [selectedSurveyId, setSelectedSurveyId] = useState<string | null>(
    data.surveys[0]?.id ?? null
  );
  const [location, setLocation] = useState(orgEmployee?.village || orgEmployee?.assigned_location || "");
  const [accessibility, setAccessibility] = useState<"Easy" | "Moderate" | "Difficult">("Moderate");
  const [availability, setAvailability] = useState<"Available" | "Irregular" | "Shortage">("Available");
  const [awarenessLevel, setAwarenessLevel] = useState<"High" | "Moderate" | "Low">("Moderate");
  const [barriers, setBarriers] = useState("");
  const [feedbackText, setFeedbackText] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(true);

  const handleSubmitResponse = async () => {
    if (!orgEmployee) return;
    if (!location.trim()) {
      Alert.alert("Validation Error", "Enter community or village location.");
      return;
    }

    setBusy(true);
    const idempotencyKey = makeIdempotencyKey("ngo-surv");
    const payload = {
      survey_id: selectedSurveyId,
      org_id: orgEmployee.org_id,
      employee_id: orgEmployee.id,
      employee_name: orgEmployee.full_name,
      location: location.trim(),
      product_accessibility: accessibility,
      product_availability: availability,
      awareness_level: awarenessLevel,
      reported_barriers: barriers.trim(),
      feedback_text: feedbackText.trim(),
      is_anonymous: isAnonymous,
      idempotency_key: idempotencyKey,
    };

    try {
      const { error } = await supabase.from("survey_responses").insert(payload);
      if (error) throw error;

      await supabase.from("notifications").insert({
        recipient_org_id: orgEmployee.org_id,
        recipient_role: "ngo",
        title: "Survey Response Submitted",
        message: `${orgEmployee.full_name} submitted a community assessment for ${location.trim()}.`,
        target_tab: "reports",
        actor_name: orgEmployee.full_name,
      });

      setBarriers("");
      setFeedbackText("");
      await reload();
      Alert.alert("Submitted", "Survey response synced to NGO Analytics.");
    } catch {
      await enqueueOfflineAction(
        orgEmployee.org_id,
        orgEmployee.id,
        "survey_response",
        `Survey: ${location.trim()}`,
        payload
      );
      setBarriers("");
      setFeedbackText("");
      Alert.alert("Saved Offline", "Survey response saved locally and will sync when online.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <View style={styles.tabRow}>
        {[
          { key: "collect", label: "Collect Survey" },
          { key: "surveys", label: "Assigned" },
          { key: "history", label: "History" },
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
        {tab === "collect" && (
          <Card>
            <Text style={styles.heading}>Community Assessment Form</Text>
            <Text style={styles.label}>Village / Ward / Community *</Text>
            <TextInput
              value={location}
              onChangeText={setLocation}
              placeholder="e.g. Ward 7, Anandpur"
              style={styles.input}
            />

            <Text style={styles.label}>Menstrual Product Accessibility</Text>
            <View style={styles.chipRow}>
              {(["Easy", "Moderate", "Difficult"] as const).map((v) => (
                <TouchableOpacity
                  key={v}
                  onPress={() => setAccessibility(v)}
                  style={[styles.chip, accessibility === v && styles.chipActive]}
                >
                  <Text style={[styles.chipText, accessibility === v && styles.chipTextActive]}>
                    {v}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.label}>Product Availability</Text>
            <View style={styles.chipRow}>
              {(["Available", "Irregular", "Shortage"] as const).map((v) => (
                <TouchableOpacity
                  key={v}
                  onPress={() => setAvailability(v)}
                  style={[styles.chip, availability === v && styles.chipActive]}
                >
                  <Text style={[styles.chipText, availability === v && styles.chipTextActive]}>
                    {v}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.label}>Community Awareness Level</Text>
            <View style={styles.chipRow}>
              {(["High", "Moderate", "Low"] as const).map((v) => (
                <TouchableOpacity
                  key={v}
                  onPress={() => setAwarenessLevel(v)}
                  style={[styles.chip, awarenessLevel === v && styles.chipActive]}
                >
                  <Text style={[styles.chipText, awarenessLevel === v && styles.chipTextActive]}>
                    {v}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.label}>Reported Barriers</Text>
            <TextInput
              value={barriers}
              onChangeText={setBarriers}
              placeholder="Cost, distance, stigma, disposal facilities..."
              style={styles.input}
            />

            <Text style={styles.label}>Beneficiary Feedback</Text>
            <TextInput
              value={feedbackText}
              onChangeText={setFeedbackText}
              placeholder="Suggestions or community needs..."
              multiline
              style={[styles.input, { minHeight: 68 }]}
            />

            <View style={styles.consentRow}>
              <Switch value={isAnonymous} onValueChange={setIsAnonymous} />
              <Text style={styles.consentText}>
                Record as anonymous response (protects respondent privacy).
              </Text>
            </View>

            <PrimaryButton
              title={busy ? "Submitting..." : "Submit Survey Response"}
              onPress={handleSubmitResponse}
              disabled={busy}
              style={{ marginTop: 14 }}
            />
          </Card>
        )}

        {tab === "surveys" && (
          <View style={{ gap: 10 }}>
            <Text style={styles.heading}>Assigned Surveys ({data.surveys.length})</Text>
            {data.surveys.length === 0 ? (
              <EmptyState
                icon="clipboard-outline"
                title="No assigned surveys"
                subtitle="You can still collect community assessments in the Collect Survey tab."
              />
            ) : (
              data.surveys.map((s) => (
                <Card key={s.id}>
                  <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                    <Text style={styles.rowTitle}>{s.title}</Text>
                    <StatusBadge label={s.status} />
                  </View>
                  <Text style={styles.rowSub}>
                    {s.survey_code} • Area: {s.target_area || "All"}
                  </Text>
                  <PrimaryButton
                    title="Fill This Survey"
                    variant="outline"
                    onPress={() => {
                      setSelectedSurveyId(s.id);
                      if (s.target_area) setLocation(s.target_area);
                      setTab("collect");
                    }}
                    style={{ marginTop: 10 }}
                  />
                </Card>
              ))
            )}
          </View>
        )}

        {tab === "history" && (
          <View style={{ gap: 10 }}>
            <Text style={styles.heading}>
              Submitted Responses ({data.surveyResponses.length})
            </Text>
            {data.surveyResponses.map((r) => (
              <Card key={r.id}>
                <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                  <Text style={styles.rowTitle}>{r.location}</Text>
                  <StatusBadge label={r.product_availability} />
                </View>
                <Text style={styles.rowSub}>
                  Access: {r.product_accessibility} • Awareness: {r.awareness_level}
                </Text>
                {r.reported_barriers ? (
                  <Text style={styles.note}>Barriers: {r.reported_barriers}</Text>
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
  chipRow: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: 4 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.white,
  },
  chipActive: { backgroundColor: COLORS.primarySoft, borderColor: COLORS.primary },
  chipText: { fontSize: 12, fontWeight: "600", color: COLORS.textMuted },
  chipTextActive: { color: COLORS.primaryDark, fontWeight: "700" },
  consentRow: { flexDirection: "row", alignItems: "center", gap: 10, marginTop: 12 },
  consentText: { flex: 1, fontSize: 12, color: COLORS.textMuted },
  rowTitle: { fontSize: 14, fontWeight: "700", color: COLORS.text },
  rowSub: { fontSize: 12, color: COLORS.textMuted, marginTop: 3 },
  note: { fontSize: 12, color: COLORS.textLight, marginTop: 4 },
});

