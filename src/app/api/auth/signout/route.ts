import { NextResponse } from "next/server";
import { clearOrgSessionCookie } from "@/lib/auth";

export async function POST() {
  await clearOrgSessionCookie();
  return NextResponse.json({ ok: true });
}

