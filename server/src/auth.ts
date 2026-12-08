import crypto from "crypto";
import type { NextFunction, Request, Response } from "express";
import { config } from "./config.js";

const SESSION_COOKIE = "ixh_admin_session";
const CSRF_COOKIE = "ixh_csrf";
const SESSION_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours

interface SessionPayload {
  email: string;
  provider: "password" | "github";
  exp: number;
}

function sign(data: string): string {
  return crypto
    .createHmac("sha256", config.sessionSecret)
    .update(data)
    .digest("base64url");
}

export function verifyPassword(password: string, storedHash: string): boolean {
  if (!storedHash || !storedHash.includes(":")) return false;
  const [salt, keyHex] = storedHash.split(":");
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(keyHex, "hex");
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function createSessionCookie(
  res: Response,
  email: string,
  provider: "password" | "github"
): string {
  const payload: SessionPayload = {
    email: email.toLowerCase(),
    provider,
    exp: Date.now() + SESSION_TTL_MS,
  };
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const signature = sign(encoded);
  const token = `${encoded}.${signature}`;
  const csrfToken = crypto.randomBytes(24).toString("hex");

  const isProd = config.nodeEnv === "production";
  res.cookie(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: isProd,
    maxAge: SESSION_TTL_MS,
    path: "/",
  });
  res.cookie(CSRF_COOKIE, csrfToken, {
    httpOnly: false,
    sameSite: "lax",
    secure: isProd,
    maxAge: SESSION_TTL_MS,
    path: "/",
  });
  return csrfToken;
}

export function clearSessionCookies(res: Response) {
  res.clearCookie(SESSION_COOKIE, { path: "/" });
  res.clearCookie(CSRF_COOKIE, { path: "/" });
}

export function readSession(req: Request): SessionPayload | null {
  const raw = req.cookies?.[SESSION_COOKIE] as string | undefined;
  if (!raw || !raw.includes(".")) return null;
  const [encoded, signature] = raw.split(".");
  if (!encoded || !signature) return null;

  const expectedSig = sign(encoded);
  const sigBuf = Buffer.from(signature);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  try {
    const payload = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    ) as SessionPayload;
    if (Date.now() > payload.exp) return null;
    if (!isAllowlistedAdmin(payload.email, payload.provider)) return null;
    return payload;
  } catch {
    return null;
  }
}

export function isAllowlistedAdmin(
  identifier: string,
  provider: "password" | "github"
): boolean {
  const normalized = identifier.trim().toLowerCase();
  if (provider === "github") {
    return (
      Boolean(config.githubAdminUsername) &&
      normalized === config.githubAdminUsername
    );
  }
  return normalized === config.adminEmail;
}

export function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const session = readSession(req);
  if (!session) {
    res.status(401).json({ error: "Autentikasi administrator diperlukan." });
    return;
  }
  (req as Request & { adminSession?: SessionPayload }).adminSession = session;
  next();
}

export function requireCsrf(req: Request, res: Response, next: NextFunction) {
  const method = req.method.toUpperCase();
  if (method === "GET" || method === "HEAD" || method === "OPTIONS") {
    next();
    return;
  }
  const cookieToken = req.cookies?.[CSRF_COOKIE] as string | undefined;
  const headerToken = req.get("X-CSRF-Token");
  if (!cookieToken || !headerToken || cookieToken !== headerToken) {
    res.status(403).json({ error: "Token CSRF tidak valid." });
    return;
  }
  next();
}
