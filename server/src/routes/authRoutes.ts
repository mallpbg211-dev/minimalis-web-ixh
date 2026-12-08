import { Router } from "express";
import rateLimit from "express-rate-limit";
import { z } from "zod";
import {
  clearSessionCookies,
  createSessionCookie,
  isAllowlistedAdmin,
  readSession,
  requireCsrf,
  verifyPassword,
} from "../auth.js";
import { config } from "../config.js";

export const authRouter = Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Terlalu banyak percobaan login. Coba lagi dalam 15 menit." },
});

const loginSchema = z.object({
  email: z.string().email().max(120),
  password: z.string().min(1).max(200),
});

authRouter.get("/session", (req, res) => {
  const session = readSession(req);
  if (!session) {
    res.json({
      authenticated: false,
      githubOAuthEnabled: Boolean(config.githubClientId && config.githubClientSecret),
    });
    return;
  }
  res.json({
    authenticated: true,
    admin: { email: session.email, provider: session.provider },
    csrfToken: req.cookies?.ixh_csrf || null,
    githubOAuthEnabled: Boolean(config.githubClientId && config.githubClientSecret),
  });
});

authRouter.post("/login", loginLimiter, (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Format email atau kata sandi tidak valid." });
    return;
  }

  const { email, password } = parsed.data;
  if (!config.adminPasswordHash) {
    res.status(503).json({
      error:
        "ADMIN_PASSWORD_HASH belum dikonfigurasi di server. Jalankan skrip setup password terlebih dahulu.",
    });
    return;
  }

  const allowed = isAllowlistedAdmin(email, "password");
  const validPassword = verifyPassword(password, config.adminPasswordHash);
  if (!allowed || !validPassword) {
    res.status(401).json({ error: "Kredensial administrator tidak valid." });
    return;
  }

  const csrfToken = createSessionCookie(res, email, "password");
  res.json({ authenticated: true, csrfToken });
});

authRouter.post("/logout", requireCsrf, (_req, res) => {
  clearSessionCookies(res);
  res.json({ ok: true });
});

authRouter.get("/github", (_req, res) => {
  if (!config.githubClientId || !config.githubClientSecret) {
    res.status(503).json({ error: "GitHub OAuth belum dikonfigurasi di server." });
    return;
  }
  const params = new URLSearchParams({
    client_id: config.githubClientId,
    scope: "read:user",
  });
  res.redirect(`https://github.com/login/oauth/authorize?${params.toString()}`);
});

authRouter.get("/github/callback", async (req, res) => {
  const code = typeof req.query.code === "string" ? req.query.code : "";
  if (!code || !config.githubClientId || !config.githubClientSecret) {
    res.status(400).send("OAuth callback tidak valid.");
    return;
  }

  try {
    const tokenRes = await fetch("https://github.com/login/oauth/access_token", {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        client_id: config.githubClientId,
        client_secret: config.githubClientSecret,
        code,
      }),
    });
    const tokenData = (await tokenRes.json()) as { access_token?: string };
    if (!tokenData.access_token) {
      res.status(401).send("Gagal menukar token GitHub OAuth.");
      return;
    }

    const userRes = await fetch("https://api.github.com/user", {
      headers: {
        Authorization: `Bearer ${tokenData.access_token}`,
        "User-Agent": "IXH-Official-CMS",
      },
    });
    const user = (await userRes.json()) as { login?: string };
    if (!user.login || !isAllowlistedAdmin(user.login, "github")) {
      res.status(403).send("Akun GitHub tidak terdaftar pada allowlist administrator.");
      return;
    }

    createSessionCookie(res, user.login, "github");
    res.redirect(`${config.frontendOrigin}/admin/`);
  } catch {
    res.status(500).send("Terjadi kesalahan pada proses GitHub OAuth.");
  }
});
