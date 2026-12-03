"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { AlertTriangle, CheckCircle2, Clock, Sparkles } from "lucide-react";
import type { OrgTaskRecord } from "@/hooks/useOrgOperations";

export function TaskProofVerificationCard({
  task,
  onVerified,
}: {
  task: OrgTaskRecord;
  onVerified?: () => void;
}) {
  const [analyzing, setAnalyzing] = useState(false);
  const [localResult, setLocalResult] = useState<{
    ai_verified: boolean;
    ai_confidence: string;
    ai_verification_result: string;
    ai_verified_at: string;
  } | null>(null);
  const autoTriggeredRef = useRef(false);

  const aiVerified =
    localResult?.ai_verified ?? task.ai_verified ?? null;
  const aiConfidence =
    localResult?.ai_confidence || task.ai_confidence || "";
  const aiSummary =
    localResult?.ai_verification_result || task.ai_verification_result || "";
  const aiVerifiedAt =
    localResult?.ai_verified_at || task.ai_verified_at || null;

  const runGeminiVerification = useCallback(async () => {
    if (!task.proof_photo_url || analyzing) return;
    setAnalyzing(true);
    try {
      const res = await fetch("/api/ai/verify-task-proof", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          taskId: task.id,
          photoUrl: task.proof_photo_url,
          taskTitle: task.title,
          taskType: task.task_type,
          instructions: task.instructions || "",
          location: task.location,
          proofNotes: task.proof_notes || "",
        }),
      });
      if (res.ok) {
        const json = await res.json();
        setLocalResult({
          ai_verified: Boolean(json.ai_verified),
          ai_confidence: json.ai_confidence || "High",
          ai_verification_result: json.ai_verification_result || "",
          ai_verified_at: json.ai_verified_at || new Date().toISOString(),
        });
        onVerified?.();
      }
    } finally {
      setAnalyzing(false);
    }
  }, [task, analyzing, onVerified]);

  useEffect(() => {
    if (
      task.proof_photo_url &&
      !aiSummary &&
      !autoTriggeredRef.current
    ) {
      autoTriggeredRef.current = true;
      void runGeminiVerification();
    }
  }, [task.proof_photo_url, aiSummary, runGeminiVerification]);

  const formattedProofTime = task.proof_submitted_at
    ? new Date(task.proof_submitted_at).toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : new Date(task.created_at).toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });

  return (
    <div className="rounded-xl border border-[#EFE7F5] bg-white p-3.5 text-[12.5px]">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="font-bold text-[#1E1633]">{task.title}</p>
          <p className="text-[11px] text-[#7C718D]">
            {task.task_code} • {task.assigned_to_name} • {task.location || task.task_type}
          </p>
        </div>
        <span
          className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
            task.status === "Completed"
              ? "bg-[#DCFCE7] text-[#15803D]"
              : "bg-[#F3E8FF] text-[#7E22CE]"
          }`}
        >
          {task.status}
        </span>
      </div>

      {task.proof_photo_url && (
        <div className="mt-3 overflow-hidden rounded-xl border border-[#E7DCF2] bg-[#FAF8FC]">
          <div className="relative">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={task.proof_photo_url}
              alt={`Proof for ${task.title}`}
              className="h-44 w-full object-cover"
            />
            <div className="flex items-center justify-between bg-[#1E1633]/85 px-3 py-1.5 text-[11px] font-semibold text-white">
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3 w-3 text-[#E9D5FF]" />
                Image Timestamp: {formattedProofTime}
              </span>
              <span>Live Field Proof</span>
            </div>
          </div>

          {task.proof_notes && (
            <p className="border-b border-[#EFE7F5] px-3 py-2 text-[11.5px] text-[#4C3E61]">
              <strong>Employee Note:</strong> {task.proof_notes}
            </p>
          )}

          {/* Gemini AI Verification Result Below Image */}
          <div className="p-3">
            {analyzing ? (
              <div className="flex items-center gap-2 text-[12px] font-semibold text-[#7E22CE]">
                <Sparkles className="h-4 w-4 animate-spin" />
                Analyzing proof image with Gemini AI...
              </div>
            ) : aiSummary ? (
              <div
                className={`rounded-xl border p-2.5 ${
                  aiVerified
                    ? "border-[#BBF7D0] bg-[#F0FDF4]"
                    : "border-[#FDE68A] bg-[#FFFBEB]"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 text-[12px] font-extrabold ${
                      aiVerified ? "text-[#15803D]" : "text-[#B45309]"
                    }`}
                  >
                    {aiVerified ? (
                      <CheckCircle2 className="h-4 w-4" />
                    ) : (
                      <AlertTriangle className="h-4 w-4" />
                    )}
                    {aiVerified
                      ? `Yes — Verified by Gemini AI (${aiConfidence || "High"})`
                      : `Needs Review — Gemini AI (${aiConfidence || "Low"})`}
                  </span>
                  <button
                    type="button"
                    onClick={() => void runGeminiVerification()}
                    className="text-[11px] font-bold text-[#7E22CE] hover:underline"
                  >
                    Re-analyze
                  </button>
                </div>
                <p className="mt-1 text-[11.5px] leading-snug text-[#1E1633]">
                  {aiSummary}
                </p>
                {aiVerifiedAt && (
                  <p className="mt-1 text-[10.5px] font-medium text-[#6E6182]">
                    AI Checked:{" "}
                    {new Date(aiVerifiedAt).toLocaleString("en-IN", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                )}
              </div>
            ) : (
              <button
                type="button"
                onClick={() => void runGeminiVerification()}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#7E22CE] px-3 py-1.5 text-[11.5px] font-semibold text-white"
              >
                <Sparkles className="h-3.5 w-3.5" /> Analyze Proof with Gemini AI
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

