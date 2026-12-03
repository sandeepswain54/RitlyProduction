import { NextResponse } from "next/server";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

const LANG_NAME: Record<string, string> = {
  en: "English",
  hi: "Hindi (Devanagari script हिन्दी)",
  or: "Odia (Odia script ଓଡ଼ିଆ)",
};

function fallbackReply(lang: string, userText: string) {
  const q = userText.toLowerCase();
  if (lang === "hi") {
    return {
      source: "fallback",
      transcript: userText || "मासिक धर्म स्वच्छता प्रश्न",
      reply:
        q.includes("pad") || q.includes("पैड")
          ? "रीयूज़ेबल पैड को हर 4 से 6 घंटे में बदलें, हल्के साबुन और साफ पानी से धोएं, और धूप में पूरी तरह सुखाएं।"
          : "मैं रिया हूँ! पीरियड्स एक प्राकृतिक प्रक्रिया है। साफ पैड का उपयोग करें, खूब पानी पिएं और कोई भी सवाल पूछें।",
    };
  }
  if (lang === "or") {
    return {
      source: "fallback",
      transcript: userText || "ଋତୁସ୍ରାବ ସ୍ୱଚ୍ଛତା ପ୍ରଶ୍ନ",
      reply:
        q.includes("pad") || q.includes("ପ୍ୟାଡ୍")
          ? "ପୁନଃବ୍ୟବହାରଯୋଗ୍ୟ ପ୍ୟାଡ୍ ପ୍ରତି ୪ ରୁ ୬ ଘଣ୍ଟାରେ ବଦଳାନ୍ତୁ, ସାବୁନ ଓ ସଫା ପାଣିରେ ଧୋଇ ଖରାରେ ଶୁଖାନ୍ତୁ।"
          : "ନମସ୍କାର! ମୁଁ ରିୟା। ଋତୁସ୍ରାବ ଏକ ପ୍ରାକୃତିକ ପ୍ରକ୍ରିୟା। ସଫା ପ୍ୟାଡ୍ ବ୍ୟବହାର କରନ୍ତୁ ଏବଂ ମୋତେ ଯେକୌଣସି ପ୍ରଶ୍ନ ପଚାରନ୍ତୁ।",
    };
  }
  return {
    source: "fallback",
    transcript: userText || "Menstrual health question",
    reply: q.includes("pad")
      ? "Change pads every 4 to 6 hours. For reusable cloth pads, wash with mild soap and clean water, then dry in direct sunlight."
      : "Hi! I am Riya, your menstrual health companion. Ask me anything about periods, reusable pads, hygiene, or cycle care.",
  };
}

async function callGemini(apiKey: string, model: string, parts: Record<string, unknown>[]) {
  return fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(
      apiKey
    )}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ role: "user", parts }],
        generationConfig: {
          temperature: 0.5,
        },
      }),
    }
  );
}

const MODELS = [
  "gemini-2.0-flash",
  "gemini-2.5-flash",
  "gemini-flash-latest",
  "gemini-flash-lite-latest",
];

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const lang = (body.language as string) || "en";
    const userText = String(body.text || "").trim();
    const audioBase64 = body.audioBase64 ? String(body.audioBase64) : "";
    const mimeType = String(body.mimeType || "audio/mp4");

    const apiKey = (process.env.GEMINI_API_KEY || "").trim();
    if (!apiKey) {
      return NextResponse.json(fallbackReply(lang, userText), { headers: CORS_HEADERS });
    }

    const targetLang = LANG_NAME[lang] || "English";
    const systemPrompt = `You are Riya, a warm, empathetic, medically accurate Menstrual Health & Hygiene AI Companion on RitlyProduction.
Listen to or read the user's exact question (which may be in English, Hindi, or Odia).
Answer specifically what the user asked! Do not give a generic greeting if they asked a specific question.
Reply strictly in ${targetLang} in 1 to 3 short, friendly, easy-to-listen sentences.
Return ONLY valid JSON (no markdown fences) with two string fields:
{"transcript": "<what the user asked>", "reply": "<your direct, helpful answer to their question in ${targetLang}>"}`;

    const parts: Record<string, unknown>[] = [{ text: systemPrompt }];
    if (audioBase64) {
      parts.push({
        inlineData: {
          mimeType,
          data: audioBase64,
        },
      });
      parts.push({
        text: `Transcribe the spoken audio accurately and answer their exact question in ${targetLang}.`,
      });
    } else if (userText) {
      parts.push({ text: `User question: "${userText}"` });
    } else {
      return NextResponse.json(fallbackReply(lang, ""), { headers: CORS_HEADERS });
    }

    let geminiRes: Response | null = null;
    let lastStatus = 0;
    for (const model of MODELS) {
      const attempt = await callGemini(apiKey, model, parts);
      lastStatus = attempt.status;
      if (attempt.ok) {
        geminiRes = attempt;
        break;
      }
    }

    if (!geminiRes) {
      return NextResponse.json(
        { ...fallbackReply(lang, userText), debugStatus: lastStatus },
        { headers: CORS_HEADERS }
      );
    }

    const json = await geminiRes.json();
    const rawText = (json?.candidates?.[0]?.content?.parts?.[0]?.text || "")
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/```$/i, "")
      .trim();

    try {
      const parsed = JSON.parse(rawText);
      return NextResponse.json(
        {
          source: "gemini",
          transcript: parsed.transcript || userText || "Voice message",
          reply: parsed.reply || fallbackReply(lang, userText).reply,
        },
        { headers: CORS_HEADERS }
      );
    } catch {
      return NextResponse.json(
        {
          source: "gemini",
          transcript: userText || "Voice message",
          reply: rawText || fallbackReply(lang, userText).reply,
        },
        { headers: CORS_HEADERS }
      );
    }
  } catch {
    return NextResponse.json(fallbackReply("en", ""), { headers: CORS_HEADERS });
  }
}
