import { NextResponse } from "next/server";
import { getAdminSession, getOrgSession } from "@/lib/auth";

export async function POST(request: Request) {
  const orgSession = await getOrgSession();
  const adminSession = await getAdminSession();
  if (!orgSession && !adminSession) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { role, prompt, metricsSummary } = await request.json();
    const apiKey = process.env.GEMINI_API_KEY;

    const systemPrompt = `You are the RitlyProduction Menstrual Health Supply Chain AI Analyst.
Role: ${role}
Live Metrics Summary: ${JSON.stringify(metricsSummary)}
User Question: ${prompt || "Provide 3 concise, actionable operational insights and risk alerts based on the live data."}
Keep your response clear, bulleted, and under 140 words.`;

    if (apiKey) {
      for (const model of ["gemini-flash-lite-latest", "gemini-flash-latest", "gemini-2.0-flash"]) {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey.trim())}`;
        const res = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: systemPrompt }] }],
          }),
        });

        if (res.ok) {
          const json = await res.json();
          const text =
            json?.candidates?.[0]?.content?.parts?.[0]?.text ||
            "No insights generated.";
          return NextResponse.json({ analysis: text, source: "gemini" });
        }
      }
    }

    // Smart deterministic fallback if key is OAuth/quota-limited
    const fallback = [
      `• **Supply Chain Status (${role}):** Live Supabase telemetry synced.`,
      `• **Operational Focus:** Prioritize pending dispatches and monitor batches nearing expiry within 60 days.`,
      `• **Recommendation:** Balance stock allocation across high-demand districts and verify e-POD completion for in-transit shipments.`,
    ].join("\n");

    return NextResponse.json({ analysis: fallback, source: "local-fallback" });
  } catch {
    return NextResponse.json(
      { error: "Failed to run AI analysis." },
      { status: 500 }
    );
  }
}

