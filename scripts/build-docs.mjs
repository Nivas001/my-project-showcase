#!/usr/bin/env node
/**
 * Builds the case-study PDFs in public/docs from the site's own content.
 *
 *   npm run docs              every project in CASE_STUDY_DOCS
 *   npm run docs -- s1-dash   only the ones named
 *
 * Reads the database rows with the public key in .env, lays PROJECT_UPDATES
 * over them as the site does, and prints through headless Chromium (CHROMIUM
 * overrides the binary). Needs Node 24, which runs the .ts content files as
 * they are, and ImageMagick to scale the pictures.
 */
import { execFile } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

const run = promisify(execFile);
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
process.chdir(root);
if (existsSync(".env")) process.loadEnvFile(".env");

const { STATIC_PROJECTS, PROJECT_UPDATES, PROJECT_FLOWS } =
  await import("../src/content/static-projects.ts");
const { PROJECT_MEDIA } = await import("../src/content/project-media.ts");
const { PROJECT_LOOKS } = await import("../src/content/project-looks.ts");
const { CASE_STUDY_DOCS } = await import("../src/content/project-docs.ts");

const chromium =
  process.env.CHROMIUM ??
  ["/usr/bin/chromium-browser", "/usr/bin/chromium", "/usr/bin/google-chrome"].find(existsSync);
if (!chromium) throw new Error("No Chromium found. Set CHROMIUM to its path.");

async function rows() {
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  const response = await fetch(`${process.env.SUPABASE_URL}/rest/v1/projects?select=*`, {
    headers: { apikey: key },
  });
  if (!response.ok) throw new Error(`Supabase answered ${response.status}`);
  return response.json();
}

/** The same rules as withStaticProjects in src/lib/projects.server.ts. */
function merge(db) {
  const union = (a = [], b = []) => {
    const seen = new Set((a ?? []).map((v) => v.toLowerCase()));
    return [...(a ?? []), ...b.filter((v) => !seen.has(v.toLowerCase()))];
  };
  const patched = db.map((row) => {
    const { extraTech, extraHighlights, ...facts } = PROJECT_UPDATES[row.slug] ?? {};
    return {
      ...row,
      ...facts,
      tech: union(row.tech, extraTech),
      highlights: union(row.highlights, extraHighlights),
    };
  });
  const taken = new Set(patched.map((row) => row.slug));
  return [...patched, ...STATIC_PROJECTS.filter((p) => !taken.has(p.slug))];
}

