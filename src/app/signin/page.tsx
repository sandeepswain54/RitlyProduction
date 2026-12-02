"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Building2, Eye, EyeOff } from "lucide-react";

export default function SignInPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/signin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Sign in failed.");
        setLoading(false);
        return;
      }
      router.push("/portal");
    } catch {
      setError("Network error. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-b from-[#FAF7FC] via-[#F5ECF9] to-[#EEDDF5] px-4 py-10">
      <div className="w-full max-w-md rounded-3xl border border-[#EDE2F5] bg-white p-8 shadow-[0_12px_40px_-14px_rgba(90,21,93,0.18)]">
        {/* Brand */}
        <Link href="/" className="flex items-center justify-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/ritly-logo.jpg"
            alt="RitlyProduction"
            className="h-11 w-auto rounded-lg object-contain"
          />
        </Link>

        <div className="mt-6 text-center">
          <h1 className="text-[22px] font-extrabold text-[#1E1633]">Sign In</h1>
          <p className="mt-1 text-[13px] text-[#645778]">
            Access your organization account on RitlyProduction.
          </p>
        </div>

        {error && (
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-[12.5px] font-medium text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSignIn} className="mt-6 space-y-4">
          <div>
            <label className="mb-1 block text-[12.5px] font-semibold text-[#3C2B54]">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="org@example.org"
              className="h-11 w-full rounded-xl border border-[#E2D6EE] bg-[#FCFAFE] px-3.5 text-[13.5px] focus:border-[#7E22CE] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-[12.5px] font-semibold text-[#3C2B54]">
              Password
            </label>
            <div className="relative">
              <input
                type={showPass ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="h-11 w-full rounded-xl border border-[#E2D6EE] bg-[#FCFAFE] pr-10 pl-3.5 text-[13.5px] focus:border-[#7E22CE] focus:bg-white focus:outline-none"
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
            {loading ? "Signing In..." : "Sign In"}
          </button>
        </form>

        <div className="my-5 flex items-center gap-3 text-[12px] text-[#8A7D9E]">
          <span className="h-[1px] flex-1 bg-[#EFE7F5]" />
          <span>or</span>
          <span className="h-[1px] flex-1 bg-[#EFE7F5]" />
        </div>

        <Link
          href="/register"
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#DFD2EC] bg-white py-2.5 text-[13.5px] font-semibold text-[#3C2B54] transition-colors hover:bg-[#FAF5FF]"
        >
          <Building2 className="h-4 w-4 text-[#7E22CE]" />
          <span>Register Your Organization</span>
        </Link>
      </div>
    </div>
  );
}

