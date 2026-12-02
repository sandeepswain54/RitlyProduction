import React, { useEffect, useRef, useState } from "react";
import {
  Alert,
  Animated,
  Easing,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { COLORS, GRADIENTS, RADIUS } from "../constants/theme";
import { Card, PrimaryButton } from "./UiComponents";
import {
  EXPLORER_PRODUCTS,
  FOLD_STEPS,
  KIT_ITEMS,
  STORY_SLIDES,
} from "../constants/learnGamesData";
import { speakInstruction, type GameLang } from "../utils/speech";

// ---------------------------------------------------------------------------
// 1. AI GUIDE STORY INTRO (Panel 1)
// ---------------------------------------------------------------------------
export function StoryIntroView({
  lang,
  soundOn,
  onComplete,
}: {
  lang: GameLang;
  soundOn: boolean;
  onComplete: () => void;
}) {
  const [idx, setIdx] = useState(0);
  const slide = STORY_SLIDES[idx];
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    progress.setValue(0);
    Animated.timing(progress, {
      toValue: 1,
      duration: 4500,
      useNativeDriver: false,
    }).start();
    speakInstruction(`${slide.girl[lang]} ${slide.ai[lang]}`, lang, soundOn);
  }, [idx, lang, soundOn, slide, progress]);

  const widthInterp = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ["10%", "100%"],
  });

  return (
    <View style={{ gap: 14 }}>
      <Card style={styles.storyStage}>
        <View style={styles.bubbleRow}>
          <View style={styles.avatarGirl}>
            <Ionicons name="person" size={26} color={COLORS.accent} />
          </View>
          <View style={styles.bubbleLeft}>
            <Text style={styles.bubbleTxt}>{slide.girl[lang]}</Text>
          </View>
        </View>

        <View style={[styles.bubbleRow, { marginTop: 14 }]}>
          <View style={styles.bubbleRight}>
            <Text style={[styles.bubbleTxt, { color: COLORS.primaryDark }]}>
              {slide.ai[lang]}
            </Text>
          </View>
          <LinearGradient colors={GRADIENTS.primary} style={styles.avatarAi}>
            <Ionicons name="sparkles" size={22} color={COLORS.white} />
          </LinearGradient>
        </View>
      </Card>

      <Card style={styles.audioBarCard}>
        <TouchableOpacity
          onPress={() => speakInstruction(`${slide.girl[lang]} ${slide.ai[lang]}`, lang, soundOn)}
          style={styles.playCircle}
        >
          <Ionicons name="volume-high" size={18} color={COLORS.white} />
        </TouchableOpacity>
        <View style={styles.audioTrack}>
          <Animated.View style={[styles.audioFill, { width: widthInterp }]} />
        </View>
        <Text style={styles.stepTag}>
          {idx + 1}/{STORY_SLIDES.length}
        </Text>
      </Card>

      <PrimaryButton
        title={idx + 1 < STORY_SLIDES.length ? "Next Story >" : "Start Reusable Pad Game >"}
        onPress={() => {
          if (idx + 1 < STORY_SLIDES.length) setIdx((i) => i + 1);
          else onComplete();
        }}
      />
    </View>
  );
}

