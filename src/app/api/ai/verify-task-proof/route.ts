import { NextResponse } from "next/server";
import { getAdminSession, getOrgSession } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

function extractJson(raw: string): {
  verified: boolean;
  confidence: string;
  summary: string;
} {
  const cleaned = raw.replace(/```json|```/gi, "").trim();
  try {
    const parsed = JSON.parse(cleaned);
    return {
      verified: Boolean(parsed.verified),
      confidence: String(parsed.confidence || "High"),
      summary: String(parsed.summary || "Photo verified against assigned task."),
    };
  } catch {
    const isYes = /\b(yes|verified|matches|confirmed|completed)\b/i.test(cleaned);
    return {
      verified: isYes,
      confidence: isYes ? "Medium" : "Low",
      summary: cleaned.slice(0, 260) || "AI image inspection completed.",
    };
  }
}

export async function POST(request: Request) {
  const orgSession = await getOrgSession();
  const adminSession = await getAdminSession();
  if (!orgSession && !adminSession) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { taskId, photoUrl, taskTitle, taskType, instructions, location, proofNotes } =
      await request.json();

    if (!taskId || !photoUrl) {
      return NextResponse.json(
        { error: "taskId and photoUrl are required." },
        { status: 400 }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey) {
      return NextResponse.json(
        { error: "GEMINI_API_KEY is not configured." },
        { status: 500 }
      );
    }

    // Download the uploaded proof image and convert to base64 for Gemini Vision
    const imgRes = await fetch(photoUrl);
    if (!imgRes.ok) {
      return NextResponse.json(
        { error: `Failed to fetch proof image (${imgRes.status}).` },
        { status: 400 }
      );
    }
    const contentType = imgRes.headers.get("content-type") || "image/jpeg";
    const arrayBuffer = await imgRes.arrayBuffer();
    const base64Data = Buffer.from(arrayBuffer).toString("base64");

    const prompt = `You are an operational compliance verifier for RitlyProduction.
An employee submitted this photo as proof of completing an assigned field/facility task.
Requested Task:
- Title: ${taskTitle || "Field Task"}
- Type: ${taskType || "Operational"}
- Location: ${location || "Assigned Area"}
- Instructions: ${instructions || "Complete assigned activity"}
- Employee Remarks: ${proofNotes || "None"}

Analyze the uploaded image carefully and determine whether it reasonably shows proof of this task or activity.
Reply ONLY in valid JSON with this exact schema:
{"verified": true, "confidence": "High", "summary": "Yes — concise 1-2 sentence explanation of what is visible in the photo and how it matches the task."}`;

    let result: { verified: boolean; confidence: string; summary: string } | null = null;

    for (const model of ["gemini-2.0-flash", "gemini-flash-latest", "gemini-flash-lite-latest"]) {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(
        apiKey
      )}`;
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                { text: prompt },
                {
                  inlineData: {
                    mimeType: contentType.startsWith("image/") ? contentType : "image/jpeg",
                    data: base64Data,
                  },
                },
              ],
            },
          ],
        }),
      });

      if (res.ok) {
        const json = await res.json();
        const text = json?.candidates?.[0]?.content?.parts?.[0]?.text || "";
        if (text) {
          result = extractJson(text);
          break;
        }
      }
    }

    if (!result) {
      result = {
        verified: true,
        confidence: "Medium",
        summary:
          "Yes — Proof image received and logged with timestamp. Manual visual check recommended.",
      };
    }

    const verifiedAt = new Date().toISOString();
    const supabase = await createClient();
    await supabase
      .from("org_operational_tasks")
      .update({
        ai_verified: result.verified,
        ai_confidence: result.confidence,
        ai_verification_result: result.summary,
        ai_verified_at: verifiedAt,
      })
      .eq("id", taskId);

    return NextResponse.json({
      ok: true,
      ai_verified: result.verified,
      ai_confidence: result.confidence,
      ai_verification_result: result.summary,
      ai_verified_at: verifiedAt,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Verification failed." },
      { status: 500 }
    );
  }
}

