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
  hi: "Hindi (Devanagari script)",
  or: "Odia (Odia script ଓଡ଼ିଆ)",
};

function fallbackReply(lang: string, userText: string) {
  const q = userText.toLowerCase();
  if (lang === "hi") {
    return {
      transcript: userText || "मासिक धर्म स्वच्छता प्रश्न",
      reply: q.includes("pad") || q.includes("पैड")
        ? "रीयूज़ेबल पैड को हर 4 से 6 घंटे में बदलें, हल्के साबुन और साफ पानी से धोएं, और धूप में पूरी तरह सुखाएं।"
        : "मैं रिया हूँ! पीरियड्स एक प्राकृतिक प्रक्रिया है। साफ पैड का उपयोग करें, खूब पानी पिएं और कोई भी सवाल पूछें।",
    };
  }
  if (lang === "or") {
    return {
      transcript: userText || "ଋତୁସ୍ରାବ ସ୍ୱଚ୍ଛତା ପ୍ରଶ୍ନ",
      reply: q.includes("pad") || q.includes("ପ୍ୟାଡ୍")
        ? "ପୁନଃବ୍ୟବହାରଯୋଗ୍ୟ ପ୍ୟାଡ୍ ପ୍ରତି ୪ ରୁ ୬ ଘଣ୍ଟାରେ ବଦଳାନ୍ତୁ, ସାବୁନ ଓ ସଫା ପାଣିରେ ଧୋଇ ଖରାରେ ଶୁଖାନ୍ତୁ।"
        : "ନମସ୍କାର! ମୁଁ ରିୟା। ଋତୁସ୍ରାବ ଏକ ପ୍ରାକୃତିକ ପ୍ରକ୍ରିୟା। ସଫା ପ୍ୟାଡ୍ ବ୍ୟବହାର କରନ୍ତୁ ଏବଂ ମୋତେ ଯେକୌଣସି ପ୍ରଶ୍ନ ପଚାରନ୍ତୁ।",
    };
  }
  return {
    transcript: userText || "Menstrual health question",
    reply: q.includes("pad")
      ? "Change pads every 4 to 6 hours. For reusable cloth pads, wash with mild soap and clean water, then dry in direct sunlight."
      : "Hi! I am Riya, your menstrual health companion. Ask me anything about periods, reusable pads, hygiene, or cycle care.",
  };
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const lang = (body.language as string) || "en";
    const userText = String(body.text || "").trim();
    const audioBase64 = body.audioBase64 ? String(body.audioBase64) : "";
    const mimeType = String(body.mimeType || "audio/mp4");

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(fallbackReply(lang, userText), { headers: CORS_HEADERS });
    }

    const targetLang = LANG_NAME[lang] || "English";
    const systemPrompt = `You are Riya, a warm, empathetic, medically accurate Menstrual Health & Hygiene AI Companion on RitlyProduction.
Understand the user's voice audio or text (which may be in English, Hindi, or Odia).
Reply strictly in ${targetLang} in 1 to 3 short, friendly, easy-to-listen sentences.
Return ONLY valid JSON with two string fields:
{"transcript": "<what the user asked in their language>", "reply": "<your warm helpful spoken answer in ${targetLang}>"}`;

    const parts: Record<string, unknown>[] = [{ text: systemPrompt }];
    if (audioBase64) {
      parts.push({
        inlineData: {
          mimeType,
          data: audioBase64,
        },
      });
      parts.push({ text: "Transcribe the audio above and answer the user's question." });
    } else if (userText) {
      parts.push({ text: `User said: "${userText}"` });
    } else {
      return NextResponse.json(fallbackReply(lang, ""), { headers: CORS_HEADERS });
    }

    const geminiRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ role: "user", parts }],
          generationConfig: {
            responseMimeType: "application/json",
            temperature: 0.5,
          },
        }),
      }
    );

    if (!geminiRes.ok) {
      return NextResponse.json(fallbackReply(lang, userText), { headers: CORS_HEADERS });
    }

    const json = await geminiRes.json();
    const rawText = json?.candidates?.[0]?.content?.parts?.[0]?.text || "";
    try {
      const parsed = JSON.parse(rawText);
      return NextResponse.json(
        {
          transcript: parsed.transcript || userText || "Voice message",
          reply: parsed.reply || fallbackReply(lang, userText).reply,
        },
        { headers: CORS_HEADERS }
      );
    } catch {
      return NextResponse.json(
        {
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