const esc = (v) =>
  String(v ?? "").replace(
    /[&<>"]/g,
    (c) => `&${{ "&": "amp", "<": "lt", ">": "gt", '"': "quot" }[c]};`,
  );
const host = (url) => url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

/** Pictures are scaled to the size they print at, so a document stays small. */
async function picture(media, width, dir) {
  const out = join(dir, `${media.src.replace(/\W+/g, "-")}-${width}.jpg`);
  await run("magick", [
    `public${media.src}`,
    "-background",
    "white",
    "-flatten",
    "-resize",
    `${width}x>`,
    "-quality",
    "82",
    out,
  ]);
  return `file://${out}`;
}

const css = readFileSync(join(root, "scripts/build-docs.css"), "utf8");
const mark = `<svg viewBox="8 6 48 52"><path fill="currentColor" d="M53 6.5H24.5A15.5 15.5 0 0 0 24.5 37.5H39.5A4.5 4.5 0 0 1 39.5 46.5H25.15A10.2 10.2 0 0 1 23.86 57.5H39.5A15.5 15.5 0 0 0 39.5 26.5H24.5A4.5 4.5 0 0 1 24.5 17.5H53Z"/><circle cx="16" cy="51" r="7" fill="#f33a11"/></svg>`;

async function build(project, dir) {
  const media = PROJECT_MEDIA[project.slug]?.screens ?? [];
  const wide = media.filter((m) => m.w > m.h);
  const tall = media.filter((m) => m.w <= m.h);
  const cover = wide[0] ?? null;
  const shown = [
    ...wide.slice(1, tall.length ? 7 : 9).map((m) => [m, 700]),
    ...tall.slice(0, 8).map((m) => [m, 340]),
  ];
  const figures = await Promise.all(
    shown.map(async ([m, w]) => {
      const src = await picture(m, w, dir);
      return `<figure class="${m.w > m.h ? "wide" : "tall"}"><img src="${src}"><figcaption>${esc(m.label)}</figcaption></figure>`;
    }),
  );
  const coverSrc = cover ? await picture(cover, 1400, dir) : null;

  const [name, descriptor] = project.title.split(/\s+[-–]\s+/);
  const paragraphs = (project.description || project.summary)
    .split(/\\n{2,}|\n{2,}/)
    .map((p) => p.replace(/\\n/g, " ").trim())
    .filter(Boolean);
  const flow = PROJECT_FLOWS[project.slug] ?? [];
  const decisions = Array.isArray(project.decisions) ? project.decisions : [];
  const look = PROJECT_LOOKS[project.slug];
  const facts = [
    ["Period", project.period],
    ["Role", project.role],
    ["Live", project.live_url && host(project.live_url)],
    [
      "Source",
      project.github_visibility === "public" && project.github_url
        ? host(project.github_url)
        : project.github_visibility === "private" && "Private repository",
    ],
  ].filter(([, v]) => v);
  const section = (title, body, cls = "") =>
    body ? `<section class="${cls}"><h2>${title}</h2>${body}</section>` : "";

  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8">
<title>${esc(name)} — case study — Srinivas M</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Inter+Tight:wght@600;700;800&family=Noto+Sans+Tamil${look?.fonts ? `&family=${look.fonts}` : ""}&display=block">
<style>${css}</style></head><body>
<header><div class="brand">${mark}<span>Srinivas M</span></div><span>nivas.tech/projects/${project.slug}</span></header>
<h1>${esc(name)}</h1>
${descriptor ? `<p class="descriptor">${esc(descriptor)}</p>` : ""}
<p class="lede">${esc(project.summary.replace(/\\n/g, " ").trim())}</p>
<dl>${facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>
${coverSrc ? `<img class="cover" src="${coverSrc}">` : ""}
${section("Overview", paragraphs.map((p) => `<p>${esc(p)}</p>`).join(""))}
${section(
  "How it works",
  flow.length
    ? `<ol class="flow">${flow.map((s) => `<li><b>${esc(s.title)}</b><p>${esc(s.detail)}</p><small>${esc(s.tech)}</small></li>`).join("")}</ol>`
    : "",
)}
${section("What it does", project.highlights.length ? `<ul>${project.highlights.map((h) => `<li>${esc(h)}</li>`).join("")}</ul>` : "")}
${section(
  "Decisions",
  decisions
    .map(
      (d) => `<article><h3>${esc(d.problem)}</h3>
<p><b>Chose</b> ${esc(d.chose)}</p><p><b>Over</b> ${esc((d.options ?? []).join("; "))}</p>
<p><b>Because</b> ${esc(d.because)}</p>${d.cost ? `<p><b>Cost</b> ${esc(d.cost)}</p>` : ""}</article>`,
    )
    .join(""),
  "decisions",
)}
${section(
  "Look and feel",
  look
    ? `<p>${esc(look.idea)}</p><div class="swatches">${look.colors.map((c) => `<div><i style="background:${c.hex}"></i><b>${esc(c.name)}</b><span>${c.hex}</span><small>${esc(c.use)}</small></div>`).join("")}</div>${look.type.map((t) => `<div class="face"><small>${esc(t.family)}, ${esc(t.use.toLowerCase())}</small><p style="font-family:${t.css.replace(/"/g, "'")};font-weight:${t.family === "Bricolage Grotesque" ? 700 : 400}">${esc(t.sample)}</p></div>`).join("")}<ul class="rules">${look.rules.map((r) => `<li>${esc(r)}</li>`).join("")}</ul>`
    : "",
)}
${section("Built with", `<p>${project.tech.map((t) => esc(t.replace(/\.$/, ""))).join(" · ")}</p>`)}
${section("Screens", figures.length ? `<div class="grid">${figures.join("")}</div>` : "", "screens")}
</body></html>`;

  const page = join(dir, `${project.slug}.html`);
  const out = join(root, "public/docs", `${project.slug}.pdf`);
  writeFileSync(page, html);
  await run(
    chromium,
    [
      "--headless=new",
      "--disable-gpu",
      "--no-pdf-header-footer",
      "--allow-file-access-from-files",
      `--user-data-dir=${join(dir, `chrome-${project.slug}`)}`,
      "--virtual-time-budget=8000",
      `--print-to-pdf=${out}`,
      `file://${page}`,
    ],
    { timeout: 60_000 },
  );
  console.log(`public/docs/${project.slug}.pdf  ${Math.round(readFileSync(out).length / 1024)} KB`);
}

const only = process.argv.slice(2);
const all = merge(await rows());
const wanted = [...CASE_STUDY_DOCS].filter((slug) => !only.length || only.includes(slug));
const missing = wanted.filter((slug) => !all.some((p) => p.slug === slug));
if (missing.length) throw new Error(`No project for: ${missing.join(", ")}`);

mkdirSync("public/docs", { recursive: true });
const dir = mkdtempSync(join(tmpdir(), "nivas-docs-"));
try {
  const queue = wanted.map((slug) => all.find((p) => p.slug === slug));
  await Promise.all(
    [0, 1, 2].map(async () => {
      for (let p = queue.shift(); p; p = queue.shift()) await build(p, dir);
    }),
  );
} finally {
  rmSync(dir, { recursive: true, force: true });
}
