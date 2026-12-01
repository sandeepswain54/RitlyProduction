import crypto from "crypto";
import { cookies } from "next/headers";

const ORG_COOKIE = "ritly_org_session";
const ADMIN_COOKIE = "ritly_admin_session";

function getSecret(): string {
  return (
    process.env.SESSION_SECRET ||
    "ritly-production-fallback-secret-change-in-env"
  );
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, key] = storedHash.split(":");
  if (!salt || !key) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(key, "hex");
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

function signPayload(payload: object): string {
  const data = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = crypto
    .createHmac("sha256", getSecret())
    .update(data)
    .digest("base64url");
  return `${data}.${sig}`;
}

function verifyToken<T>(token: string | undefined): T | null {
  if (!token) return null;
  const [data, sig] = token.split(".");
  if (!data || !sig) return null;
  const expectedSig = crypto
    .createHmac("sha256", getSecret())
    .update(data)
    .digest("base64url");
  if (sig.length !== expectedSig.length) return null;
  const valid = crypto.timingSafeEqual(
    Buffer.from(sig),
    Buffer.from(expectedSig)
  );
  if (!valid) return null;
  try {
    return JSON.parse(Buffer.from(data, "base64url").toString("utf8")) as T;
  } catch {
    return null;
  }
}

export async function setOrgSessionCookie(orgId: string, email: string) {
  const store = await cookies();
  const token = signPayload({ orgId, email, iat: Date.now() });
  store.set(ORG_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7, // 7 days
  });
}

export async function clearOrgSessionCookie() {
  const store = await cookies();
  store.delete(ORG_COOKIE);
}

export async function getOrgSession(): Promise<{
  orgId: string;
  email: string;
} | null> {
  const store = await cookies();
  const token = store.get(ORG_COOKIE)?.value;
  return verifyToken<{ orgId: string; email: string }>(token);
}

export async function setAdminSessionCookie(username: string) {
  const store = await cookies();
  const token = signPayload({ role: "super_admin", username, iat: Date.now() });
  store.set(ADMIN_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24, // 1 day
  });
}

export async function clearAdminSessionCookie() {
  const store = await cookies();
  store.delete(ADMIN_COOKIE);
}

export async function getAdminSession(): Promise<{
  role: string;
  username: string;
} | null> {
  const store = await cookies();
  const token = store.get(ADMIN_COOKIE)?.value;
  const parsed = verifyToken<{ role: string; username: string }>(token);
  if (!parsed || parsed.role !== "super_admin") return null;
  return parsed;
}

