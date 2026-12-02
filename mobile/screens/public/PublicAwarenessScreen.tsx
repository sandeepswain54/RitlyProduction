import React, { useEffect, useMemo, useState } from "react";
import {
  Modal, 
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
import { supabase } from "../../services/supabase";
import type { AwarenessContent, OrganizationItem } from "../../types/mobile";
import { Card, PrimaryButton } from "../../components/UiComponents";

const TOPICS = [
  { key: "Basics", label: "Learn the Basics", icon: "book-outline" as const, tint: "#7E22CE" },
  { key: "Hygiene", label: "Hygiene & Care", icon: "water-outline" as const, tint: "#EC4899" },
  { key: "Products", label: "Products & Use", icon: "bandage-outline" as const, tint: "#8B5CF6" },
  { key: "Myths", label: "Myths & Facts", icon: "shield-checkmark-outline" as const, tint: "#10B981" },
  { key: "Videos", label: "Health Guides", icon: "play-circle-outline" as const, tint: "#3B82F6" },
  { key: "Quiz", label: "Awareness Quiz", icon: "trophy-outline" as const, tint: "#F59E0B" },
];

const CURATED_FALLBACK: AwarenessContent[] = [
  {
    id: "curated-1",
    title: "Understanding Your Menstrual Cycle",
    category: "Basics",
    language: "English",
    summary: "A simple guide to the 28-day menstrual cycle, ovulation, and healthy period signs.",
    body: "A normal menstrual cycle lasts between 21 and 35 days. Tracking your cycle helps you prepare with clean sanitary products and notice any irregularities early.",
    media_url: null,
    is_published: true,
    created_at: new Date().toISOString(),
  },
  {
    id: "curated-2",
    title: "Safe Sanitary Pad & Cup Hygiene",
    category: "Hygiene",
    language: "English",
    summary: "Change pads every 4–6 hours, wash hands before and after, and dispose safely.",
    body: "Always change sanitary pads every 4 to 6 hours to prevent rashes and infections. Wash menstrual cups with clean water and mild soap before reuse, and sterilize between cycles.",
    media_url: null,
    is_published: true,
    created_at: new Date().toISOString(),
  },
  {
    id: "curated-3",
    title: "Myths vs Facts: Breaking the Stigma",
    category: "Myths",
    language: "English",
    summary: "Menstruation is a natural biological process — not an illness or impurity.",
    body: "Myth: Exercise is harmful during periods. Fact: Light exercise and stretching actually relieve cramps and boost mood. Myth: Reusable cloth pads are unsafe. Fact: When washed with soap and dried in direct sunlight, they are completely safe.",
    media_url: null,
    is_published: true,
    created_at: new Date().toISOString(),
  },
];

const QUIZ_QUESTIONS = [
  {
    q: "How often should a sanitary pad typically be changed?",
    options: ["Every 4–6 hours", "Once every 24 hours", "Only when it leaks"],
    answerIdx: 0,
  },
  {
    q: "What is the safest way to dry reusable cloth pads?",
    options: ["In a dark closed cupboard", "In direct sunlight", "Inside a plastic bag"],
    answerIdx: 1,
  },
  {
    q: "When should you consult a healthcare provider?",
    options: ["Severe pain or bleeding > 7 days", "Every single normal cycle", "Never"],
    answerIdx: 0,
  },
];

export function PublicAwarenessScreen({ navigation }: { navigation: any }) {
  const [articles, setArticles] = useState<AwarenessContent[]>(CURATED_FALLBACK);
  const [facilities, setFacilities] = useState<OrganizationItem[]>([]);
  const [search, setSearch] = useState("");
  const [selectedCat, setSelectedCat] = useState<string>("All");
  const [activeTab, setActiveTab] = useState<"learn" | "nearby">("learn");
  const [selectedArticle, setSelectedArticle] = useState<AwarenessContent | null>(null);
  const [quizOpen, setQuizOpen] = useState(false);
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizScore, setQuizScore] = useState(0);
  const [quizDone, setQuizDone] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      const [awareRes, orgRes] = await Promise.all([
        supabase
          .from("awareness_content")
          .select("*")
          .eq("is_published", true)
          .order("created_at", { ascending: false }),
        supabase
          .from("organizations")
          .select("id, org_name, org_type, district, state, address, contact_person, phone")
          .in("org_type", ["healthcare", "ngo"])
          .limit(20),
      ]);
      if (!active) return;
      if (awareRes.data && awareRes.data.length > 0) {
        setArticles(awareRes.data as AwarenessContent[]);
      }
      if (orgRes.data) {
        setFacilities(orgRes.data as OrganizationItem[]);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const filteredArticles = useMemo(() => {
    return articles.filter((a) => {
      const matchCat = selectedCat === "All" || a.category === selectedCat;
      const q = search.trim().toLowerCase();
      const matchSearch =
        !q ||
        a.title.toLowerCase().includes(q) ||
        a.summary.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });
  }, [articles, selectedCat, search]);

  const handleQuizAnswer = (idx: number) => {
    if (idx === QUIZ_QUESTIONS[quizIdx].answerIdx) {
      setQuizScore((s) => s + 1);
    }
    if (quizIdx + 1 < QUIZ_QUESTIONS.length) {
      setQuizIdx((i) => i + 1);
    } else {
      setQuizDone(true);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        {/* Header */}
        <View style={styles.topHeader}>
          <View style={{ flex: 1 }}>
            <Text style={styles.hiText}>Hi there! 👋</Text>
            <Text style={styles.subText}>Learn about Menstrual Health</Text>
          </View>
          <TouchableOpacity
            onPress={() => navigation.navigate("OrgSelect")}
            style={styles.staffPill}
          >
            <Ionicons name="log-in-outline" size={15} color={COLORS.primaryDark} />
            <Text style={styles.staffPillText}>Staff Login</Text>
          </TouchableOpacity>
        </View>

        {/* Search */}
        <View style={styles.searchBox}>
          <Ionicons name="search" size={18} color={COLORS.textMuted} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search topics, articles, hygiene guides..."
            placeholderTextColor={COLORS.textLight}
            style={styles.searchInput}
          />
        </View>

        {/* Hero Banner */}
        <TouchableOpacity activeOpacity={0.9} onPress={() => navigation.navigate("LearnAndPlay")}>
          <LinearGradient colors={GRADIENTS.hero} style={styles.heroBanner}>
            <View style={{ flex: 1 }}>
              <Text style={styles.heroTitle}>Learn & Play Games 🎮</Text>
              <Text style={styles.heroSub}>
                Play voice-guided Reusable Pad, Myth vs Fact, Cycle & Hygiene games (EN / HI / OR)!
              </Text>
            </View>
            <View style={styles.heroBadge}>
              <Ionicons name="play" size={26} color={COLORS.white} />
            </View>
          </LinearGradient>
        </TouchableOpacity>

        {/* Tabs: Learn vs Nearby Healthcare */}
        <View style={styles.tabRow}>
          <TouchableOpacity
            onPress={() => setActiveTab("learn")}
            style={[styles.tabBtn, activeTab === "learn" && styles.tabBtnActive]}
          >
            <Text style={[styles.tabText, activeTab === "learn" && styles.tabTextActive]}>
              Awareness Topics
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setActiveTab("nearby")}
            style={[styles.tabBtn, activeTab === "nearby" && styles.tabBtnActive]}
          >
            <Text style={[styles.tabText, activeTab === "nearby" && styles.tabTextActive]}>
              Support Centers ({facilities.length})
            </Text>
          </TouchableOpacity>
        </View>

        {activeTab === "learn" ? (
          <>
            {/* 6 Topic Grid */}
            <View style={styles.grid}>
              {TOPICS.map((t) => {
                const active = selectedCat === t.key;
                return (
                  <TouchableOpacity
                    key={t.key}
                    onPress={() => {
                      if (t.key === "Quiz") {
                        setQuizIdx(0);
                        setQuizScore(0);
                        setQuizDone(false);
                        setQuizOpen(true);
                      } else {
                        setSelectedCat(active ? "All" : t.key);
                      }
                    }}
                    style={[styles.topicTile, active && styles.topicTileActive]}
                  >
                    <View style={[styles.topicIcon, { backgroundColor: `${t.tint}18` }]}>
                      <Ionicons name={t.icon} size={22} color={t.tint} />
                    </View>
                    <Text style={styles.topicLabel}>{t.label}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Articles List */}
            <Text style={styles.sectionTitle}>
              {selectedCat === "All" ? "Featured Guides" : `${selectedCat} Guides`}
            </Text>
            <View style={{ gap: 10 }}>
              {filteredArticles.map((art) => (
                <TouchableOpacity
                  key={art.id}
                  activeOpacity={0.85}
                  onPress={() => setSelectedArticle(art)}
                >
                  <Card>
                    <View style={styles.artHeader}>
                      <Text style={styles.artCat}>{art.category}</Text>
                      <Text style={styles.artLang}>{art.language}</Text>
                    </View>
                    <Text style={styles.artTitle}>{art.title}</Text>
                    <Text style={styles.artSummary} numberOfLines={2}>
                      {art.summary}
                    </Text>
                  </Card>
                </TouchableOpacity>
              ))}
            </View>
          </>
        ) : (
          <View style={{ gap: 10 }}>
            <Text style={styles.sectionTitle}>Verified Healthcare & NGO Support Centers</Text>
            {facilities.map((f) => (
              <Card key={f.id}>
                <Text style={styles.artTitle}>{f.org_name}</Text>
                <Text style={styles.artSummary}>
                  {f.org_type.toUpperCase()} • {f.district || "Odisha"}, {f.state || "India"}
                </Text>
                {f.address ? (
                  <Text style={[styles.artSummary, { marginTop: 4 }]}>{f.address}</Text>
                ) : null}
                {f.phone ? (
                  <Text style={{ fontSize: 12, color: COLORS.primary, fontWeight: "700", marginTop: 6 }}>
                    Helpline / Contact: {f.phone}
                  </Text>
                ) : null}
              </Card>
            ))}
          </View>
        )}
      </ScrollView>

      {/* Article Detail Modal */}
      <Modal visible={!!selectedArticle} animationType="slide" transparent>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.artCat}>{selectedArticle?.category}</Text>
            <Text style={[styles.artTitle, { fontSize: 19, marginTop: 6 }]}>
              {selectedArticle?.title}
            </Text>
            <ScrollView style={{ maxHeight: 300, marginVertical: 12 }}>
              <Text style={styles.modalBody}>{selectedArticle?.body}</Text>
            </ScrollView>
            <PrimaryButton title="Close" onPress={() => setSelectedArticle(null)} />
          </View>
        </View>
      </Modal>

      {/* Interactive Quiz Modal */}
      <Modal visible={quizOpen} animationType="fade" transparent>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.artCat}>Menstrual Health Quiz</Text>
            {quizDone ? (
              <View style={{ alignItems: "center", paddingVertical: 18 }}>
                <Ionicons name="trophy" size={44} color={COLORS.warning} />
                <Text style={[styles.artTitle, { fontSize: 20, marginTop: 10 }]}>
                  Score: {quizScore} / {QUIZ_QUESTIONS.length}
                </Text>
                <Text style={[styles.artSummary, { textAlign: "center", marginTop: 6 }]}>
                  Great job staying informed about menstrual hygiene and health!
                </Text>
                <PrimaryButton
                  title="Done"
                  onPress={() => setQuizOpen(false)}
                  style={{ marginTop: 18, width: "100%" }}
                />
              </View>
            ) : (
              <View style={{ marginTop: 10 }}>
                <Text style={{ fontSize: 12, color: COLORS.textMuted }}>
                  Question {quizIdx + 1} of {QUIZ_QUESTIONS.length}
                </Text>
                <Text style={[styles.artTitle, { marginTop: 6, marginBottom: 14 }]}>
                  {QUIZ_QUESTIONS[quizIdx].q}
                </Text>
                <View style={{ gap: 10 }}>
                  {QUIZ_QUESTIONS[quizIdx].options.map((opt, idx) => (
                    <TouchableOpacity
                      key={opt}
                      onPress={() => handleQuizAnswer(idx)}
                      style={styles.quizOption}
                    >
                      <Text style={styles.quizOptionText}>{opt}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
                <TouchableOpacity
                  onPress={() => setQuizOpen(false)}
                  style={{ marginTop: 16, alignItems: "center" }}
                >
                  <Text style={{ color: COLORS.textMuted, fontWeight: "700" }}>Close Quiz</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  container: { padding: SPACING.lg, paddingBottom: 40 },
  topHeader: { flexDirection: "row", alignItems: "center", marginBottom: 14 },
  hiText: { fontSize: 22, fontWeight: "900", color: COLORS.text },
  subText: { fontSize: 13, color: COLORS.textMuted, marginTop: 2 },
  staffPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: COLORS.primarySoft,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: RADIUS.full,
  },
  staffPillText: { fontSize: 12, fontWeight: "700", color: COLORS.primaryDark },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.full,
    paddingHorizontal: 14,
    height: 44,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 8,
    marginBottom: 14,
  },
  searchInput: { flex: 1, fontSize: 13.5, color: COLORS.text },
  heroBanner: {
    borderRadius: RADIUS.xl,
    padding: 20,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  heroTitle: { fontSize: 18, fontWeight: "900", color: COLORS.white },
  heroSub: { fontSize: 12.5, color: "rgba(255,255,255,0.9)", marginTop: 4, lineHeight: 18 },
  heroBadge: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: "rgba(255,255,255,0.22)",
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 12,
  },
  tabRow: {
    flexDirection: "row",
    backgroundColor: COLORS.cardMuted,
    borderRadius: RADIUS.md,
    padding: 4,
    marginBottom: 16,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 9,
    alignItems: "center",
    borderRadius: RADIUS.sm,
  },
  tabBtnActive: { backgroundColor: COLORS.white },
  tabText: { fontSize: 13, fontWeight: "700", color: COLORS.textMuted },
  tabTextActive: { color: COLORS.primaryDark },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 18,
  },
  topicTile: {
    width: "48%",
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    padding: 14,
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  topicTileActive: { borderColor: COLORS.primary, backgroundColor: "#FBF7FF" },
  topicIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  topicLabel: { fontSize: 13, fontWeight: "700", color: COLORS.text, textAlign: "center" },
  sectionTitle: { fontSize: 16, fontWeight: "800", color: COLORS.text, marginBottom: 10 },
  artHeader: { flexDirection: "row", justifyContent: "space-between", marginBottom: 4 },
  artCat: { fontSize: 11, fontWeight: "800", color: COLORS.primary, textTransform: "uppercase" },
  artLang: { fontSize: 11, color: COLORS.textMuted, fontWeight: "600" },
  artTitle: { fontSize: 15, fontWeight: "800", color: COLORS.text },
  artSummary: { fontSize: 12.5, color: COLORS.textMuted, marginTop: 4, lineHeight: 18 },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(30,17,42,0.5)",
    justifyContent: "center",
    padding: 20,
  },
  modalCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.xl,
    padding: 22,
  },
  modalBody: { fontSize: 14, color: COLORS.text, lineHeight: 22 },
  quizOption: {
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    padding: 13,
    backgroundColor: COLORS.bg,
  },
  quizOptionText: { fontSize: 14, fontWeight: "600", color: COLORS.text },
});

