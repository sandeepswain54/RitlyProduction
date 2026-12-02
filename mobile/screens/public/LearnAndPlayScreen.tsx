import React, { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { COLORS, GRADIENTS, RADIUS, SPACING } from "../../constants/theme";
import { Card, PrimaryButton } from "../../components/UiComponents";
import {
  CYCLE_STAGES,
  INITIAL_LEADERBOARD,
  LANG_OPTIONS,
  MYTH_FACT_ITEMS,
  PAD_CARE_STEPS,
  PAD_LAYERS,
  SORT_BINS,
  SORT_ITEMS,
  UI_TEXT,
  type LeaderboardEntry,
} from "../../constants/learnGamesData";
import { speakInstruction, stopSpeech, type GameLang } from "../../utils/speech";
import {
  EmergencyKitGame,
  FoldPad3DGame,
  ProductExplorer3DGame,
  StoryIntroView,
} from "../../components/Learn3DGames";

type GameView =
  | "hub"
  | "story"
  | "fold-pad"
  | "emergency-kit"
  | "product-explorer"
  | "pad-layers"
  | "pad-care"
  | "myth-fact"
  | "cycle"
  | "sort"
  | "complete"
  | "leaderboard";

const SCORE_KEY = "@ritly_learn_play_score";
const NAME_KEY = "@ritly_learn_play_name";
const BADGES_KEY = "@ritly_learn_play_badges";

export function LearnAndPlayScreen({ navigation }: { navigation: any }) {
  const [view, setView] = useState<GameView>("hub");
  const [lang, setLang] = useState<GameLang>("en");
  const [soundOn, setSoundOn] = useState(true);

  const [playerName, setPlayerName] = useState("Guest Star");
  const [totalPoints, setTotalPoints] = useState(0);
  const [badges, setBadges] = useState<string[]>([]);

  // Complete screen state
  const [lastAward, setLastAward] = useState<{
    points: number;
    badge: string;
    subtitle: string;
    nextView: GameView;
  } | null>(null);

  // Game 1: Reusable Pad Care (ordered slots)
  const [careSelectedIds, setCareSelectedIds] = useState<string[]>([]);

  // Game 2: Myth vs Fact
  const [mfIdx, setMfIdx] = useState(0);
  const [mfScore, setMfScore] = useState(0);

  // Game 3: Cycle Journey
  const [activeCycleId, setActiveCycleId] = useState(CYCLE_STAGES[0].id);
  const [visitedCycleIds, setVisitedCycleIds] = useState<string[]>([CYCLE_STAGES[0].id]);

  // Game 4: Hygiene Sort (tap item -> tap bin)
  const [selectedSortItemId, setSelectedSortItemId] = useState<string | null>(SORT_ITEMS[0].id);
  const [sortedItemIds, setSortedItemIds] = useState<string[]>([]);

  // Pad Layers info tabs
  const [layerTab, setLayerTab] = useState<"About" | "Care & Wash" | "Benefits">("About");

  const t = UI_TEXT[lang];

  useEffect(() => {
    (async () => {
      try {
        const [savedScore, savedName, savedBadges] = await Promise.all([
          AsyncStorage.getItem(SCORE_KEY),
          AsyncStorage.getItem(NAME_KEY),
          AsyncStorage.getItem(BADGES_KEY),
        ]);
        if (savedScore) setTotalPoints(Number(savedScore) || 0);
        if (savedName) setPlayerName(savedName);
        if (savedBadges) setBadges(JSON.parse(savedBadges));
      } catch {
        // ignore storage read errors
      }
    })();
    return () => stopSpeech();
  }, []);

  // Auto-speak instructions when entering a game view or changing language
  useEffect(() => {
    if (view === "pad-care") speakInstruction(t.padCareInstruction, lang, soundOn);
    else if (view === "myth-fact")
      speakInstruction(
        `${t.mythPrompt} ${MYTH_FACT_ITEMS[mfIdx].statement[lang]}`,
        lang,
        soundOn
      );
    else if (view === "cycle") speakInstruction(t.cycleInstruction, lang, soundOn);
    else if (view === "sort") speakInstruction(t.sortInstruction, lang, soundOn);
  }, [view, lang, soundOn, mfIdx, t]);

  const awardLevel = async (
    points: number,
    badge: string,
    subtitle: string,
    nextView: GameView
  ) => {
    const nextTotal = totalPoints + points;
    const nextBadges = badges.includes(badge) ? badges : [...badges, badge];
    setTotalPoints(nextTotal);
    setBadges(nextBadges);
    setLastAward({ points, badge, subtitle, nextView });
    setView("complete");
    speakInstruction(`${t.levelComplete} ${subtitle}`, lang, soundOn);
    try {
      await AsyncStorage.setItem(SCORE_KEY, String(nextTotal));
      await AsyncStorage.setItem(BADGES_KEY, JSON.stringify(nextBadges));
    } catch {
      // ignore
    }
  };

  const savePlayerName = async (name: string) => {
    setPlayerName(name);
    try {
      await AsyncStorage.setItem(NAME_KEY, name);
    } catch {
      // ignore
    }
  };

  const leaderboard: LeaderboardEntry[] = useMemo(() => {
    const me: LeaderboardEntry = {
      id: "me",
      name: `${playerName || "Guest Star"} (You)`,
      points: totalPoints,
      badge: badges[badges.length - 1] || "Learner",
      isMe: true,
    };
    return [...INITIAL_LEADERBOARD, me].sort((a, b) => b.points - a.points);
  }, [playerName, totalPoints, badges]);

  // Handlers
  const handlePickCareStep = (id: string) => {
    if (careSelectedIds.includes(id)) return;
    const step = PAD_CARE_STEPS.find((s) => s.id === id);
    if (step) speakInstruction(step.tip[lang], lang, soundOn);
    setCareSelectedIds((prev) => [...prev, id]);
  };

  const handleCheckCareOrder = () => {
    if (careSelectedIds.length < 4) {
      Alert.alert("Select All 4 Steps", "Tap Wash, Dry, Fold, and Store in order.");
      return;
    }
    const correct = ["wash", "dry", "fold", "store"];
    const isCorrect = careSelectedIds.every((id, idx) => id === correct[idx]);
    if (isCorrect) {
      setCareSelectedIds([]);
      void awardLevel(
        50,
        "Reusable Pad Expert",
        "You learned how to wash, dry, fold, and store reusable pads!",
        "myth-fact"
      );
    } else {
      speakInstruction(
        lang === "hi"
          ? "क्रम सही नहीं है। फिर से प्रयास करें: धोएं, सुखाएं, मोड़ें, रखें।"
          : lang === "or"
          ? "କ୍ରମ ସଠିକ୍ ନୁହେଁ। ପୁଣି ଚେଷ୍ଟା କରନ୍ତୁ।"
          : "Almost! Try the order: Wash, Dry in Sun, Fold, and Store Cleanly.",
        lang,
        soundOn
      );
      Alert.alert("Try Again", "Correct order is: Wash → Dry in Sun → Fold → Store Cleanly.");
      setCareSelectedIds([]);
    }
  };

  const handleMythAnswer = (pickedMyth: boolean) => {
    const item = MYTH_FACT_ITEMS[mfIdx];
    const ok = pickedMyth === item.isMyth;
    speakInstruction(item.explanation[lang], lang, soundOn);
    if (ok) setMfScore((s) => s + 1);

    if (mfIdx + 1 < MYTH_FACT_ITEMS.length) {
      setMfIdx((i) => i + 1);
    } else {
      const finalScore = ok ? mfScore + 1 : mfScore;
      setMfIdx(0);
      setMfScore(0);
      void awardLevel(
        finalScore * 15 + 10,
        "Myth Buster",
        `You answered ${finalScore} of ${MYTH_FACT_ITEMS.length} Myth vs Fact cards!`,
        "cycle"
      );
    }
  };

  const handleCycleTap = (stageId: string) => {
    setActiveCycleId(stageId);
    const st = CYCLE_STAGES.find((c) => c.id === stageId);
    if (st) speakInstruction(`${st.title[lang]}. ${st.detail[lang]}`, lang, soundOn);
    if (!visitedCycleIds.includes(stageId)) {
      const nextVisited = [...visitedCycleIds, stageId];
      setVisitedCycleIds(nextVisited);
    }
  };

  const handleSortIntoBin = (binId: "bin" | "sun" | "sanitize") => {
    if (!selectedSortItemId) return;
    const item = SORT_ITEMS.find((i) => i.id === selectedSortItemId);
    if (!item) return;

    if (item.targetBin === binId) {
      const nextSorted = [...sortedItemIds, item.id];
      setSortedItemIds(nextSorted);
      const remaining = SORT_ITEMS.filter((i) => !nextSorted.includes(i.id));
      setSelectedSortItemId(remaining[0]?.id ?? null);

      if (nextSorted.length === SORT_ITEMS.length) {
        setSortedItemIds([]);
        setSelectedSortItemId(SORT_ITEMS[0].id);
        void awardLevel(
          50,
          "Hygiene Champion",
          "You sorted every menstrual hygiene item safely!",
          "leaderboard"
        );
      }
    } else {
      Alert.alert("Wrong Bin", `Think where "${item.label[lang]}" belongs and try again!`);
    }
  };

  const renderTopControls = () => (
    <View style={styles.topBar}>
      <TouchableOpacity
        onPress={() => {
          stopSpeech();
          if (view === "hub") navigation.goBack();
          else setView("hub");
        }}
        style={styles.iconBtn}
      >
        <Ionicons name="chevron-back" size={20} color={COLORS.text} />
      </TouchableOpacity>

      <Image
        source={require("../../assets/ritly-logo.jpg")}
        style={styles.miniLogo}
        resizeMode="contain"
      />

      <View style={{ flexDirection: "row", gap: 8 }}>
        <TouchableOpacity
          onPress={() => setSoundOn((s) => !s)}
          style={styles.iconBtn}
        >
          <Ionicons
            name={soundOn ? "volume-high" : "volume-mute"}
            size={19}
            color={COLORS.primary}
          />
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => setView("leaderboard")}
          style={styles.iconBtn}
        >
          <Ionicons name="trophy" size={19} color={COLORS.warning} />
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderLangBar = () => (
    <View style={styles.langBar}>
      {LANG_OPTIONS.map((l) => {
        const active = lang === l.code;
        return (
          <TouchableOpacity
            key={l.code}
            onPress={() => setLang(l.code)}
            style={[styles.langChip, active && styles.langChipActive]}
          >
            <Text style={[styles.langText, active && styles.langTextActive]}>
              {l.native}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        {renderTopControls()}
        {renderLangBar()}

        {/* HUB VIEW */}
        {view === "hub" && (
          <>
            <LinearGradient colors={GRADIENTS.hero} style={styles.heroCard}>
              <View style={{ flex: 1 }}>
                <Text style={styles.heroTitle}>{t.heroTitle}</Text>
                <Text style={styles.heroSub}>{t.heroSub}</Text>
                <View style={styles.scorePill}>
                  <Ionicons name="star" size={14} color={COLORS.warning} />
                  <Text style={styles.scorePillText}>
                    {totalPoints} pts • {badges.length} Badges
                  </Text>
                </View>
              </View>
              <Ionicons name="game-controller" size={44} color={COLORS.white} />
            </LinearGradient>

            <TouchableOpacity
              activeOpacity={0.9}
              onPress={() => {
                stopSpeech();
                navigation.navigate("HumanAICompanion");
              }}
              style={{ marginBottom: 14 }}
            >
              <LinearGradient colors={["#EC4899", "#9333EA"]} style={styles.heroCard}>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.heroTitle, { fontSize: 18 }]}>
                    Talk to Riya (Live AI Companion) 🎙️
                  </Text>
                  <Text style={styles.heroSub}>
                    Ask menstrual health questions by voice in English, हिन्दी, or ଓଡ଼ିଆ!
                  </Text>
                </View>
                <Ionicons name="mic-circle" size={42} color={COLORS.white} />
              </LinearGradient>
            </TouchableOpacity>

            <Text style={styles.sectionTitle}>3D Interactive Games & Activities</Text>
            <View style={styles.grid}>
              {[
                {
                  id: "story" as GameView,
                  title: "AI Story Guide",
                  sub: "Listen & Learn",
                  icon: "chatbubbles" as const,
                  color: "#EC4899",
                },
                {
                  id: "fold-pad" as GameView,
                  title: "Fold Pad 3D",
                  sub: "4-Step 3D Fold",
                  icon: "hand-left" as const,
                  color: "#9333EA",
                },
                {
                  id: "emergency-kit" as GameView,
                  title: "Period Kit 3D",
                  sub: "Pack Essentials",
                  icon: "briefcase" as const,
                  color: "#F43F5E",
                },
                {
                  id: "product-explorer" as GameView,
                  title: "360° Explorer",
                  sub: "Spin & Identify",
                  icon: "sync" as const,
                  color: "#7E22CE",
                },
                {
                  id: "pad-layers" as GameView,
                  title: "Reusable Pads",
                  sub: "Layers & Care",
                  icon: "layers" as const,
                  color: "#A855F7",
                },
                {
                  id: "pad-care" as GameView,
                  title: t.padCareTitle,
                  sub: "Move & Order",
                  icon: "water" as const,
                  color: "#3B82F6",
                },
                {
                  id: "myth-fact" as GameView,
                  title: t.mythTitle,
                  sub: "5 Cards",
                  icon: "help-circle" as const,
                  color: "#F59E0B",
                },
                {
                  id: "cycle" as GameView,
                  title: t.cycleTitle,
                  sub: "Tap & Listen",
                  icon: "calendar" as const,
                  color: "#EC4899",
                },
                {
                  id: "sort" as GameView,
                  title: t.sortTitle,
                  sub: "Sort Objects",
                  icon: "trash-bin" as const,
                  color: "#10B981",
                },
                {
                  id: "leaderboard" as GameView,
                  title: t.leaderboard,
                  sub: `${totalPoints} Points`,
                  icon: "trophy" as const,
                  color: "#7E22CE",
                },
              ].map((g) => (
                <TouchableOpacity
                  key={g.id}
                  activeOpacity={0.86}
                  onPress={() => setView(g.id)}
                  style={styles.gameTile}
                >
                  <View style={[styles.gameIcon, { backgroundColor: `${g.color}18` }]}>
                    <Ionicons name={g.icon} size={24} color={g.color} />
                  </View>
                  <Text style={styles.gameTitle}>{g.title}</Text>
                  <Text style={styles.gameSub}>{g.sub}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </>
        )}

        {/* 3D STORY INTRO */}
        {view === "story" && (
          <StoryIntroView
            lang={lang}
            soundOn={soundOn}
            onComplete={() => setView("fold-pad")}
          />
        )}

        {/* 3D FOLD THE REUSABLE PAD */}
        {view === "fold-pad" && (
          <FoldPad3DGame
            lang={lang}
            soundOn={soundOn}
            onComplete={() =>
              void awardLevel(
                50,
                "3D Pad Folder",
                "You folded and snapped your reusable pad in 3D!",
                "emergency-kit"
              )
            }
          />
        )}

        {/* 3D PERIOD EMERGENCY KIT */}
        {view === "emergency-kit" && (
          <EmergencyKitGame
            lang={lang}
            soundOn={soundOn}
            onComplete={() =>
              void awardLevel(
                50,
                "Hygiene Hero",
                "You packed all 5 essentials into your Period Emergency Kit!",
                "product-explorer"
              )
            }
          />
        )}

        {/* 360° PRODUCT EXPLORER */}
        {view === "product-explorer" && (
          <ProductExplorer3DGame
            lang={lang}
            soundOn={soundOn}
            onComplete={() =>
              void awardLevel(
                50,
                "Reusable Pad Explorer",
                "You explored and identified menstrual health products in 360°!",
                "pad-care"
              )
            }
          />
        )}

        {/* REUSABLE PAD LAYERS & INFO */}
        {view === "pad-layers" && (
          <View style={{ gap: 14 }}>
            <Card>
              <Text style={styles.viewTitle}>Reusable Pads</Text>
              <Text style={styles.bodyText}>
                Reusable pads are washable, long-lasting, and eco-friendly menstrual pads.
              </Text>
              <View style={styles.tabRow}>
                {(["About", "Care & Wash", "Benefits"] as const).map((tb) => (
                  <TouchableOpacity
                    key={tb}
                    onPress={() => setLayerTab(tb)}
                    style={[styles.miniTab, layerTab === tb && styles.miniTabActive]}
                  >
                    <Text style={[styles.miniTabText, layerTab === tb && { color: COLORS.white }]}>
                      {tb}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
              {layerTab === "About" && (
                <Text style={styles.bodyText}>
                  Made with soft cotton top fabric and a leak-proof backing, one reusable pad can last up to 2 years.
                </Text>
              )}
              {layerTab === "Care & Wash" && (
                <Text style={styles.bodyText}>
                  Rinse in cold water, wash with mild soap, dry completely in direct sunlight, and store in a clean pouch.
                </Text>
              )}
              {layerTab === "Benefits" && (
                <Text style={styles.bodyText}>
                  Saves money every month, reduces plastic waste, and feels breathable and rash-free.
                </Text>
              )}
            </Card>

            <Card style={{ gap: 10 }}>
              <Text style={styles.sectionTitle}>Layers of a Reusable Pad</Text>
              {PAD_LAYERS.map((layer, idx) => (
                <TouchableOpacity
                  key={idx}
                  onPress={() =>
                    speakInstruction(`${layer.title[lang]}. ${layer.desc[lang]}`, lang, soundOn)
                  }
                  style={[styles.layerRow, { borderLeftColor: layer.color }]}
                >
                  <Text style={styles.layerTitle}>{layer.title[lang]}</Text>
                  <Text style={styles.layerDesc}>{layer.desc[lang]}</Text>
                </TouchableOpacity>
              ))}
            </Card>

            <PrimaryButton
              title="Play Reusable Pad Care Game"
              onPress={() => setView("pad-care")}
            />
          </View>
        )}

        {/* GAME 1: REUSABLE PAD CARE SEQUENCING */}
        {view === "pad-care" && (
          <View style={{ gap: 14 }}>
            <Card style={styles.speechBubble}>
              <Ionicons name="chatbubble-ellipses" size={22} color={COLORS.primary} />
              <Text style={styles.speechText}>{t.padCareInstruction}</Text>
              <TouchableOpacity onPress={() => speakInstruction(t.padCareInstruction, lang, soundOn)}>
                <Ionicons name="volume-high" size={20} color={COLORS.primary} />
              </TouchableOpacity>
            </Card>

            <View style={styles.grid}>
              {[PAD_CARE_STEPS[1], PAD_CARE_STEPS[3], PAD_CARE_STEPS[0], PAD_CARE_STEPS[2]].map(
                (st) => {
                  const picked = careSelectedIds.includes(st.id);
                  return (
                    <TouchableOpacity
                      key={st.id}
                      disabled={picked}
                      onPress={() => handlePickCareStep(st.id)}
                      style={[styles.gameTile, picked && { opacity: 0.45 }]}
                    >
                      <View style={[styles.gameIcon, { backgroundColor: `${st.color}18` }]}>
                        <Ionicons name={st.icon as any} size={24} color={st.color} />
                      </View>
                      <Text style={styles.gameTitle}>{st.label[lang]}</Text>
                    </TouchableOpacity>
                  );
                }
              )}
            </View>

            <Text style={styles.sectionTitle}>Your Order:</Text>
            <View style={styles.slotsRow}>
              {[0, 1, 2, 3].map((slotIdx) => {
                const sid = careSelectedIds[slotIdx];
                const step = PAD_CARE_STEPS.find((s) => s.id === sid);
                return (
                  <View key={slotIdx} style={styles.slotBox}>
                    <Text style={styles.slotNum}>{slotIdx + 1}</Text>
                    <Text style={styles.slotLabel} numberOfLines={2}>
                      {step ? step.label[lang] : "?"}
                    </Text>
                  </View>
                );
              })}
            </View>

            <PrimaryButton title={t.checkAnswer} onPress={handleCheckCareOrder} />
            <PrimaryButton
              title={t.reset}
              variant="outline"
              onPress={() => setCareSelectedIds([])}
            />
          </View>
        )}

        {/* GAME 2: MYTH VS FACT */}
        {view === "myth-fact" && (
          <View style={{ gap: 16 }}>
            <Card style={styles.speechBubble}>
              <Text style={styles.speechText}>
                {t.mythPrompt} ({mfIdx + 1}/{MYTH_FACT_ITEMS.length})
              </Text>
              <TouchableOpacity
                onPress={() =>
                  speakInstruction(MYTH_FACT_ITEMS[mfIdx].statement[lang], lang, soundOn)
                }
              >
                <Ionicons name="volume-high" size={20} color={COLORS.primary} />
              </TouchableOpacity>
            </Card>

            <Card style={styles.quoteCard}>
              <Text style={styles.quoteText}>
                “{MYTH_FACT_ITEMS[mfIdx].statement[lang]}”
              </Text>
            </Card>

            <View style={{ flexDirection: "row", gap: 12 }}>
              <TouchableOpacity
                onPress={() => handleMythAnswer(true)}
                style={[styles.mfBtn, { backgroundColor: COLORS.accent }]}
              >
                <Ionicons name="close-circle" size={22} color={COLORS.white} />
                <Text style={styles.mfBtnText}>{t.mythBtn}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => handleMythAnswer(false)}
                style={[styles.mfBtn, { backgroundColor: COLORS.success }]}
              >
                <Ionicons name="checkmark-circle" size={22} color={COLORS.white} />
                <Text style={styles.mfBtnText}>{t.factBtn}</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* GAME 3: MY CYCLE JOURNEY */}
        {view === "cycle" && (
          <View style={{ gap: 14 }}>
            <Card style={styles.speechBubble}>
              <Text style={styles.speechText}>
                {t.cycleInstruction} ({visitedCycleIds.length}/4)
              </Text>
            </Card>

            <View style={styles.grid}>
              {CYCLE_STAGES.map((st) => {
                const active = activeCycleId === st.id;
                const seen = visitedCycleIds.includes(st.id);
                return (
                  <TouchableOpacity
                    key={st.id}
                    onPress={() => handleCycleTap(st.id)}
                    style={[styles.gameTile, active && { borderColor: st.color, borderWidth: 2 }]}
                  >
                    <View style={[styles.gameIcon, { backgroundColor: `${st.color}20` }]}>
                      <Ionicons name={st.icon as any} size={24} color={st.color} />
                    </View>
                    <Text style={styles.gameTitle}>{st.title[lang]}</Text>
                    <Text style={styles.gameSub}>{st.days} {seen ? "✓" : ""}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {(() => {
              const cur = CYCLE_STAGES.find((c) => c.id === activeCycleId) || CYCLE_STAGES[0];
              return (
                <Card>
                  <Text style={styles.viewTitle}>{cur.title[lang]} ({cur.days})</Text>
                  <Text style={styles.bodyText}>{cur.detail[lang]}</Text>
                </Card>
              );
            })()}

            {visitedCycleIds.length === 4 && (
              <PrimaryButton
                title="Complete Cycle Journey (+40 pts)"
                onPress={() =>
                  void awardLevel(
                    40,
                    "Cycle Explorer",
                    "You explored all 4 stages of the 28-day menstrual cycle!",
                    "sort"
                  )
                }
              />
            )}
          </View>
        )}

        {/* GAME 4: HYGIENE & DISPOSAL SORT */}
        {view === "sort" && (
          <View style={{ gap: 14 }}>
            <Card style={styles.speechBubble}>
              <Text style={styles.speechText}>{t.sortInstruction}</Text>
            </Card>

            <Text style={styles.sectionTitle}>1. Select an Item to Move:</Text>
            <View style={{ gap: 8 }}>
              {SORT_ITEMS.filter((i) => !sortedItemIds.includes(i.id)).map((item) => {
                const active = selectedSortItemId === item.id;
                return (
                  <TouchableOpacity
                    key={item.id}
                    onPress={() => {
                      setSelectedSortItemId(item.id);
                      speakInstruction(item.label[lang], lang, soundOn);
                    }}
                    style={[styles.sortItemCard, active && styles.sortItemActive]}
                  >
                    <Ionicons name="hand-right" size={18} color={COLORS.primary} />
                    <Text style={styles.sortItemText}>{item.label[lang]}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <Text style={styles.sectionTitle}>2. Tap the Correct Bin:</Text>
            <View style={{ gap: 10 }}>
              {SORT_BINS.map((bin) => (
                <TouchableOpacity
                  key={bin.id}
                  onPress={() => handleSortIntoBin(bin.id)}
                  style={[styles.binCard, { borderColor: bin.color }]}
                >
                  <Ionicons name={bin.icon as any} size={22} color={bin.color} />
                  <Text style={styles.binText}>{bin.label[lang]}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        {/* LEVEL COMPLETE */}
        {view === "complete" && lastAward && (
          <Card style={styles.completeCard}>
            <Ionicons name="ribbon" size={64} color={COLORS.warning} />
            <Text style={styles.completeTitle}>{t.levelComplete}</Text>
            <Text style={styles.completeSub}>{lastAward.subtitle}</Text>

            <View style={styles.awardRow}>
              <View style={styles.awardBox}>
                <Text style={styles.awardVal}>+{lastAward.points}</Text>
                <Text style={styles.awardLbl}>Points</Text>
              </View>
              <View style={styles.awardBox}>
                <Text style={styles.awardVal}>🏅</Text>
                <Text style={styles.awardLbl}>{lastAward.badge}</Text>
              </View>
            </View>

            <PrimaryButton
              title={t.playNext}
              onPress={() => setView(lastAward.nextView)}
              style={{ width: "100%", marginTop: 18 }}
            />
            <PrimaryButton
              title={t.backHome}
              variant="outline"
              onPress={() => setView("hub")}
              style={{ width: "100%", marginTop: 10 }}
            />
          </Card>
        )}

        {/* LEADERBOARD */}
        {view === "leaderboard" && (
          <View style={{ gap: 12 }}>
            <Card style={{ gap: 10 }}>
              <Text style={styles.sectionTitle}>Your Guest Profile</Text>
              <TextInput
                value={playerName}
                onChangeText={(txt) => void savePlayerName(txt)}
                placeholder="Your Nickname"
                style={styles.input}
              />
              <Text style={styles.bodyText}>
                {t.yourScore}: {totalPoints} pts • Badges: {badges.join(", ") || "Play games to earn badges!"}
              </Text>
            </Card>

            <Text style={styles.sectionTitle}>{t.leaderboard}</Text>
            {leaderboard.map((entry, idx) => (
              <Card
                key={entry.id}
                style={entry.isMe ? { borderColor: COLORS.primary, backgroundColor: "#FBF7FF" } : undefined}
              >
                <View style={styles.lbRow}>
                  <Text style={styles.lbRank}>#{idx + 1}</Text>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.lbName}>{entry.name}</Text>
                    <Text style={styles.gameSub}>{entry.badge}</Text>
                  </View>
                  <Text style={styles.lbPts}>{entry.points} pts</Text>
                </View>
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
  container: { padding: SPACING.lg, paddingBottom: 40 },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: COLORS.white,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  miniLogo: { width: 130, height: 34 },
  langBar: { flexDirection: "row", gap: 8, marginBottom: 14 },
  langChip: {
    flex: 1,
    paddingVertical: 7,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: "center",
  },
  langChipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  langText: { fontSize: 12.5, fontWeight: "700", color: COLORS.textMuted },
  langTextActive: { color: COLORS.white },
  heroCard: {
    borderRadius: RADIUS.xl,
    padding: 20,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 18,
  },
  heroTitle: { fontSize: 22, fontWeight: "900", color: COLORS.white },
  heroSub: { fontSize: 12.5, color: "rgba(255,255,255,0.9)", marginTop: 4, lineHeight: 18 },
  scorePill: {
    marginTop: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(255,255,255,0.22)",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.full,
    alignSelf: "flex-start",
  },
  scorePillText: { fontSize: 12, fontWeight: "800", color: COLORS.white },
  sectionTitle: { fontSize: 16, fontWeight: "800", color: COLORS.text, marginBottom: 10 },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  gameTile: {
    width: "48%",
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    padding: 16,
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  gameIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  gameTitle: { fontSize: 14, fontWeight: "800", color: COLORS.text, textAlign: "center" },
  gameSub: { fontSize: 11.5, color: COLORS.textMuted, marginTop: 2 },
  viewTitle: { fontSize: 18, fontWeight: "900", color: COLORS.text, marginBottom: 4 },
  bodyText: { fontSize: 13.5, color: COLORS.textMuted, lineHeight: 20 },
  tabRow: { flexDirection: "row", gap: 8, marginVertical: 10 },
  miniTab: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: RADIUS.full, backgroundColor: COLORS.cardMuted },
  miniTabActive: { backgroundColor: COLORS.primary },
  miniTabText: { fontSize: 12, fontWeight: "700", color: COLORS.textMuted },
  layerRow: {
    borderLeftWidth: 4,
    backgroundColor: COLORS.bg,
    padding: 10,
    borderRadius: RADIUS.sm,
  },
  layerTitle: { fontSize: 14, fontWeight: "800", color: COLORS.text },
  layerDesc: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
  speechBubble: { flexDirection: "row", alignItems: "center", gap: 10, backgroundColor: "#FBF7FF", borderColor: COLORS.primary },
  speechText: { flex: 1, fontSize: 13.5, fontWeight: "700", color: COLORS.primaryDark, lineHeight: 19 },
  slotsRow: { flexDirection: "row", gap: 8 },
  slotBox: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.md,
    borderWidth: 1.5,
    borderStyle: "dashed",
    borderColor: COLORS.primary,
    padding: 8,
    alignItems: "center",
    minHeight: 68,
  },
  slotNum: { fontSize: 11, fontWeight: "900", color: COLORS.primary },
  slotLabel: { fontSize: 11, fontWeight: "700", color: COLORS.text, textAlign: "center", marginTop: 4 },
  quoteCard: { padding: 24, alignItems: "center" },
  quoteText: { fontSize: 18, fontWeight: "800", color: COLORS.text, textAlign: "center", lineHeight: 26 },
  mfBtn: {
    flex: 1,
    borderRadius: RADIUS.lg,
    paddingVertical: 15,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  mfBtnText: { fontSize: 16, fontWeight: "800", color: COLORS.white },
  sortItemCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: COLORS.white,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    padding: 14,
  },
  sortItemActive: { borderColor: COLORS.primary, backgroundColor: "#FBF7FF" },
  sortItemText: { fontSize: 14.5, fontWeight: "800", color: COLORS.text },
  binCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: COLORS.white,
    borderWidth: 2,
    borderRadius: RADIUS.lg,
    padding: 16,
  },
  binText: { fontSize: 15, fontWeight: "800", color: COLORS.text },
  completeCard: { alignItems: "center", padding: 24 },
  completeTitle: { fontSize: 24, fontWeight: "900", color: COLORS.primaryDark, marginTop: 10 },
  completeSub: { fontSize: 14, color: COLORS.textMuted, textAlign: "center", marginTop: 6 },
  awardRow: { flexDirection: "row", gap: 12, marginTop: 18, width: "100%" },
  awardBox: {
    flex: 1,
    backgroundColor: COLORS.bg,
    borderRadius: RADIUS.md,
    padding: 12,
    alignItems: "center",
  },
  awardVal: { fontSize: 20, fontWeight: "900", color: COLORS.primary },
  awardLbl: { fontSize: 12, fontWeight: "700", color: COLORS.textMuted, marginTop: 2, textAlign: "center" },
  input: { backgroundColor: COLORS.bg, borderWidth: 1, borderColor: COLORS.border, borderRadius: RADIUS.md, paddingHorizontal: 12, paddingVertical: 9, fontSize: 14 },
  lbRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  lbRank: { fontSize: 18, fontWeight: "900", color: COLORS.primary, width: 34 },
  lbName: { fontSize: 15, fontWeight: "800", color: COLORS.text },
  lbPts: { fontSize: 15, fontWeight: "900", color: COLORS.primaryDark },
});

