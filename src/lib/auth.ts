// src/lib/auth.ts
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import {
  ADMIN_COOKIE_NAME,
  SESSION_DURATION_SECONDS,
  createSessionToken,
  verifySessionToken,
} from "./session";

export { ADMIN_COOKIE_NAME, createSessionToken, verifySessionToken };

export async function verifyAdminCredentials(
  email: string,
  password: string,
): Promise<boolean> {
  const expectedEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  if (!expectedEmail || email.trim().toLowerCase() !== expectedEmail) {
    return false;
  }

  const passwordHash = process.env.ADMIN_PASSWORD_HASH;
  if (passwordHash) {
    return bcrypt.compare(password, passwordHash);
  }

  const plainPassword = process.env.ADMIN_PASSWORD;
  if (!plainPassword) {
    return false;
  }

  return password === plainPassword;
}

export async function getAdminSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

export function getSessionCookieOptions() {
  return {
    name: ADMIN_COOKIE_NAME,
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_DURATION_SECONDS,
  };
}
