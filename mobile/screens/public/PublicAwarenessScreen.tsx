import React, { useEffect, useMemo, useRef, useState } from "react";
import {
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
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { COLORS, GRADIENTS, RADIUS, SPACING } from "../../constants/theme";
import { supabase } from "../../services/supabase";
import type { AwarenessContent, OrganizationItem } from "../../types/mobile";
import { PrimaryButton } from "../../components/UiComponents";
import { speakInstruction, stopSpeech } from "../../utils/speech";
import {
  EXPLORE_MORE_ITEMS,
  TOPIC_CARDS,
  TOPIC_DETAILS,
  type DetailSubTab,
  type InteractiveSubItem,
  type TopicKey,
} from "./awarenessData";

const CURATED_FALLBACK: AwarenessContent[] = [
  {
    id: "curated-1",
    title: "Understanding Menstrual Health Basics",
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

function getItemTextForTab(item: InteractiveSubItem, tab: DetailSubTab): string {
  switch (tab) {
    case "learn":
      return item.learnText;
    case "howTo":
      return item.howToText;
    case "compare":
      return item.compareText;
    case "care":
      return item.careText;
  }
}

export function PublicAwarenessScreen({ navigation }: { navigation: any }) {
  const scrollRef = useRef<any>(null);
  const [articles, setArticles] = useState<AwarenessContent[]>(CURATED_FALLBACK);
  const [facilities, setFacilities] = useState<OrganizationItem[]>([]);
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState<"learn" | "nearby">("learn");
  const [bottomNav, setBottomNav] = useState<"home" | "learn" | "play" | "resources">("home");

  // Interactive Topic Detail Modal state
  const [detailTopic, setDetailTopic] = useState<Exclude<TopicKey, "Quiz"> | null>(null);
  const [detailSubTab, setDetailSubTab] = useState<DetailSubTab>("learn");
  const [expandedItemId, setExpandedItemId] = useState<string | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);

  // Article Reader Modal
  const [selectedArticle, setSelectedArticle] = useState<AwarenessContent | null>(null);

  // Quiz Modal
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
      stopSpeech();
    };
  }, []);

  const filteredTopics = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return TOPIC_CARDS;
    return TOPIC_CARDS.filter(
      (t) =>
        t.label.toLowerCase().includes(q) ||
        t.subtitle.toLowerCase().includes(q) ||
        t.key.toLowerCase().includes(q)
    );
  }, [search]);

  const filteredArticles = useMemo(() => {
    const q = search.trim().toLowerCase();
    return articles.filter(
      (a) =>
        !q ||
        a.title.toLowerCase().includes(q) ||
        a.summary.toLowerCase().includes(q) ||
        a.category.toLowerCase().includes(q)
    );
  }, [articles, search]);

  const openTopic = (key: TopicKey) => {
    if (key === "Quiz") {
      setQuizIdx(0);
      setQuizScore(0);
      setQuizDone(false);
      setQuizOpen(true);
      return;
    }
    const detail = TOPIC_DETAILS[key];
    setDetailTopic(key);
    setDetailSubTab("learn");
    setExpandedItemId(detail.items[0]?.id ?? null);
    setIsSpeaking(false);
    stopSpeech();
  };

  const closeDetailModal = () => {
    stopSpeech();
    setIsSpeaking(false);
    setDetailTopic(null);
  };

  const toggleSpeakTopic = () => {
    if (!detailTopic) return;
    if (isSpeaking) {
      stopSpeech();
      setIsSpeaking(false);
      return;
    }
    const detail = TOPIC_DETAILS[detailTopic];
    const activeItem =
      detail.items.find((it) => it.id === expandedItemId) ?? detail.items[0];
    const speechText = activeItem
      ? `${detail.title}. ${activeItem.title}. ${getItemTextForTab(activeItem, detailSubTab)} Remember: ${detail.rememberTip}`
      : `${detail.title}. ${detail.subtitle}`;
    setIsSpeaking(true);
    speakInstruction(speechText, "en", true);
  };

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

  const activeDetail = detailTopic ? TOPIC_DETAILS[detailTopic] : null;

  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
      <ScrollView
        ref={scrollRef}
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        {/* Top Header */}
        <View style={styles.topHeader}>
          <View style={{ flex: 1 }}>
            <Text style={styles.hiText}>Hi there! 👋</Text>
            <Text style={styles.subText}>Learn about Menstrual Health</Text>
          </View>
          <TouchableOpacity
            onPress={() => navigation.navigate("OrgSelect")}
            style={styles.staffPill}
            activeOpacity={0.85}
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
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch("")}>
              <Ionicons name="close-circle" size={18} color={COLORS.textLight} />
            </TouchableOpacity>
          )}
        </View>

        {/* Learn & Play Games Hero Banner */}
        <TouchableOpacity
          activeOpacity={0.92}
          onPress={() => navigation.navigate("LearnAndPlay")}
          style={{ marginBottom: SPACING.md }}
        >
          <LinearGradient
            colors={GRADIENTS.primary}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.gameBanner}
          >
            <View style={{ flex: 1, paddingRight: 10 }}>
              <Text style={styles.gameBannerTitle}>Learn & Play Games 🎮</Text>
              <Text style={styles.gameBannerSub}>
                Play voice-guided Reusable Pad, Myth vs Fact, Cycle & Hygiene games (EN / HI / OR)!
              </Text>
              <View style={styles.bannerPlayRow}>
                <View style={styles.gamePlayCircle}>
                  <Ionicons name="play" size={16} color="#FFFFFF" />
                </View>
                <Text style={styles.bannerPlayHint}>Tap to Play</Text>
              </View>
            </View>
            <View style={styles.bannerMascotBox}>
              <Text style={{ fontSize: 38 }}>👧🏽</Text>
              <View style={styles.bannerBadgeMini}>
                <Ionicons name="game-controller" size={14} color="#7C3AED" />
              </View>
            </View>
          </LinearGradient>
        </TouchableOpacity>

        {/* Segmented Pill Tabs */}
        <View style={styles.segmentWrap}>
          <TouchableOpacity
            onPress={() => setActiveTab("learn")}
            style={styles.segmentBtnWrap}
            activeOpacity={0.9}
          >
            {activeTab === "learn" ? (
              <LinearGradient
                colors={GRADIENTS.primary}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.segmentBtnActive}
              >
                <Text style={styles.segmentTextActive}>Awareness Topics</Text>
              </LinearGradient>
            ) : (
              <View style={styles.segmentBtn}>
                <Text style={styles.segmentText}>Awareness Topics</Text>
              </View>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setActiveTab("nearby")}
            style={styles.segmentBtnWrap}
            activeOpacity={0.9}
          >
            {activeTab === "nearby" ? (
              <LinearGradient
                colors={GRADIENTS.primary}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.segmentBtnActive}
              >
                <Text style={styles.segmentTextActive}>
                  Support Centers ({facilities.length})
                </Text>
              </LinearGradient>
            ) : (
              <View style={styles.segmentBtn}>
                <Text style={styles.segmentText}>
                  Support Centers ({facilities.length})
                </Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        {activeTab === "learn" ? (
          <>
            {/* 2x3 Pastel Topic Grid */}
            <View style={styles.topicGrid}>
              {filteredTopics.map((t) => (
                <TouchableOpacity
                  key={t.key}
                  onPress={() => openTopic(t.key)}
                  activeOpacity={0.86}
                  style={[
                    styles.topicTile,
                    { backgroundColor: t.cardBg, borderColor: t.cardBorder },
                  ]}
                >
                  <View style={[styles.topicEmblem, { backgroundColor: t.iconBg }]}>
                    <Text style={{ fontSize: 24 }}>{t.emoji}</Text>
                  </View>
                  <Text style={styles.topicLabel}>{t.label}</Text>
                  <Text style={styles.topicSub} numberOfLines={3}>
                    {t.subtitle}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Featured Activities */}
            <View style={styles.sectionHeaderRow}>
              <Text style={styles.sectionTitle}>Featured Activities ✨</Text>
              <TouchableOpacity
                onPress={() => navigation.navigate("LearnAndPlay")}
                style={{ flexDirection: "row", alignItems: "center", gap: 4 }}
              >
                <Text style={styles.viewAllText}>View All</Text>
                <Ionicons name="arrow-forward" size={14} color={COLORS.primary} />
              </TouchableOpacity>
            </View>

            <View style={styles.featuredCard}>
              <View style={styles.featuredIconWrap}>
                <Text style={{ fontSize: 30 }}>💜</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.featuredTitle}>Reusable Pad Care Challenge</Text>
                <Text style={styles.featuredSub}>
                  Learn to wash, dry, fold and store the right way!
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => navigation.navigate("LearnAndPlay")}
                activeOpacity={0.88}
              >
                <LinearGradient
                  colors={GRADIENTS.primary}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.playNowBtn}
                >
                  <Text style={styles.playNowText}>Play Now</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>

            {/* Explore More Horizontal Strip */}
            <Text style={[styles.sectionTitle, { marginTop: SPACING.md, marginBottom: 10 }]}>
              Explore More
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.exploreStrip}
            >
              {EXPLORE_MORE_ITEMS.map((item) => (
                <TouchableOpacity
                  key={item.id}
                  activeOpacity={0.85}
                  style={styles.exploreCard}
                  onPress={() => {
                    if (item.targetRoute) {
                      navigation.navigate(item.targetRoute);
                    } else if (item.targetTopic) {
                      openTopic(item.targetTopic);
                    }
                  }}
                >
                  <View style={[styles.exploreIconBox, { backgroundColor: item.bg }]}>
                    <Text style={{ fontSize: 22 }}>{item.emoji}</Text>
                  </View>
                  <Text style={styles.exploreLabel} numberOfLines={2}>
                    {item.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            {/* Community Guides & Articles */}
            <Text style={[styles.sectionTitle, { marginTop: SPACING.lg, marginBottom: 10 }]}>
              Guides & Articles
            </Text>
            {filteredArticles.map((art) => (
              <TouchableOpacity
                key={art.id}
                onPress={() => setSelectedArticle(art)}
                activeOpacity={0.88}
                style={styles.articleCard}
              >
                <View style={styles.articleTopRow}>
                  <View style={styles.catBadge}>
                    <Text style={styles.catBadgeText}>{art.category.toUpperCase()}</Text>
                  </View>
                  <Text style={styles.langBadge}>{art.language}</Text>
                </View>
                <Text style={styles.articleTitle}>{art.title}</Text>
                <Text style={styles.articleSummary} numberOfLines={2}>
                  {art.summary}
                </Text>
                <View style={styles.readMoreRow}>
                  <Text style={styles.readMoreText}>Read Interactive Guide</Text>
                  <Ionicons name="chevron-forward" size={14} color={COLORS.primary} />
                </View>
              </TouchableOpacity>
            ))}
          </>
        ) : (
          <View>
            <Text style={[styles.sectionTitle, { marginBottom: 10 }]}>
              Health & NGO Support Centers
            </Text>
            {facilities.length === 0 ? (
              <View style={styles.emptyCard}>
                <Ionicons name="medical-outline" size={32} color={COLORS.primary} />
                <Text style={styles.emptyTitle}>No centers loaded yet</Text>
                <Text style={styles.emptySub}>
                  Verified health clinics and NGO support hubs appear here once synced.
                </Text>
              </View>
            ) : (
              facilities.map((org) => (
                <View key={org.id} style={styles.facilityCard}>
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
                    <View style={styles.facilityIcon}>
                      <Ionicons
                        name={org.org_type === "healthcare" ? "medkit" : "heart"}
                        size={18}
                        color={COLORS.primary}
                      />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.facilityName}>{org.org_name}</Text>
                      <Text style={styles.facilitySub}>
                        {org.org_type.toUpperCase()} • {org.district ?? "District"},{" "}
                        {org.state ?? "State"}
                      </Text>
                    </View>
                  </View>
                  {org.address ? (
                    <Text style={styles.facilityMeta}>{org.address}</Text>
                  ) : null}
                  {org.phone ? (
                    <Text style={styles.facilityPhone}>📞 {org.phone}</Text>
                  ) : null}
                </View>
              ))
            )}
          </View>
        )}
      </ScrollView>

      {/* Bottom Navigation Bar */}
      <View style={styles.bottomBar}>
        <TouchableOpacity
          style={styles.bottomTab}
          onPress={() => {
            setBottomNav("home");
            setActiveTab("learn");
            scrollRef.current?.scrollTo({ y: 0, animated: true });
          }}
        >
          <Ionicons
            name={bottomNav === "home" ? "home" : "home-outline"}
            size={21}
            color={bottomNav === "home" ? COLORS.primary : COLORS.textMuted}
          />
          <Text
            style={[
              styles.bottomTabText,
              bottomNav === "home" && styles.bottomTabTextActive,
            ]}
          >
            Home
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.bottomTab}
          onPress={() => {
            setBottomNav("learn");
            openTopic("Products");
          }}
        >
          <Ionicons
            name={bottomNav === "learn" ? "book" : "book-outline"}
            size={21}
            color={bottomNav === "learn" ? COLORS.primary : COLORS.textMuted}
          />
          <Text
            style={[
              styles.bottomTabText,
              bottomNav === "learn" && styles.bottomTabTextActive,
            ]}
          >
            Learn
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.bottomTab}
          onPress={() => {
            setBottomNav("play");
            navigation.navigate("LearnAndPlay");
          }}
        >
          <Ionicons
            name={bottomNav === "play" ? "game-controller" : "game-controller-outline"}
            size={21}
            color={bottomNav === "play" ? COLORS.primary : COLORS.textMuted}
          />
          <Text
            style={[
              styles.bottomTabText,
              bottomNav === "play" && styles.bottomTabTextActive,
            ]}
          >
            Play
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.bottomTab}
          onPress={() => {
            setBottomNav("resources");
            setActiveTab("nearby");
            scrollRef.current?.scrollTo({ y: 0, animated: true });
          }}
        >
          <Ionicons
            name={bottomNav === "resources" ? "list" : "list-outline"}
            size={21}
            color={bottomNav === "resources" ? COLORS.primary : COLORS.textMuted}
          />
          <Text
            style={[
              styles.bottomTabText,
              bottomNav === "resources" && styles.bottomTabTextActive,
            ]}
          >
            Resources
          </Text>
        </TouchableOpacity>
      </View>

      {/* Interactive Topic Detail Modal (Matches Reference Right Panel) */}
      <Modal
        visible={!!activeDetail}
        animationType="slide"
        onRequestClose={closeDetailModal}
      >
        <SafeAreaView style={styles.modalSafe} edges={["top", "bottom"]}>
          {activeDetail && (
            <>
              {/* Modal Top Bar */}
              <View style={styles.detailHeader}>
                <TouchableOpacity onPress={closeDetailModal} style={styles.circleNavBtn}>
                  <Ionicons name="arrow-back" size={20} color={COLORS.text} />
                </TouchableOpacity>

                <View style={styles.brandRow}>
                  <Image
                    source={require("../../assets/ritly-logo.jpg")}
                    style={styles.brandLogo}
                    resizeMode="contain"
                  />
                  <Text style={styles.brandText}>RitlyProduction</Text>
                </View>

                <TouchableOpacity
                  onPress={toggleSpeakTopic}
                  style={[
                    styles.circleNavBtn,
                    isSpeaking && { backgroundColor: "#F3E8FF", borderColor: COLORS.primary },
                  ]}
                >
                  <Ionicons
                    name={isSpeaking ? "volume-high" : "volume-medium-outline"}
                    size={20}
                    color={isSpeaking ? COLORS.primary : COLORS.text}
                  />
                </TouchableOpacity>
              </View>

              <ScrollView
                contentContainerStyle={styles.detailScroll}
                showsVerticalScrollIndicator={false}
              >
                {/* Topic Hero */}
                <View style={styles.detailHero}>
                  <View
                    style={[
                      styles.detailHeroCircle,
                      { backgroundColor: activeDetail.heroBg },
                    ]}
                  >
                    <Text style={{ fontSize: 42 }}>{activeDetail.heroEmoji}</Text>
                  </View>
                  <Text style={styles.detailTitle}>{activeDetail.title}</Text>
                  <Text style={styles.detailSubtitle}>{activeDetail.subtitle}</Text>
                </View>

                {/* Sub-tabs: Learn | How to Use | Compare | Care Tips */}
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.subTabsRow}
                >
                  {activeDetail.subTabs.map((st) => {
                    const selected = detailSubTab === st.key;
                    return (
                      <TouchableOpacity
                        key={st.key}
                        onPress={() => setDetailSubTab(st.key)}
                        activeOpacity={0.85}
                      >
                        {selected ? (
                          <LinearGradient
                            colors={GRADIENTS.primary}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 0 }}
                            style={styles.subTabActive}
                          >
                            <Text style={styles.subTabTextActive}>{st.label}</Text>
                          </LinearGradient>
                        ) : (
                          <View style={styles.subTab}>
                            <Text style={styles.subTabText}>{st.label}</Text>
                          </View>
                        )}
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>

                {/* Interactive Item List */}
                <View style={{ gap: 10, marginTop: 12 }}>
                  {activeDetail.items.map((item) => {
                    const isOpen = expandedItemId === item.id;
                    const bodyText = getItemTextForTab(item, detailSubTab);
                    return (
                      <TouchableOpacity
                        key={item.id}
                        activeOpacity={0.9}
                        onPress={() => setExpandedItemId(isOpen ? null : item.id)}
                        style={[
                          styles.itemCard,
                          isOpen && styles.itemCardActive,
                        ]}
                      >
                        <View style={styles.itemHeaderRow}>
                          <View
                            style={[
                              styles.itemIconBox,
                              { backgroundColor: item.tintBg },
                            ]}
                          >
                            <Text style={{ fontSize: 24 }}>{item.emoji}</Text>
                          </View>
                          <View style={{ flex: 1 }}>
                            <Text style={styles.itemTitle}>{item.title}</Text>
                            <Text style={styles.itemShortDesc}>{item.shortDesc}</Text>
                          </View>
                          <Ionicons
                            name={isOpen ? "chevron-down" : "chevron-forward"}
                            size={18}
                            color={isOpen ? COLORS.primary : COLORS.textMuted}
                          />
                        </View>

                        {isOpen && (
                          <View style={styles.itemExpandedBox}>
                            <Text style={styles.itemExpandedText}>{bodyText}</Text>
                            <TouchableOpacity
                              onPress={() => {
                                setIsSpeaking(true);
                                speakInstruction(`${item.title}. ${bodyText}`, "en", true);
                              }}
                              style={styles.listenInlineBtn}
                            >
                              <Ionicons name="volume-high-outline" size={14} color={COLORS.primary} />
                              <Text style={styles.listenInlineText}>Listen</Text>
                            </TouchableOpacity>
                          </View>
                        )}
                      </TouchableOpacity>
                    );
                  })}
                </View>

                {/* Remember Tip Box */}
                <View style={styles.rememberBox}>
                  <View style={styles.rememberIconWrap}>
                    <Text style={{ fontSize: 24 }}>💡</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.rememberTitle}>Remember</Text>
                    <Text style={styles.rememberBody}>{activeDetail.rememberTip}</Text>
                  </View>
                </View>

                {/* Interactive Action CTAs */}
                <TouchableOpacity
                  activeOpacity={0.9}
                  onPress={() => {
                    closeDetailModal();
                    navigation.navigate("HumanAICompanion");
                  }}
                >
                  <LinearGradient
                    colors={GRADIENTS.primary}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.detailPrimaryCta}
                  >
                    <Ionicons name="mic-outline" size={18} color="#FFFFFF" />
                    <Text style={styles.detailPrimaryCtaText}>
                      Ask Riya (Live AI Companion)
                    </Text>
                  </LinearGradient>
                </TouchableOpacity>

                <TouchableOpacity
                  activeOpacity={0.9}
                  onPress={() => {
                    const target = activeDetail.ctaTarget;
                    closeDetailModal();
                    navigation.navigate(target);
                  }}
                  style={styles.detailSecondaryCta}
                >
                  <Ionicons name="game-controller-outline" size={18} color={COLORS.primary} />
                  <Text style={styles.detailSecondaryCtaText}>
                    {activeDetail.ctaLabel}
                  </Text>
                </TouchableOpacity>
              </ScrollView>
            </>
          )}
        </SafeAreaView>
      </Modal>

      {/* Article Reader Modal */}
      <Modal
        visible={!!selectedArticle}
        animationType="slide"
        onRequestClose={() => {
          stopSpeech();
          setSelectedArticle(null);
        }}
      >
        <SafeAreaView style={styles.modalSafe} edges={["top", "bottom"]}>
          <View style={styles.modalHeader}>
            <TouchableOpacity
              onPress={() => {
                stopSpeech();
                setSelectedArticle(null);
              }}
              style={styles.circleNavBtn}
            >
              <Ionicons name="close" size={20} color={COLORS.text} />
            </TouchableOpacity>
            <Text style={styles.modalHeaderTitle}>Health Guide</Text>
            <TouchableOpacity
              onPress={() => {
                if (selectedArticle) {
                  speakInstruction(
                    `${selectedArticle.title}. ${selectedArticle.body}`,
                    "en",
                    true
                  );
                }
              }}
              style={styles.circleNavBtn}
            >
              <Ionicons name="volume-high-outline" size={20} color={COLORS.primary} />
            </TouchableOpacity>
          </View>
          {selectedArticle && (
            <ScrollView contentContainerStyle={{ padding: SPACING.md }}>
              <View style={styles.catBadge}>
                <Text style={styles.catBadgeText}>{selectedArticle.category}</Text>
              </View>
              <Text style={styles.modalTitle}>{selectedArticle.title}</Text>
              <Text style={styles.modalSummary}>{selectedArticle.summary}</Text>
              <View style={styles.modalDivider} />
              <Text style={styles.modalBody}>{selectedArticle.body}</Text>
            </ScrollView>
          )}
        </SafeAreaView>
      </Modal>

      {/* Quiz Modal */}
      <Modal visible={quizOpen} animationType="slide" onRequestClose={() => setQuizOpen(false)}>
        <SafeAreaView style={styles.modalSafe} edges={["top", "bottom"]}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setQuizOpen(false)} style={styles.circleNavBtn}>
              <Ionicons name="close" size={20} color={COLORS.text} />
            </TouchableOpacity>
            <Text style={styles.modalHeaderTitle}>Awareness Quiz</Text>
            <View style={{ width: 38 }} />
          </View>
          <View style={{ padding: SPACING.lg, flex: 1 }}>
            {quizDone ? (
              <View style={styles.quizDoneCard}>
                <Text style={{ fontSize: 48 }}>🏆</Text>
                <Text style={styles.quizDoneTitle}>Great Job!</Text>
                <Text style={styles.quizDoneScore}>
                  You scored {quizScore} / {QUIZ_QUESTIONS.length}
                </Text>
                <PrimaryButton
                  title="Done"
                  onPress={() => setQuizOpen(false)}
                  style={{ width: "100%", marginTop: SPACING.lg }}
                />
              </View>
            ) : (
              <View>
                <Text style={styles.quizStep}>
                  Question {quizIdx + 1} of {QUIZ_QUESTIONS.length}
                </Text>
                <Text style={styles.quizQ}>{QUIZ_QUESTIONS[quizIdx].q}</Text>
                <View style={{ gap: 12, marginTop: SPACING.lg }}>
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
              </View>
            )}
          </View>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#FAF8FC" },
  container: { padding: SPACING.md, paddingBottom: 24 },
  topHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: SPACING.md,
  },
  hiText: { fontSize: 24, fontWeight: "800", color: COLORS.text },
  subText: { fontSize: 13, color: COLORS.textMuted, marginTop: 2 },
  staffPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "#F3E8FF",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: "#E9D5FF",
  },
  staffPillText: { fontSize: 12, fontWeight: "700", color: COLORS.primaryDark },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.full,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.md,
    gap: 8,
  },
  searchInput: { flex: 1, fontSize: 14, color: COLORS.text, paddingVertical: 0 },
  gameBanner: {
    borderRadius: 20,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
  },
  gameBannerTitle: { fontSize: 17, fontWeight: "800", color: "#FFFFFF" },
  gameBannerSub: {
    fontSize: 12,
    color: "rgba(255,255,255,0.92)",
    marginTop: 4,
    lineHeight: 17,
  },
  bannerPlayRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 10,
  },
  gamePlayCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "rgba(255,255,255,0.28)",
    alignItems: "center",
    justifyContent: "center",
  },
  bannerPlayHint: { fontSize: 12, fontWeight: "700", color: "#FFFFFF" },
  bannerMascotBox: {
    width: 74,
    height: 74,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  bannerBadgeMini: {
    position: "absolute",
    bottom: -4,
    right: -4,
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },
  segmentWrap: {
    flexDirection: "row",
    backgroundColor: "#F3E8FF",
    borderRadius: RADIUS.full,
    padding: 4,
    marginBottom: SPACING.md,
  },
  segmentBtnWrap: { flex: 1 },
  segmentBtn: {
    paddingVertical: 10,
    borderRadius: RADIUS.full,
    alignItems: "center",
  },
  segmentBtnActive: {
    paddingVertical: 10,
    borderRadius: RADIUS.full,
    alignItems: "center",
  },
  segmentText: { fontSize: 13, fontWeight: "700", color: COLORS.textMuted },
  segmentTextActive: { fontSize: 13, fontWeight: "800", color: "#FFFFFF" },
  topicGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: 10,
    marginBottom: SPACING.md,
  },
  topicTile: {
    width: "48.3%",
    borderRadius: 18,
    padding: 13,
    borderWidth: 1,
    alignItems: "center",
  },
  topicEmblem: {
    width: 52,
    height: 52,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  topicLabel: {
    fontSize: 14,
    fontWeight: "800",
    color: COLORS.text,
    textAlign: "center",
  },
  topicSub: {
    fontSize: 11.5,
    color: COLORS.textMuted,
    textAlign: "center",
    marginTop: 4,
    lineHeight: 16,
  },
  sectionHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  sectionTitle: { fontSize: 17, fontWeight: "800", color: COLORS.text },
  viewAllText: { fontSize: 13, fontWeight: "700", color: COLORS.primary },
  featuredCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 13,
    borderWidth: 1,
    borderColor: "#E9D5FF",
    shadowColor: "#7E22CE",
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  featuredIconWrap: {
    width: 54,
    height: 54,
    borderRadius: 16,
    backgroundColor: "#F3E8FF",
    alignItems: "center",
    justifyContent: "center",
  },
  featuredTitle: { fontSize: 14, fontWeight: "800", color: COLORS.text },
  featuredSub: { fontSize: 12, color: COLORS.textMuted, marginTop: 2, lineHeight: 16 },
  playNowBtn: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: RADIUS.full,
  },
  playNowText: { fontSize: 12, fontWeight: "800", color: "#FFFFFF" },
  exploreStrip: { gap: 10, paddingRight: 8 },
  exploreCard: {
    width: 82,
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    paddingVertical: 10,
    paddingHorizontal: 6,
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  exploreIconBox: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 6,
  },
  exploreLabel: {
    fontSize: 11,
    fontWeight: "700",
    color: COLORS.text,
    textAlign: "center",
    lineHeight: 14,
  },
  articleCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 10,
  },
  articleTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  catBadge: {
    alignSelf: "flex-start",
    backgroundColor: "#F3E8FF",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.sm,
  },
  catBadgeText: { fontSize: 10, fontWeight: "700", color: COLORS.primaryDark },
  langBadge: { fontSize: 11, color: COLORS.textMuted, fontWeight: "600" },
  articleTitle: { fontSize: 15, fontWeight: "800", color: COLORS.text },
  articleSummary: { fontSize: 13, color: COLORS.textMuted, marginTop: 4, lineHeight: 18 },
  readMoreRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 8,
  },
  readMoreText: { fontSize: 12, fontWeight: "700", color: COLORS.primary },
  facilityCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 10,
  },
  facilityIcon: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.full,
    backgroundColor: "#F3E8FF",
    alignItems: "center",
    justifyContent: "center",
  },
  facilityName: { fontSize: 15, fontWeight: "700", color: COLORS.text },
  facilitySub: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
  facilityMeta: { fontSize: 12, color: COLORS.textMuted, marginTop: 8 },
  facilityPhone: { fontSize: 13, fontWeight: "700", color: COLORS.primary, marginTop: 6 },
  emptyCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 24,
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  emptyTitle: { fontSize: 15, fontWeight: "700", color: COLORS.text, marginTop: 10 },
  emptySub: {
    fontSize: 13,
    color: COLORS.textMuted,
    textAlign: "center",
    marginTop: 4,
  },
  bottomBar: {
    flexDirection: "row",
    backgroundColor: "#FFFFFF",
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingVertical: 8,
    paddingHorizontal: 10,
  },
  bottomTab: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 2,
  },
  bottomTabText: { fontSize: 11, fontWeight: "600", color: COLORS.textMuted },
  bottomTabTextActive: { color: COLORS.primary, fontWeight: "800" },

  // Detail Modal
  modalSafe: { flex: 1, backgroundColor: "#FAF8FC" },
  detailHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: SPACING.md,
    paddingVertical: 10,
  },
  circleNavBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: "center",
    justifyContent: "center",
  },
  brandRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  brandLogo: { width: 24, height: 24, borderRadius: 6 },
  brandText: { fontSize: 16, fontWeight: "800", color: COLORS.primaryDark },
  detailScroll: { padding: SPACING.md, paddingBottom: 32 },
  detailHero: { alignItems: "center", marginBottom: 14 },
  detailHeroCircle: {
    width: 86,
    height: 86,
    borderRadius: 43,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  detailTitle: { fontSize: 22, fontWeight: "800", color: COLORS.text, textAlign: "center" },
  detailSubtitle: {
    fontSize: 13,
    color: COLORS.textMuted,
    textAlign: "center",
    marginTop: 4,
    lineHeight: 19,
    paddingHorizontal: 10,
  },
  subTabsRow: { gap: 8, paddingVertical: 4 },
  subTab: {
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: RADIUS.full,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  subTabActive: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: RADIUS.full,
  },
  subTabText: { fontSize: 12.5, fontWeight: "700", color: COLORS.textMuted },
  subTabTextActive: { fontSize: 12.5, fontWeight: "800", color: "#FFFFFF" },
  itemCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 13,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  itemCardActive: {
    borderColor: "#C084FC",
    backgroundColor: "#FDFBFF",
  },
  itemHeaderRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  itemIconBox: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  itemTitle: { fontSize: 15, fontWeight: "800", color: COLORS.text },
  itemShortDesc: { fontSize: 12, color: COLORS.textMuted, marginTop: 2, lineHeight: 16 },
  itemExpandedBox: {
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: "#F3E8FF",
  },
  itemExpandedText: { fontSize: 13, color: COLORS.text, lineHeight: 19 },
  listenInlineBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    alignSelf: "flex-start",
    marginTop: 8,
    backgroundColor: "#F3E8FF",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.full,
  },
  listenInlineText: { fontSize: 11.5, fontWeight: "700", color: COLORS.primaryDark },
  rememberBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: "#F5F3FF",
    borderRadius: 16,
    padding: 14,
    marginTop: 14,
    borderWidth: 1,
    borderColor: "#E9D5FF",
  },
  rememberIconWrap: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#FEF3C7",
    alignItems: "center",
    justifyContent: "center",
  },
  rememberTitle: { fontSize: 14, fontWeight: "800", color: COLORS.primaryDark },
  rememberBody: { fontSize: 12.5, color: COLORS.textMuted, marginTop: 2, lineHeight: 18 },
  detailPrimaryCta: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderRadius: RADIUS.full,
    paddingVertical: 14,
    marginTop: 16,
  },
  detailPrimaryCtaText: { fontSize: 14, fontWeight: "800", color: "#FFFFFF" },
  detailSecondaryCta: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderRadius: RADIUS.full,
    paddingVertical: 13,
    marginTop: 10,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#DDD6FE",
  },
  detailSecondaryCtaText: { fontSize: 14, fontWeight: "800", color: COLORS.primaryDark },

  // Article & Quiz Modals
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: SPACING.md,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  modalHeaderTitle: { fontSize: 16, fontWeight: "800", color: COLORS.text },
  modalTitle: { fontSize: 22, fontWeight: "800", color: COLORS.text, marginTop: 10 },
  modalSummary: { fontSize: 14, color: COLORS.textMuted, marginTop: 6, lineHeight: 20 },
  modalDivider: { height: 1, backgroundColor: COLORS.border, marginVertical: SPACING.md },
  modalBody: { fontSize: 15, color: COLORS.text, lineHeight: 24 },
  quizStep: { fontSize: 12, fontWeight: "700", color: COLORS.primary },
  quizQ: { fontSize: 20, fontWeight: "800", color: COLORS.text, marginTop: 8 },
  quizOption: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.md,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  quizOptionText: { fontSize: 15, fontWeight: "600", color: COLORS.text },
  quizDoneCard: { alignItems: "center", marginTop: 40 },
  quizDoneTitle: { fontSize: 24, fontWeight: "800", color: COLORS.text, marginTop: 12 },
  quizDoneScore: { fontSize: 16, color: COLORS.primary, fontWeight: "700", marginTop: 6 },
});
