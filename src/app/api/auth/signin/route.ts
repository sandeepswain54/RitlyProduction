import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { setOrgSessionCookie, verifyPassword } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json();

    if (!email?.trim() || !password) {
      return NextResponse.json(
        { error: "Email and password are required." },
        { status: 400 }
      );
    }

    const supabase = await createClient();
    const { data: org, error } = await supabase
      .from("organizations")
      .select("*")
      .eq("email", email.trim().toLowerCase())
      .maybeSingle();

    if (error) {
      return NextResponse.json(
        { error: "Database error: " + error.message },
        { status: 500 }
      );
    }

    if (!org || !verifyPassword(password, org.password_hash)) {
      return NextResponse.json(
        { error: "Invalid email address or password." },
        { status: 401 }
      );
    }

    await setOrgSessionCookie(org.id, org.email);

    const safeOrg = { ...org };
    delete (safeOrg as Record<string, unknown>).password_hash;

    return NextResponse.json({ organization: safeOrg });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Unexpected server error." },
      { status: 500 }
    );
  }
}