// ---------------------------------------------------------------------------
// 2. 3D INTERACTIVE FOLD THE REUSABLE PAD (Panel 3)
// ---------------------------------------------------------------------------
export function FoldPad3DGame({
  lang,
  soundOn,
  onComplete,
}: {
  lang: GameLang;
  soundOn: boolean;
  onComplete: () => void;
}) {
  const [stepIdx, setStepIdx] = useState(0);
  const leftAnim = useRef(new Animated.Value(0)).current;
  const rightAnim = useRef(new Animated.Value(0)).current;
  const topAnim = useRef(new Animated.Value(0)).current;
  const snapAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    speakInstruction(FOLD_STEPS[stepIdx].hint[lang], lang, soundOn);
  }, [stepIdx, lang, soundOn]);

  const resetAll = () => {
    setStepIdx(0);
    leftAnim.setValue(0);
    rightAnim.setValue(0);
    topAnim.setValue(0);
    snapAnim.setValue(1);
  };

  const handleFoldLeft = () => {
    if (stepIdx !== 0) return;
    Animated.spring(leftAnim, { toValue: 1, friction: 6, useNativeDriver: true }).start();
    setStepIdx(1);
  };

  const handleFoldRight = () => {
    if (stepIdx !== 1) return;
    Animated.spring(rightAnim, { toValue: 1, friction: 6, useNativeDriver: true }).start();
    setStepIdx(2);
  };

  const handleFoldTop = () => {
    if (stepIdx !== 2) return;
    Animated.spring(topAnim, { toValue: 1, friction: 6, useNativeDriver: true }).start();
    setStepIdx(3);
  };

  const handleSnap = () => {
    if (stepIdx !== 3) return;
    Animated.sequence([
      Animated.spring(snapAnim, { toValue: 1.12, friction: 4, useNativeDriver: true }),
      Animated.spring(snapAnim, { toValue: 1, friction: 5, useNativeDriver: true }),
    ]).start(() => {
      onComplete();
    });
  };

  const leftTransform = {
    transform: [
      { perspective: 900 },
      {
        translateX: leftAnim.interpolate({ inputRange: [0, 1], outputRange: [0, 42] }),
      },
      {
        rotateY: leftAnim.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "165deg"] }),
      },
    ],
  };

  const rightTransform = {
    transform: [
      { perspective: 900 },
      {
        translateX: rightAnim.interpolate({ inputRange: [0, 1], outputRange: [0, -42] }),
      },
      {
        rotateY: rightAnim.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "-165deg"] }),
      },
    ],
  };

  const topTransform = {
    transform: [
      { perspective: 900 },
      {
        translateY: topAnim.interpolate({ inputRange: [0, 1], outputRange: [0, 44] }),
      },
      {
        rotateX: topAnim.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "-160deg"] }),
      },
    ],
  };

  return (
    <View style={{ gap: 14 }}>
      <Card style={styles.hintCard}>
        <TouchableOpacity
          onPress={() => speakInstruction(FOLD_STEPS[stepIdx].hint[lang], lang, soundOn)}
          style={styles.playCircle}
        >
          <Ionicons name="volume-high" size={18} color={COLORS.white} />
        </TouchableOpacity>
        <Text style={styles.hintText}>{FOLD_STEPS[stepIdx].hint[lang]}</Text>
      </Card>

      <View style={styles.foldStageRow}>
        {/* 3D Interactive Pad Canvas */}
        <Animated.View style={[styles.padBoard, { transform: [{ scale: snapAnim }] }]}>
          <View style={styles.padAssembly}>
            {/* Left 3D Wing */}
            <TouchableOpacity activeOpacity={0.85} onPress={handleFoldLeft}>
              <Animated.View
                style={[
                  styles.wing,
                  styles.wingLeft,
                  leftTransform,
                  stepIdx === 0 && styles.activePulse,
                ]}
              >
                <View style={styles.snapDot} />
                {stepIdx === 0 && <Ionicons name="arrow-forward" size={16} color={COLORS.white} />}
              </Animated.View>
            </TouchableOpacity>

            {/* Center 3D Pad Core */}
            <View style={styles.padCore}>
              <TouchableOpacity activeOpacity={0.85} onPress={handleFoldTop}>
                <Animated.View
                  style={[
                    styles.padTopFlap,
                    topTransform,
                    stepIdx === 2 && styles.activePulse,
                  ]}
                >
                  {stepIdx === 2 && <Ionicons name="arrow-down" size={18} color={COLORS.white} />}
                </Animated.View>
              </TouchableOpacity>

              <View style={styles.padAbsorbentStrip}>
                <Ionicons name="flower" size={24} color={COLORS.primaryLight} />
              </View>

              <TouchableOpacity
                activeOpacity={0.85}
                onPress={handleSnap}
                style={[styles.snapCenterBtn, stepIdx === 3 && styles.activePulse]}
              >
                <Ionicons
                  name={stepIdx === 3 ? "lock-open" : "ellipse"}
                  size={16}
                  color={stepIdx === 3 ? COLORS.white : COLORS.primary}
                />
                {stepIdx === 3 && <Text style={styles.snapTxt}>SNAP</Text>}
              </TouchableOpacity>
            </View>

            {/* Right 3D Wing */}
            <TouchableOpacity activeOpacity={0.85} onPress={handleFoldRight}>
              <Animated.View
                style={[
                  styles.wing,
                  styles.wingRight,
                  rightTransform,
                  stepIdx === 1 && styles.activePulse,
                ]}
              >
                <View style={styles.snapDot} />
                {stepIdx === 1 && <Ionicons name="arrow-back" size={16} color={COLORS.white} />}
              </Animated.View>
            </TouchableOpacity>
          </View>
        </Animated.View>

        {/* Right Step Progress Rail */}
        <View style={styles.rail}>
          {FOLD_STEPS.map((st, i) => {
            const done = i < stepIdx;
            const current = i === stepIdx;
            return (
              <View
                key={st.id}
                style={[
                  styles.railBox,
                  done && { borderColor: COLORS.success, backgroundColor: COLORS.successSoft },
                  current && { borderColor: COLORS.accent, borderWidth: 2 },
                ]}
              >
                <Ionicons
                  name={done ? "checkmark-circle" : current ? "hand-left" : "lock-closed"}
                  size={18}
                  color={done ? COLORS.success : current ? COLORS.accent : COLORS.textLight}
                />
                <Text style={styles.railNum}>{i + 1}</Text>
              </View>
            );
          })}
        </View>
      </View>

      <View style={{ flexDirection: "row", gap: 10 }}>
        <PrimaryButton title="Reset" variant="outline" onPress={resetAll} style={{ flex: 1 }} />
        <PrimaryButton
          title={FOLD_STEPS[stepIdx].label[lang]}
          onPress={() => {
            if (stepIdx === 0) handleFoldLeft();
            else if (stepIdx === 1) handleFoldRight();
            else if (stepIdx === 2) handleFoldTop();
            else handleSnap();
          }}
          style={{ flex: 2 }}
        />
      </View>
    </View>
  );
}

