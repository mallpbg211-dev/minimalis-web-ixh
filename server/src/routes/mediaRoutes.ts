import fs from "fs";
import path from "path";
import crypto from "crypto";
import { Router } from "express";
import multer from "multer";
import sharp from "sharp";
import { requireAdmin, requireCsrf } from "../auth.js";
import { config } from "../config.js";
import { commitContentChange } from "../gitSync.js";

export const mediaRouter = Router();

interface MediaAsset {
  id: string;
  filename: string;
  url: string;
  thumbnailUrl?: string;
  mimeType: string;
  sizeBytes: number;
  width?: number;
  height?: number;
  alt: string;
  caption?: string;
  credit?: string;
  uploadedAt: string;
}

const MEDIA_INDEX_FILE = path.join(config.contentRoot, "media", "media.json");
const ALLOWED_FORMATS = new Set(["jpeg", "png", "webp"]);
const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5MB

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_FILE_BYTES },
});

function readMediaIndex(): MediaAsset[] {
  if (!fs.existsSync(MEDIA_INDEX_FILE)) return [];
  return JSON.parse(fs.readFileSync(MEDIA_INDEX_FILE, "utf8")) as MediaAsset[];
}

function writeMediaIndex(items: MediaAsset[]) {
  fs.mkdirSync(path.dirname(MEDIA_INDEX_FILE), { recursive: true });
  fs.writeFileSync(MEDIA_INDEX_FILE, JSON.stringify(items, null, 2), "utf8");
}

mediaRouter.get("/", requireAdmin, (_req, res) => {
  res.json({ items: readMediaIndex() });
});

mediaRouter.post(
  "/upload",
  requireAdmin,
  requireCsrf,
  upload.single("file"),
  async (req, res) => {
    if (!req.file) {
      res.status(400).json({ error: "Berkas gambar tidak ditemukan." });
      return;
    }

    const alt = typeof req.body.alt === "string" ? req.body.alt.trim() : "";
    const caption = typeof req.body.caption === "string" ? req.body.caption.trim() : "";
    const credit = typeof req.body.credit === "string" ? req.body.credit.trim() : "";

    if (alt.length < 3) {
      res.status(400).json({
        error: "Alt text deskriptif wajib diisi (minimal 3 karakter) untuk aksesibilitas.",
      });
      return;
    }

    try {
      const metadata = await sharp(req.file.buffer).metadata();
      if (!metadata.format || !ALLOWED_FORMATS.has(metadata.format)) {
        res.status(400).json({
          error:
            "Format berkas ditolak. Hanya gambar JPEG, PNG, atau WebP yang valid yang diizinkan.",
        });
        return;
      }

      fs.mkdirSync(config.uploadsRoot, { recursive: true });
      const id = `media-${crypto.randomUUID().slice(0, 8)}`;
      const mainFilename = `${id}.webp`;
      const thumbFilename = `${id}-thumb.webp`;

      const mainInfo = await sharp(req.file.buffer)
        .rotate()
        .resize({ width: 1600, withoutEnlargement: true })
        .webp({ quality: 82 })
        .toFile(path.join(config.uploadsRoot, mainFilename));

      await sharp(req.file.buffer)
        .rotate()
        .resize({ width: 480, withoutEnlargement: true })
        .webp({ quality: 75 })
        .toFile(path.join(config.uploadsRoot, thumbFilename));

      const asset: MediaAsset = {
        id,
        filename: mainFilename,
        url: `/images/uploads/${mainFilename}`,
        thumbnailUrl: `/images/uploads/${thumbFilename}`,
        mimeType: "image/webp",
        sizeBytes: mainInfo.size,
        width: mainInfo.width,
        height: mainInfo.height,
        alt,
        caption,
        credit,
        uploadedAt: new Date().toISOString(),
      };

      const items = readMediaIndex();
      items.unshift(asset);
      writeMediaIndex(items);

      await commitContentChange(`Upload media asset ${mainFilename}`, [
        "web/content/media/media.json",
        `web/public/images/uploads/${mainFilename}`,
        `web/public/images/uploads/${thumbFilename}`,
      ]);

      res.status(201).json({ asset });
    } catch {
      res.status(400).json({
        error: "Berkas bukan gambar yang valid atau rusak.",
      });
    }
  }
);
