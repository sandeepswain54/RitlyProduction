import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Animated,
  Image,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  RecordingPresets,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
  useAudioRecorder,
} from "expo-audio";
import * as Speech from "expo-speech";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { COLORS, RADIUS, SPACING } from "../../constants/theme";
import { LANG_OPTIONS } from "../../constants/learnGamesData";
import type { GameLang } from "../../utils/speech";

const GREETINGS: Record<GameLang, string> = {
  en: "Hi! I am Riya. Ask me anything about periods, reusable pads, or hygiene!",
  hi: "नमस्ते! मैं रिया हूँ। पीरियड्स, रीयूज़ेबल पैड या स्वच्छता के बारे में कुछ भी पूछें!",
  or: "ନମସ୍କାର! ମୁଁ ରିୟା। ଋତୁସ୍ରାବ, ପୁନଃବ୍ୟବହାରଯୋଗ୍ୟ ପ୍ୟାଡ୍ କିମ୍ବା ସ୍ୱଚ୍ଛତା ବିଷୟରେ ପଚାରନ୍ତୁ!",
};

const PLACEHOLDERS: Record<GameLang, string> = {
  en: "Type or tap mic to speak...",
  hi: "लिखें या बोलने के लिए माइक दबाएं...",
  or: "ଲେଖନ୍ତୁ କିମ୍ବା କହିବା ପାଇଁ ମାଇକ୍ ଦବାନ୍ତୁ...",
};

const LOCALES: Record<GameLang, string> = {
  en: "en-IN",
  hi: "hi-IN",
  or: "or-IN",
};

const API_BASE = process.env.EXPO_PUBLIC_API_URL || "https://ritlyproduction.vercel.app";

function uint8ArrayToBase64(bytes: Uint8Array): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  let out = "";
  const len = bytes.length;
  for (let i = 0; i < len; i += 3) {
    const b1 = bytes[i];
    const b2 = i + 1 < len ? bytes[i + 1] : 0;
    const b3 = i + 2 < len ? bytes[i + 2] : 0;
    out += chars[b1 >> 2];
    out += chars[((b1 & 3) << 4) | (b2 >> 4)];
    out += i + 1 < len ? chars[((b2 & 15) << 2) | (b3 >> 6)] : "=";
    out += i + 2 < len ? chars[b3 & 63] : "=";
  }
  return out;
}

function uriToBase64(uri: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.onload = () => {
      try {
        const buffer = xhr.response as ArrayBuffer;
        if (!buffer || buffer.byteLength === 0) {
          reject(new Error("Recorded audio file is empty."));
          return;
        }
        resolve(uint8ArrayToBase64(new Uint8Array(buffer)));
      } catch (e) {
        reject(e);
      }
    };
    xhr.onerror = () => reject(new Error("Could not read local audio file."));
    xhr.responseType = "arraybuffer";
    xhr.open("GET", uri, true);
    xhr.send(null);
  });
}

