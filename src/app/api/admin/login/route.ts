import { NextResponse } from "next/server";
import { setAdminSessionCookie } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const { userid, password } = await request.json();

    const expectedUser = process.env.SUPER_ADMIN_USER || "admin";
    const expectedPass = process.env.SUPER_ADMIN_PASS || "admin";

    if (userid !== expectedUser || password !== expectedPass) {
      return NextResponse.json(
        { error: "Invalid Super Admin User ID or Password." },
        { status: 401 }
      );
    }

    await setAdminSessionCookie(userid);
    return NextResponse.json({ ok: true, username: userid });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}

