import fs from "fs";
import path from "path";
import crypto from "crypto";
import { Router } from "express";
import rateLimit from "express-rate-limit";
import { z } from "zod";
import { requireAdmin, requireCsrf } from "../auth.js";
import { config } from "../config.js";
import { commitContentChange } from "../gitSync.js";

export const guestbookRouter = Router();

interface GuestbookEntry {
  id: string;
  name: string;
  affiliation: string;
  message: string;
  createdAt: string;
  status: "pending" | "approved" | "rejected";
}

const GUESTBOOK_FILE = path.join(config.contentRoot, "guestbook", "submissions.json");

function readGuestbook(): GuestbookEntry[] {
  if (!fs.existsSync(GUESTBOOK_FILE)) return [];
  return JSON.parse(fs.readFileSync(GUESTBOOK_FILE, "utf8")) as GuestbookEntry[];
}

function writeGuestbook(entries: GuestbookEntry[]) {
  fs.mkdirSync(path.dirname(GUESTBOOK_FILE), { recursive: true });
  fs.writeFileSync(GUESTBOOK_FILE, JSON.stringify(entries, null, 2), "utf8");
}

function stripAllHtml(input: string): string {
  return input
    .replace(/<[^>]*>/g, "")
    .replace(/[<>]/g, "")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .trim();
}

const submitLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: "Batas pengiriman pesan tercapai. Silakan coba lagi setelah 15 menit.",
  },
});

const submissionSchema = z.object({
  name: z.string().min(2).max(80),
  affiliation: z.string().max(80).optional().default(""),
  message: z.string().min(10).max(600),
  website: z.string().optional().default(""),
});

guestbookRouter.get("/", (_req, res) => {
  const entries = readGuestbook()
    .filter((e) => e.status === "approved")
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  res.json({ entries });
});

guestbookRouter.post("/", submitLimiter, (req, res) => {
  const parsed = submissionSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Data buku tamu tidak valid." });
    return;
  }

  // Honeypot anti-spam check
  if (parsed.data.website.trim().length > 0) {
    res.status(400).json({ error: "Permintaan ditolak oleh filter spam." });
    return;
  }

  const cleanName = stripAllHtml(parsed.data.name);
  const cleanAffiliation = stripAllHtml(parsed.data.affiliation);
  const cleanMessage = stripAllHtml(parsed.data.message);

  if (cleanName.length < 2 || cleanMessage.length < 10) {
    res.status(400).json({ error: "Nama atau pesan tidak memenuhi panjang minimum." });
    return;
  }

  const entries = readGuestbook();
  const entry: GuestbookEntry = {
    id: `gb-${crypto.randomUUID().slice(0, 8)}`,
    name: cleanName,
    affiliation: cleanAffiliation,
    message: cleanMessage,
    createdAt: new Date().toISOString(),
    status: "pending",
  };

  entries.unshift(entry);
  writeGuestbook(entries);

  res.status(201).json({
    message:
      "Pesan Anda berhasil dikirim dan menunggu moderasi administrator sebelum tampil di halaman publik.",
  });
});

guestbookRouter.get("/admin", requireAdmin, (_req, res) => {
  const entries = readGuestbook().sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt)
  );
  res.json({ entries });
});

guestbookRouter.patch("/admin/:id", requireAdmin, requireCsrf, async (req, res) => {
  const status = req.body?.status;
  if (status !== "approved" && status !== "rejected" && status !== "pending") {
    res.status(400).json({ error: "Status moderasi tidak valid." });
    return;
  }

  const entries = readGuestbook();
  const target = entries.find((e) => e.id === req.params.id);
  if (!target) {
    res.status(404).json({ error: "Entri buku tamu tidak ditemukan." });
    return;
  }

  target.status = status;
  writeGuestbook(entries);
  await commitContentChange(`Moderate guestbook ${target.id} -> ${status}`, [
    "web/content/guestbook/submissions.json",
  ]);
  res.json({ entry: target });
});

guestbookRouter.delete("/admin/:id", requireAdmin, requireCsrf, async (req, res) => {
  const entries = readGuestbook();
  const next = entries.filter((e) => e.id !== req.params.id);
  if (next.length === entries.length) {
    res.status(404).json({ error: "Entri buku tamu tidak ditemukan." });
    return;
  }
  writeGuestbook(next);
  await commitContentChange(`Delete guestbook ${req.params.id}`, [
    "web/content/guestbook/submissions.json",
  ]);
  res.json({ ok: true });
});
