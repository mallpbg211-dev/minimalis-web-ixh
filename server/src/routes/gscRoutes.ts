import fs from "fs";
import { Router } from "express";
import { google } from "googleapis";
import { requireAdmin } from "../auth.js";
import { config } from "../config.js";

export const gscRouter = Router();

interface StoredGscTokens {
  tokens: Record<string, unknown>;
  lastSyncedAt?: string;
}

function getOAuthClient() {
  if (!config.googleClientId || !config.googleClientSecret) return null;
  return new google.auth.OAuth2(
    config.googleClientId,
    config.googleClientSecret,
    config.googleRedirectUri
  );
}

function readStoredTokens(): StoredGscTokens | null {
  if (!fs.existsSync(config.gscTokenPath)) return null;
  try {
    return JSON.parse(fs.readFileSync(config.gscTokenPath, "utf8")) as StoredGscTokens;
  } catch {
    return null;
  }
}

gscRouter.get("/status", requireAdmin, (_req, res) => {
  const configured = Boolean(config.googleClientId && config.googleClientSecret);
  const stored = readStoredTokens();
  const connected = Boolean(configured && stored?.tokens);

  res.json({
    configured,
    connected,
    siteUrl: config.gscSiteUrl || null,
    lastSyncedAt: stored?.lastSyncedAt || null,
    note: connected
      ? "Terhubung ke Google Search Console API melalui OAuth server-side."
      : configured
      ? "OAuth siap digunakan. Klik hubungkan akun Google Search Console."
      : "Belum terhubung. Kredensial GOOGLE_CLIENT_ID dan GOOGLE_CLIENT_SECRET belum dikonfigurasi di server.",
  });
});

gscRouter.get("/auth-url", requireAdmin, (_req, res) => {
  const client = getOAuthClient();
  if (!client) {
    res.status(503).json({
      error: "GOOGLE_CLIENT_ID dan GOOGLE_CLIENT_SECRET belum dikonfigurasi.",
    });
    return;
  }

  const url = client.generateAuthUrl({
    access_type: "offline",
    prompt: "consent",
    scope: ["https://www.googleapis.com/auth/webmasters.readonly"],
  });
  res.json({ url });
});

gscRouter.get("/callback", async (req, res) => {
  const client = getOAuthClient();
  const code = typeof req.query.code === "string" ? req.query.code : "";
  if (!client || !code) {
    res.status(400).send("Parameter OAuth Google Search Console tidak valid.");
    return;
  }

  try {
    const { tokens } = await client.getToken(code);
    fs.writeFileSync(
      config.gscTokenPath,
      JSON.stringify(
        { tokens, lastSyncedAt: new Date().toISOString() },
        null,
        2
      ),
      "utf8"
    );
    res.redirect(`${config.frontendOrigin}/admin/`);
  } catch {
    res.status(500).send("Gagal menyelesaikan otorisasi Google Search Console.");
  }
});

gscRouter.get("/performance", requireAdmin, async (_req, res) => {
  const client = getOAuthClient();
  const stored = readStoredTokens();
  if (!client || !stored?.tokens || !config.gscSiteUrl) {
    res.status(503).json({
      connected: false,
      error: "Google Search Console API belum terhubung atau GSC_SITE_URL kosong.",
    });
    return;
  }

  try {
    client.setCredentials(stored.tokens);
    const searchconsole = google.searchconsole({ version: "v1", auth: client });
    const endDate = new Date().toISOString().slice(0, 10);
    const startDate = new Date(Date.now() - 28 * 86400000)
      .toISOString()
      .slice(0, 10);

    const response = await searchconsole.searchanalytics.query({
      siteUrl: config.gscSiteUrl,
      requestBody: {
        startDate,
        endDate,
        dimensions: ["page"],
        rowLimit: 10,
      },
    });

    stored.lastSyncedAt = new Date().toISOString();
    fs.writeFileSync(config.gscTokenPath, JSON.stringify(stored, null, 2), "utf8");

    res.json({
      connected: true,
      lastSyncedAt: stored.lastSyncedAt,
      rows: response.data.rows || [],
    });
  } catch {
    res.status(502).json({
      connected: false,
      error: "Gagal mengambil data dari Google Search Console API.",
    });
  }
});
