"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Crown, Eye, EyeOff, Lock, User } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [userid, setUserid] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userid, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Invalid credentials.");
        setLoading(false);
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-[#FAF7FC] via-[#F3E8FA] to-[#EAD7F6] px-4">
      <div className="w-full max-w-md rounded-3xl border border-[#E9DCF3] bg-white p-8 shadow-[0_14px_40px_-14px_rgba(90,21,93,0.2)]">
        <div className="flex flex-col items-center text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FFF0F7] text-[#D9468F]">
            <Crown className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-[22px] font-extrabold text-[#231538]">
            Super Admin Portal
          </h1>
          <p className="mt-1 text-[13px] text-[#645778]">
            Sign in to manage RitlyProduction approvals & platform operations.
          </p>
        </div>

        {error && (
          <div className="mt-5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-[12.5px] font-medium text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="mt-6 space-y-4">
          <div>
            <label className="mb-1 block text-[12.5px] font-semibold text-[#3C2B54]">
              User ID
            </label>
            <div className="relative">
              <User className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#7C718D]" />
              <input
                type="text"
                required
                value={userid}
                onChange={(e) => setUserid(e.target.value)}
                placeholder="admin"
                className="h-11 w-full rounded-xl border border-[#E2D6EE] bg-[#FCFAFE] pr-3.5 pl-10 text-[13.5px] focus:border-[#7E22CE] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-[12.5px] font-semibold text-[#3C2B54]">
              Password
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#7C718D]" />
              <input
                type={showPass ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="h-11 w-full rounded-xl border border-[#E2D6EE] bg-[#FCFAFE] pr-10 pl-10 text-[13.5px] focus:border-[#7E22CE] focus:bg-white focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPass(!showPass)}
                className="absolute top-1/2 right-3 -translate-y-1/2 text-[#7C718D]"
              >
                {showPass ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-gradient-to-r from-[#5A155D] via-[#701D75] to-[#8C2890] py-3 text-[14px] font-semibold text-white shadow-sm hover:opacity-95 disabled:opacity-60"
          >
            {loading ? "Signing In..." : "Sign In to Super Admin"}
          </button>
        </form>

        <div className="mt-5 text-center">
          <Link
            href="/"
            className="text-[12.5px] font-medium text-[#7E22CE] hover:underline"
          >
            ← Back to Public Website
          </Link>
        </div>
      </div>
    </div>
  );
}

