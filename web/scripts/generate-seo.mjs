import fs from "fs";
import path from "path";
import matter from "gray-matter";

const WEB_ROOT = process.cwd();
const OUT_DIR = path.join(WEB_ROOT, "out");
const NEWS_DIR = path.join(WEB_ROOT, "content", "news");
const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://ixh.example.sch.id"
).replace(/\/$/, "");

if (!fs.existsSync(OUT_DIR)) {
  console.error("Error: web/out directory does not exist. Run next build first.");
  process.exit(1);
}

const staticRoutes = [
  "/",
  "/tentang-kami/",
  "/anggota/",
  "/struktur/",
  "/galeri/",
  "/berita/",
  "/agenda/",
  "/buku-tamu/",
];

const urls = staticRoutes.map((route) => ({
  loc: `${SITE_URL}${route}`,
  lastmod: new Date().toISOString().slice(0, 10),
}));

if (fs.existsSync(NEWS_DIR)) {
  const files = fs
    .readdirSync(NEWS_DIR)
    .filter((f) => f.endsWith(".md") || f.endsWith(".mdx"));

  for (const filename of files) {
    const raw = fs.readFileSync(path.join(NEWS_DIR, filename), "utf8");
    const { data } = matter(raw);
    const status = String(data.status || "draft");
    const noindex = Boolean(data.noindex);
    if (status !== "published" || noindex) continue;

    const slug = String(data.slug || filename.replace(/\.mdx?$/, ""));
    const lastmodSource = String(data.modifiedAt || data.publishedAt || "");
    const lastmod = lastmodSource ? lastmodSource.slice(0, 10) : new Date().toISOString().slice(0, 10);

    urls.push({
      loc: `${SITE_URL}/berita/${slug}/`,
      lastmod,
    });
  }
}

const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${u.lastmod}</lastmod>
  </url>`
  )
  .join("\n")}
</urlset>
`;

const robotsTxt = `User-agent: *
Allow: /
Disallow: /admin/
Disallow: /api/

Sitemap: ${SITE_URL}/sitemap.xml
`;

fs.writeFileSync(path.join(OUT_DIR, "sitemap.xml"), sitemapXml, "utf8");
fs.writeFileSync(path.join(OUT_DIR, "robots.txt"), robotsTxt, "utf8");

console.log(`Generated sitemap.xml (${urls.length} URLs) and robots.txt in web/out/`);
