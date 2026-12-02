import * as Speech from "expo-speech";

export type GameLang = "en" | "hi" | "or";

const LANG_LOCALE: Record<GameLang, string> = {
  en: "en-IN",
  hi: "hi-IN",
  or: "or-IN",
};

export function speakInstruction(text: string, lang: GameLang, enabled: boolean) {
  try {
    Speech.stop();
    if (!enabled || !text.trim()) return;
    Speech.speak(text, {
      language: LANG_LOCALE[lang] || "en-IN",
      rate: 0.92,
      pitch: 1.05,
    });
  } catch {
    // Graceful no-op if speech engine unavailable
  }
}

export function stopSpeech() {
  try {
    Speech.stop();
  } catch {
    // ignore
  }
}

