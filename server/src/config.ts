import path from "path";
import crypto from "crypto";

const REPO_ROOT = path.resolve(process.cwd(), "..");

export const config = {
  port: Number(process.env.PORT || 4000),
  nodeEnv: process.env.NODE_ENV || "development",
  frontendOrigin: process.env.FRONTEND_ORIGIN || "http://localhost:3000",
  sessionSecret:
    process.env.SESSION_SECRET ||
    crypto.createHash("sha256").update("ixh-dev-only-secret-change-in-prod").digest("hex"),
  adminEmail: (process.env.ADMIN_EMAIL || "admin@ixh.example.sch.id").toLowerCase(),
  adminPasswordHash: process.env.ADMIN_PASSWORD_HASH || "",
  githubClientId: process.env.GITHUB_CLIENT_ID || "",
  githubClientSecret: process.env.GITHUB_CLIENT_SECRET || "",
  githubAdminUsername: (process.env.GITHUB_ADMIN_USERNAME || "").toLowerCase(),
  googleClientId: process.env.GOOGLE_CLIENT_ID || "",
  googleClientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
  googleRedirectUri:
    process.env.GOOGLE_REDIRECT_URI ||
    "http://localhost:4000/api/admin/gsc/callback",
  gscSiteUrl: process.env.GSC_SITE_URL || "",
  gitCommitEnabled: process.env.GIT_COMMIT_ENABLED !== "false",
  gitAuthorName: process.env.GIT_AUTHOR_NAME || "IX-H Editorial CMS",
  gitAuthorEmail: process.env.GIT_AUTHOR_EMAIL || "cms@ixh.example.sch.id",
  repoRoot: REPO_ROOT,
  webRoot: path.join(REPO_ROOT, "web"),
  contentRoot: path.join(REPO_ROOT, "web", "content"),
  uploadsRoot: path.join(REPO_ROOT, "web", "public", "images", "uploads"),
  gscTokenPath: path.join(REPO_ROOT, "server", ".gsc-token.json"),
};