export function HumanAICompanionScreen({ navigation }: { navigation: any }) {
  const [lang, setLang] = useState<GameLang>("en");
  const [soundOn, setSoundOn] = useState(true);
  const [aiMessage, setAiMessage] = useState(GREETINGS.en);
  const [inputText, setInputText] = useState("");
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [mouthOpen, setMouthOpen] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const audioRecorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const breathAnim = useRef(new Animated.Value(1)).current;
  const mouthAnim = useRef(new Animated.Value(0)).current;
  const speakTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Subtle idle breathing animation
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(breathAnim, { toValue: 1.015, duration: 2200, useNativeDriver: true }),
        Animated.timing(breathAnim, { toValue: 1, duration: 2200, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => {
      loop.stop();
      Speech.stop();
    };
  }, [breathAnim]);

  // Smooth real-time lip-sync mouth movement while speaking
  useEffect(() => {
    if (!isSpeaking) {
      setMouthOpen(false);
      mouthAnim.setValue(0);
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(mouthAnim, { toValue: 1, duration: 95, useNativeDriver: true }),
        Animated.timing(mouthAnim, { toValue: 0.2, duration: 85, useNativeDriver: true }),
        Animated.timing(mouthAnim, { toValue: 0.9, duration: 110, useNativeDriver: true }),
        Animated.timing(mouthAnim, { toValue: 0, duration: 90, useNativeDriver: true }),
      ])
    );
    loop.start();
    const interval = setInterval(() => {
      setMouthOpen((m) => !m);
    }, 145);
    return () => {
      loop.stop();
      clearInterval(interval);
    };
  }, [isSpeaking, mouthAnim]);

  // Mic listening pulse ring
  useEffect(() => {
    if (!isListening) {
      pulseAnim.setValue(1);
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.24, duration: 550, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 550, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [isListening, pulseAnim]);

  const speakText = (text: string, targetLang: GameLang) => {
    Speech.stop();
    if (speakTimerRef.current) {
      clearTimeout(speakTimerRef.current);
      speakTimerRef.current = null;
    }
    if (!text.trim()) {
      setIsSpeaking(false);
      return;
    }
    // Guarantee mouth animation runs for natural duration even if device lacks a TTS locale (e.g. Odia)
    const estMs = Math.min(9000, Math.max(2600, text.length * 65));
    setIsSpeaking(true);
    speakTimerRef.current = setTimeout(() => {
      setIsSpeaking(false);
    }, estMs);

    if (!soundOn) return;
    Speech.speak(text, {
      language: LOCALES[targetLang] || "en-IN",
      rate: 0.94,
      pitch: 1.06,
      onDone: () => {
        if (speakTimerRef.current) clearTimeout(speakTimerRef.current);
        setIsSpeaking(false);
      },
      onStopped: () => {
        if (speakTimerRef.current) clearTimeout(speakTimerRef.current);
        setIsSpeaking(false);
      },
      onError: () => {
        // Let fallback timer finish the lip-sync animation
      },
    });
  };

  useEffect(() => {
    const greet = GREETINGS[lang];
    setAiMessage(greet);
    speakText(greet, lang);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);

  const sendToAI = async (payload: { text?: string; audioBase64?: string; mimeType?: string }) => {
    setIsAnalyzing(true);
    try {
      const res = await fetch(`${API_BASE}/api/ai/companion`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          language: lang,
          text: payload.text,
          audioBase64: payload.audioBase64,
          mimeType: payload.mimeType || "audio/mp4",
        }),
      });
      const json = await res.json();
      if (json.transcript) {
        setInputText(json.transcript);
      }
      const reply = json.reply || GREETINGS[lang];
      setAiMessage(reply);
      speakText(reply, lang);
    } catch {
      Alert.alert("Connection Error", "Could not reach AI Companion. Check your internet connection.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleMicPress = async () => {
    if (isAnalyzing) return;

    if (isListening) {
      // Stop recording and restore speaker playback mode before TTS
      setIsListening(false);
      try {
        await audioRecorder.stop();
        await setAudioModeAsync({
          allowsRecording: false,
          playsInSilentMode: true,
        });
        const uri = audioRecorder.uri || audioRecorder.getStatus()?.url;
        if (!uri) {
          Alert.alert("Audio Error", "No recording URI was produced. Please try again.");
          return;
        }
        const base64 = await uriToBase64(uri);
        if (!base64 || base64.length < 50) {
          Alert.alert("Audio Empty", "Please hold or speak clearly into the mic and tap again.");
          return;
        }
        const mimeType = uri.endsWith(".3gp")
          ? "audio/3gpp"
          : uri.endsWith(".wav")
          ? "audio/wav"
          : uri.endsWith(".aac")
          ? "audio/aac"
          : "audio/mp4";
        await sendToAI({ audioBase64: base64, mimeType });
      } catch (err: any) {
        Alert.alert("Audio Error", err?.message || "Could not process voice recording.");
      }
      return;
    }

    // Start recording
    Speech.stop();
    setIsSpeaking(false);
    const perm = await requestRecordingPermissionsAsync();
    if (!perm.granted) {
      Alert.alert("Microphone Permission", "Please allow microphone access to speak with Riya.");
      return;
    }

    try {
      await setAudioModeAsync({
        allowsRecording: true,
        playsInSilentMode: true,
      });
      await audioRecorder.prepareToRecordAsync();
      audioRecorder.record();
      setIsListening(true);
    } catch (err: any) {
      Alert.alert("Mic Error", err?.message || "Could not start microphone recording.");
    }
  };

  const handleSendText = () => {
    if (!inputText.trim() || isAnalyzing) return;
    const q = inputText.trim();
    void sendToAI({ text: q });
  };

  return (
    <View style={styles.root}>
      {/* Realistic Full-Bleed Human AI Portrait with Lip-Sync Frame Switching */}
      <Animated.View
        style={[
          styles.avatarWrap,
          {
            transform: [
              { scale: breathAnim },
              { translateY: mouthOpen ? -2 : 0 },
            ],
          },
        ]}
      >
        <Image
          source={require("../../assets/ai-avatar-idle.jpg")}
          style={styles.avatarImg}
          resizeMode="cover"
          fadeDuration={0}
        />
        <Animated.Image
          source={require("../../assets/ai-avatar-speaking.jpg")}
          style={[styles.avatarImg, styles.avatarOverlay, { opacity: mouthAnim }]}
          resizeMode="cover"
          fadeDuration={0}
        />
      </Animated.View>

      {/* Top Gradient Vignette + Controls */}
      <LinearGradient
        colors={["rgba(30,17,42,0.55)", "transparent", "rgba(30,17,42,0.75)"]}
        style={styles.vignette}
      >
        <SafeAreaView style={styles.safe}>
          {/* Top Bar */}
          <View style={styles.topBar}>
            <TouchableOpacity
              onPress={() => {
                Speech.stop();
                navigation.goBack();
              }}
              style={styles.circleBtn}
            >
              <Ionicons name="chevron-back" size={20} color={COLORS.text} />
            </TouchableOpacity>

            <View style={styles.logoPill}>
              <Image
                source={require("../../assets/ritly-logo.jpg")}
                style={styles.logoImg}
                resizeMode="contain"
              />
            </View>

            <TouchableOpacity
              onPress={() => {
                if (soundOn) Speech.stop();
                setSoundOn((s) => !s);
              }}
              style={styles.circleBtn}
            >
              <Ionicons
                name={soundOn ? "volume-high" : "volume-mute"}
                size={19}
                color={COLORS.primary}
              />
            </TouchableOpacity>
          </View>

          {/* Language Selector */}
          <View style={styles.langPillRow}>
            {LANG_OPTIONS.map((l) => {
              const active = lang === l.code;
              return (
                <TouchableOpacity
                  key={l.code}
                  onPress={() => setLang(l.code)}
                  style={[styles.langChip, active && styles.langChipActive]}
                >
                  <Text style={[styles.langTxt, active && styles.langTxtActive]}>
                    {l.native}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={{ flex: 1 }} />

          {/* Bottom Interactive HUD */}
          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : undefined}
            style={styles.bottomHud}
          >
            {/* AI Speech Bubble */}
            <View style={styles.speechBubble}>
              <Ionicons
                name={isSpeaking ? "pulse" : "sparkles"}
                size={20}
                color={COLORS.primary}
              />
              <Text style={styles.speechText}>{aiMessage}</Text>
              <TouchableOpacity onPress={() => speakText(aiMessage, lang)}>
                <Ionicons name="volume-high" size={20} color={COLORS.primary} />
              </TouchableOpacity>
            </View>

            {/* Glowing Mic Button */}
            <View style={styles.micSection}>
              <Animated.View
                style={[styles.pulseRing, { transform: [{ scale: pulseAnim }] }]}
              >
                <TouchableOpacity activeOpacity={0.85} onPress={handleMicPress}>
                  <LinearGradient
                    colors={isListening ? ["#EF4444", "#EC4899"] : ["#EC4899", "#9333EA"]}
                    style={styles.micBtn}
                  >
                    {isAnalyzing ? (
                      <ActivityIndicator color={COLORS.white} size="large" />
                    ) : (
                      <Ionicons
                        name={isListening ? "stop" : "mic"}
                        size={32}
                        color={COLORS.white}
                      />
                    )}
                  </LinearGradient>
                </TouchableOpacity>
              </Animated.View>
              <Text style={styles.micStatus}>
                {isAnalyzing
                  ? "Analyzing..."
                  : isListening
                  ? "Listening... Tap to Send"
                  : isSpeaking
                  ? "Riya is speaking..."
                  : "Tap Mic to Ask"}
              </Text>
            </View>

            {/* Bottom Text Input Bar */}
            <View style={styles.inputBar}>
              <Ionicons name="chatbubble-outline" size={18} color={COLORS.primary} />
              <TextInput
                value={inputText}
                onChangeText={setInputText}
                placeholder={PLACEHOLDERS[lang]}
                placeholderTextColor={COLORS.textLight}
                style={styles.input}
                onSubmitEditing={handleSendText}
              />
              <TouchableOpacity onPress={handleSendText} style={styles.sendBtn}>
                <Ionicons name="send" size={16} color={COLORS.white} />
              </TouchableOpacity>
            </View>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#1E112A" },
  avatarWrap: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0 },
  avatarImg: { width: "100%", height: "100%" },
  avatarOverlay: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0 },
  vignette: { flex: 1 },
  safe: { flex: 1, paddingHorizontal: SPACING.lg, paddingBottom: 14 },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 4,
  },
  circleBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "rgba(255,255,255,0.92)",
    alignItems: "center",
    justifyContent: "center",
  },
  logoPill: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.full,
    paddingHorizontal: 14,
    paddingVertical: 5,
  },
  logoImg: { width: 120, height: 28 },
  langPillRow: {
    flexDirection: "row",
    alignSelf: "center",
    backgroundColor: "rgba(255,255,255,0.92)",
    borderRadius: RADIUS.full,
    padding: 4,
    gap: 4,
    marginTop: 10,
  },
  langChip: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
  },
  langChipActive: { backgroundColor: COLORS.primary },
  langTxt: { fontSize: 12.5, fontWeight: "700", color: COLORS.text },
  langTxtActive: { color: COLORS.white },
  bottomHud: { gap: 14 },
  speechBubble: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "rgba(255,255,255,0.96)",
    borderRadius: RADIUS.xl,
    paddingHorizontal: 16,
    paddingVertical: 14,
    shadowColor: "#000",
    shadowOpacity: 0.18,
    shadowRadius: 12,
    elevation: 6,
  },
  speechText: {
    flex: 1,
    fontSize: 14.5,
    fontWeight: "800",
    color: COLORS.text,
    lineHeight: 20,
  },
  micSection: { alignItems: "center", gap: 6 },
  pulseRing: {
    padding: 8,
    borderRadius: 999,
    backgroundColor: "rgba(236,72,153,0.28)",
  },
  micBtn: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: COLORS.accent,
    shadowOpacity: 0.45,
    shadowRadius: 14,
    elevation: 8,
  },
  micStatus: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: "800",
    textShadowColor: "rgba(0,0,0,0.6)",
    textShadowRadius: 4,
  },
  inputBar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.96)",
    borderRadius: RADIUS.full,
    paddingHorizontal: 14,
    height: 48,
    gap: 8,
  },
  input: { flex: 1, fontSize: 14, color: COLORS.text, fontWeight: "600" },
  sendBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
  },
});
