import fs from "node:fs";
import path from "node:path";
import { createServer } from "vite";

const SITE_URL = "https://juliusaalto.com";
const AUTHOR = "Julius Aalto";
const DEFAULT_LANG = "fi"; // "fi" tai "en"

const rootDir = process.cwd();
const distDir = path.join(rootDir, "dist");
const templatePath = path.join(distDir, "index.html");

if (!fs.existsSync(templatePath)) {
  console.error("dist/index.html puuttuu. Aja ensin vite build.");
  process.exit(1);
}

const escapeAttr = (str = "") =>
  String(str)
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

const findBuiltAssetUrl = (img) => {
  if (!img) return `${SITE_URL}/images/favicon.png`;
  if (/^https?:\/\//i.test(img)) return img;

  const cleanPath = img.startsWith("/") ? img : `/${img}`;
  const parsed = path.parse(cleanPath);
  const baseName = parsed.name.replace(/-[A-Za-z0-9_-]{6,}$/, "");
  const assetsDir = path.join(distDir, "assets");

  if (fs.existsSync(assetsDir)) {
    const files = fs.readdirSync(assetsDir);
    const match = files.find(
      (file) =>
        file === `${parsed.name}${parsed.ext}` ||
        (file.startsWith(`${baseName}-`) && file.endsWith(parsed.ext)),
    );
    if (match) {
      return `${SITE_URL}/assets/${match}`;
    }
  }

  return `${SITE_URL}${cleanPath}`;
};

const upsertMeta = (html, attrName, attrValue, content) => {
  const escapedContent = escapeAttr(content);
  const tag = `<meta ${attrName}="${attrValue}" content="${escapedContent}" />`;
  const regex = new RegExp(
    `<meta[^>]*\\b${attrName}=["']${attrValue}["'][^>]*\\/?>`,
    "i",
  );

  if (regex.test(html)) {
    return html.replace(regex, tag);
  }
  return html.replace("</head>", `  ${tag}\n</head>`);
};

const vite = await createServer({
  server: { middlewareMode: true },
  appType: "custom",
});

try {
  const { projects } = await vite.ssrLoadModule("/src/data/projectsData.js");
  const template = fs.readFileSync(templatePath, "utf8");

  for (const project of projects) {
    if (!project?.slug) continue;

    const isFi = DEFAULT_LANG === "fi";
    const title = isFi
      ? project.titleFi || project.titleEn || project.title || ""
      : project.titleEn || project.titleFi || project.title || "";
    const description = isFi
      ? project.descriptionFi ||
        project.descriptionEn ||
        project.description ||
        ""
      : project.descriptionEn ||
        project.descriptionFi ||
        project.description ||
        "";

    const pageTitle = `${title} | ${AUTHOR}`;
    const url = `${SITE_URL}/blog/${project.slug}`;
    const imageUrl = findBuiltAssetUrl(project.image);

    let html = template;
    html = html.replace(
      /<title>[\s\S]*?<\/title>/i,
      `<title>${escapeAttr(pageTitle)}</title>`,
    );
    html = upsertMeta(html, "name", "description", description);
    html = upsertMeta(html, "property", "og:type", "article");
    html = upsertMeta(html, "property", "og:site_name", AUTHOR);
    html = upsertMeta(html, "property", "og:title", pageTitle);
    html = upsertMeta(html, "property", "og:description", description);
    html = upsertMeta(html, "property", "og:url", url);
    html = upsertMeta(html, "property", "og:image", imageUrl);
    html = upsertMeta(html, "name", "twitter:card", "summary_large_image");
    html = upsertMeta(html, "name", "twitter:title", pageTitle);
    html = upsertMeta(html, "name", "twitter:description", description);
    html = upsertMeta(html, "name", "twitter:image", imageUrl);

    const outDir = path.join(distDir, "blog", project.slug);
    fs.mkdirSync(outDir, { recursive: true });
    fs.writeFileSync(path.join(outDir, "index.html"), html, "utf8");
  }

  console.log(`Generoitiin OG-HTML ${projects.length} projektille.`);
} finally {
  await vite.close();
}
