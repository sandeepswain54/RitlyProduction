"use client";

import React, { useState } from "react";
import { RefreshCw, Send, Sparkles } from "lucide-react";

interface GeminiInsightsCardProps {
  role: string;
  metricsSummary: Record<string, unknown>;
}

export function GeminiInsightsCard({
  role,
  metricsSummary,
}: GeminiInsightsCardProps) {
  const [prompt, setPrompt] = useState("");
  const [analysis, setAnalysis] = useState<string>("");
  const [loading, setLoading] = useState(false);

  const runAnalysis = async (customPrompt?: string) => {
    setLoading(true);
    try {
      const res = await fetch("/api/ai/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          role,
          prompt: customPrompt ?? prompt,
          metricsSummary,
        }),
      });
      const data = await res.json();
      setAnalysis(data.analysis || data.error || "Unable to analyze.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-2xl border border-[#E5D4F7] bg-gradient-to-br from-[#FAF5FF] via-white to-[#FDF2F8] p-5 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-[#7E22CE] to-[#DB2777] text-white">
            <Sparkles className="h-4 w-4" />
          </span>
          <div>
            <h3 className="text-[14.5px] font-bold text-[#25153A]">
              Gemini AI Supply Chain Insights
            </h3>
            <p className="text-[11px] text-[#6E6182]">
              Real-time analytics powered by Gemini AI
            </p>
          </div>
        </div>

        <button
          type="button"
          disabled={loading}
          onClick={() => runAnalysis()}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#7E22CE] px-3.5 py-2 text-[12px] font-semibold text-white hover:bg-[#6B21A8] disabled:opacity-60"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          <span>{loading ? "Analyzing..." : "Analyze Live Data"}</span>
        </button>
      </div>

      <div className="mt-3 flex gap-2">
        <input
          type="text"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Ask AI about stockouts, expiry risks, or delivery routes..."
          className="h-9 flex-1 rounded-xl border border-[#E2D6EE] bg-white px-3 text-[12.5px] focus:border-[#7E22CE] focus:outline-none"
        />
        <button
          type="button"
          disabled={loading || !prompt.trim()}
          onClick={() => runAnalysis(prompt)}
          className="inline-flex items-center gap-1 rounded-xl border border-[#D8B4FE] bg-white px-3 text-[12px] font-semibold text-[#6B21A8] hover:bg-[#FAF5FF] disabled:opacity-50"
        >
          <Send className="h-3.5 w-3.5" />
          <span>Ask</span>
        </button>
      </div>

      {analysis && (
        <div className="mt-3 whitespace-pre-line rounded-xl border border-[#EFE7F5] bg-white p-3.5 text-[12.5px] leading-relaxed text-[#3A2D4F]">
          {analysis}
        </div>
      )}
    </div>
  );
}

