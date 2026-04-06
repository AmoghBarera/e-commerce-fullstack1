import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { requireAdminSessionSecret } from "@/lib/env";

const COOKIE = "admin_session";
const MAX_AGE_SEC = 60 * 60 * 8;

export async function createAdminSession(): Promise<void> {
  const secret = new TextEncoder().encode(requireAdminSessionSecret());
  const token = await new SignJWT({ role: "admin" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE_SEC}s`)
    .sign(secret);

  const jar = await cookies();
  jar.set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: MAX_AGE_SEC,
    path: "/",
  });
}

export async function clearAdminSession(): Promise<void> {
  const jar = await cookies();
  jar.delete(COOKIE);
}

export async function verifyAdminSession(): Promise<boolean> {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (!token) return false;
  try {
    const secret = new TextEncoder().encode(requireAdminSessionSecret());
    const { payload } = await jwtVerify(token, secret);
    return payload.role === "admin";
  } catch {
    return false;
  }
}