// ---------------------------------------------------------------------------
// 3. PERIOD EMERGENCY KIT PACKING (Panel 4)
// ---------------------------------------------------------------------------
export function EmergencyKitGame({
  lang,
  soundOn,
  onComplete,
}: {
  lang: GameLang;
  soundOn: boolean;
  onComplete: () => void;
}) {
  const [packedIds, setPackedIds] = useState<string[]>([]);
  const kitScale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    speakInstruction(
      lang === "hi"
        ? "अपने पीरियड इमरजेंसी किट में जरूरी सामान पैक करें।"
        : lang === "or"
        ? "ଆପଣଙ୍କ ପିରିୟଡ୍ ଏମର୍ଜେନ୍ସି କିଟ୍‌ରେ ଆବଶ୍ୟକୀୟ ସାମଗ୍ରୀ ପ୍ୟାକ୍ କରନ୍ତୁ।"
        : "Tap the essential items to pack your pink Period Emergency Kit!",
      lang,
      soundOn
    );
  }, [lang, soundOn]);

  const togglePack = (id: string) => {
    Animated.sequence([
      Animated.timing(kitScale, { toValue: 1.05, duration: 120, useNativeDriver: true }),
      Animated.timing(kitScale, { toValue: 1, duration: 120, useNativeDriver: true }),
    ]).start();

    setPackedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleCheck = () => {
    const pickedWrong = packedIds.some(
      (id) => !KIT_ITEMS.find((k) => k.id === id)?.essential
    );
    const essentialCount = KIT_ITEMS.filter((k) => k.essential).length;
    const pickedEssentials = packedIds.filter(
      (id) => KIT_ITEMS.find((k) => k.id === id)?.essential
    ).length;

    if (pickedWrong) {
      Alert.alert("Oops!", "Remove non-essential items (like Sugary Soda) from your hygiene kit.");
      return;
    }
    if (pickedEssentials < essentialCount) {
      Alert.alert("Almost Done!", `Pack all ${essentialCount} essential items into your kit.`);
      return;
    }
    setPackedIds([]);
    onComplete();
  };

  return (
    <View style={{ gap: 14 }}>
      {/* 3D Styled Pink Kit Case */}
      <Animated.View style={[styles.kitCase, { transform: [{ scale: kitScale }] }]}>
        <LinearGradient colors={["#F472B6", "#EC4899"]} style={styles.kitLid}>
          <Ionicons name="briefcase" size={22} color={COLORS.white} />
          <Text style={styles.kitTitle}>Period Emergency Kit ({packedIds.length}/5)</Text>
        </LinearGradient>
        <View style={styles.kitInterior}>
          {packedIds.length === 0 ? (
            <Text style={styles.kitEmpty}>Tap items below to pack into compartments</Text>
          ) : (
            <View style={styles.kitChipWrap}>
              {packedIds.map((id) => {
                const it = KIT_ITEMS.find((k) => k.id === id);
                if (!it) return null;
                return (
                  <View key={id} style={styles.kitPackedBadge}>
                    <Ionicons name={it.icon as any} size={14} color={it.color} />
                    <Text style={styles.kitPackedText}>{it.label[lang]}</Text>
                  </View>
                );
              })}
            </View>
          )}
        </View>
      </Animated.View>

      <View style={styles.kitGrid}>
        {KIT_ITEMS.map((item) => {
          const active = packedIds.includes(item.id);
          return (
            <TouchableOpacity
              key={item.id}
              onPress={() => togglePack(item.id)}
              style={[styles.kitItemTile, active && styles.kitItemTileActive]}
            >
              <View style={[styles.kitIconBox, { backgroundColor: `${item.color}18` }]}>
                <Ionicons name={item.icon as any} size={22} color={item.color} />
              </View>
              <Text style={styles.kitItemLabel}>{item.label[lang]}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <PrimaryButton title="Check Kit" onPress={handleCheck} />
    </View>
  );
}

// ---------------------------------------------------------------------------
// 4. 360° 3D PRODUCT EXPLORER (Panel 5)
// ---------------------------------------------------------------------------
export function ProductExplorer3DGame({
  lang,
  soundOn,
  onComplete,
}: {
  lang: GameLang;
  soundOn: boolean;
  onComplete: () => void;
}) {
  const [prodIdx, setProdIdx] = useState(0);
  const spinAnim = useRef(new Animated.Value(0)).current;
  const prod = EXPLORER_PRODUCTS[prodIdx];

  const triggerSpin = () => {
    spinAnim.setValue(0);
    Animated.timing(spinAnim, {
      toValue: 1,
      duration: 1100,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  };

  useEffect(() => {
    triggerSpin();
    speakInstruction(
      lang === "hi"
        ? "उत्पाद को 360 डिग्री घुमाएं और सही नाम चुनें।"
        : lang === "or"
        ? "ଉତ୍ପାଦକୁ ୩୬୦ ଡିଗ୍ରୀ ଘୁରାଇ ସଠିକ୍ ନାମ ବାଛନ୍ତୁ।"
        : "Spin the 3D product and choose its correct name!",
      lang,
      soundOn
    );
  }, [prodIdx, lang, soundOn]);

  const rotateY = spinAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "360deg"],
  });

  const handlePick = (optIdx: number) => {
    if (optIdx === prod.correctIdx) {
      speakInstruction(prod.name[lang], lang, soundOn);
      if (prodIdx + 1 < EXPLORER_PRODUCTS.length) {
        setProdIdx((i) => i + 1);
      } else {
        setProdIdx(0);
        onComplete();
      }
    } else {
      Alert.alert("Try Again", "Read the Product Details card and spin the 3D view!");
    }
  };

  return (
    <View style={{ gap: 14 }}>
      <View style={styles.explorerRow}>
        {/* 360° Spinning 3D Pedestal */}
        <TouchableOpacity activeOpacity={0.9} onPress={triggerSpin} style={styles.pedestalCard}>
          <Animated.View
            style={[
              styles.spinObject,
              {
                backgroundColor: `${prod.color}18`,
                borderColor: prod.color,
                transform: [{ perspective: 800 }, { rotateY }],
              },
            ]}
          >
            <Ionicons name={prod.icon as any} size={46} color={prod.color} />
          </Animated.View>
          <View style={styles.spinRing}>
            <Ionicons name="sync" size={14} color={COLORS.primary} />
            <Text style={styles.spinTxt}>360° Tap to Spin</Text>
          </View>
        </TouchableOpacity>

        {/* Product Details Card */}
        <Card style={{ flex: 1, padding: 12 }}>
          <Text style={styles.detailsHdr}>Product Details</Text>
          <View style={{ gap: 6, marginTop: 6 }}>
            {prod.bullets[lang].map((b, i) => (
              <View key={i} style={{ flexDirection: "row", gap: 6, alignItems: "center" }}>
                <Ionicons name="checkmark-circle" size={14} color={COLORS.primary} />
                <Text style={styles.bulletTxt}>{b}</Text>
              </View>
            ))}
          </View>
        </Card>
      </View>

      <View style={styles.kitGrid}>
        {prod.options.map((opt, idx) => (
          <TouchableOpacity
            key={opt}
            onPress={() => handlePick(idx)}
            style={styles.optionBtn}
          >
            <Text style={styles.optionBtnTxt}>{opt}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  storyStage: { backgroundColor: "#FBF7FF", borderColor: COLORS.primary, padding: 16 },
  bubbleRow: { flexDirection: "row", alignItems: "flex-end", gap: 10 },
  avatarGirl: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: COLORS.accentSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarAi: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: "center",
    justifyContent: "center",
  },
  bubbleLeft: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  bubbleRight: {
    flex: 1,
    backgroundColor: COLORS.primarySoft,
    borderRadius: RADIUS.lg,
    padding: 12,
  },
  bubbleTxt: { fontSize: 13.5, fontWeight: "700", color: COLORS.text, lineHeight: 19 },
  audioBarCard: { flexDirection: "row", alignItems: "center", gap: 10, padding: 12 },
  playCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  audioTrack: {
    flex: 1,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.primarySoft,
    overflow: "hidden",
  },
  audioFill: { height: "100%", backgroundColor: COLORS.accent },
  stepTag: { fontSize: 12, fontWeight: "800", color: COLORS.textMuted },

  hintCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "#FBF7FF",
    borderColor: COLORS.primary,
    padding: 12,
  },
  hintText: { flex: 1, fontSize: 13.5, fontWeight: "700", color: COLORS.primaryDark },
  foldStageRow: { flexDirection: "row", gap: 10, alignItems: "center" },
  padBoard: {
    flex: 1,
    backgroundColor: "#FDF2F8",
    borderRadius: RADIUS.xl,
    borderWidth: 1.5,
    borderColor: "#FBCFE8",
    paddingVertical: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  padAssembly: { flexDirection: "row", alignItems: "center", justifyContent: "center" },
  wing: {
    width: 48,
    height: 82,
    backgroundColor: "#C084FC",
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: COLORS.primary,
  },
  wingLeft: { borderTopRightRadius: 4, borderBottomRightRadius: 4, marginRight: -6 },
  wingRight: { borderTopLeftRadius: 4, borderBottomLeftRadius: 4, marginLeft: -6 },
  snapDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: COLORS.white, marginBottom: 4 },
  padCore: {
    width: 102,
    height: 178,
    backgroundColor: "#A855F7",
    borderRadius: 44,
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
    borderWidth: 2,
    borderColor: COLORS.primaryDark,
    zIndex: 2,
  },
  padTopFlap: {
    width: 78,
    height: 46,
    backgroundColor: "#D8B4FE",
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    borderColor: COLORS.primary,
  },
  padAbsorbentStrip: {
    width: 72,
    height: 66,
    backgroundColor: "#FAF5FF",
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
  },
  snapCenterBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: COLORS.white,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  snapTxt: { fontSize: 10, fontWeight: "900", color: COLORS.white },
  activePulse: {
    backgroundColor: COLORS.accent,
    borderColor: COLORS.white,
    shadowColor: COLORS.accent,
    shadowOpacity: 0.45,
    shadowRadius: 8,
    elevation: 6,
  },
  rail: { gap: 8 },
  railBox: {
    width: 48,
    height: 48,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: "center",
    justifyContent: "center",
  },
  railNum: { fontSize: 10, fontWeight: "800", color: COLORS.textMuted },

  kitCase: {
    borderRadius: RADIUS.xl,
    overflow: "hidden",
    borderWidth: 2,
    borderColor: "#EC4899",
    backgroundColor: COLORS.white,
  },
  kitLid: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  kitTitle: { fontSize: 15, fontWeight: "900", color: COLORS.white },
  kitInterior: { padding: 14, minHeight: 84, justifyContent: "center", backgroundColor: "#FFF5F9" },
  kitEmpty: { fontSize: 12.5, color: COLORS.textMuted, textAlign: "center", fontWeight: "600" },
  kitChipWrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  kitPackedBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: COLORS.white,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: "#FBCFE8",
  },
  kitPackedText: { fontSize: 11.5, fontWeight: "700", color: COLORS.text },
  kitGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  kitItemTile: {
    width: "48%",
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    padding: 12,
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: COLORS.border,
  },
  kitItemTileActive: { borderColor: COLORS.accent, backgroundColor: "#FFF5F9" },
  kitIconBox: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center", marginBottom: 6 },
  kitItemLabel: { fontSize: 12.5, fontWeight: "800", color: COLORS.text, textAlign: "center" },

  explorerRow: { flexDirection: "row", gap: 10, alignItems: "stretch" },
  pedestalCard: {
    width: 145,
    backgroundColor: "#FDF4FF",
    borderRadius: RADIUS.xl,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    padding: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  spinObject: {
    width: 92,
    height: 92,
    borderRadius: 46,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  spinRing: { flexDirection: "row", alignItems: "center", gap: 4, marginTop: 10 },
  spinTxt: { fontSize: 11, fontWeight: "800", color: COLORS.primary },
  detailsHdr: { fontSize: 14, fontWeight: "900", color: COLORS.primaryDark },
  bulletTxt: { fontSize: 11.5, color: COLORS.text, flex: 1, fontWeight: "600" },
  optionBtn: {
    width: "48%",
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.md,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    paddingVertical: 14,
    paddingHorizontal: 10,
    alignItems: "center",
  },
  optionBtnTxt: { fontSize: 13, fontWeight: "800", color: COLORS.text, textAlign: "center" },
});

