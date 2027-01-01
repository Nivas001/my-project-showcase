import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { CASE_STUDY_DOCS, LOST_FILES } from "@/content/project-docs";
import { PROJECT_MEDIA } from "@/content/project-media";
import { PROJECT_UPDATES, STATIC_PROJECTS } from "@/content/static-projects";
import {
  normaliseDecisions,
  normaliseDownloads,
  PROJECT_COLUMNS,
  PROJECT_COLUMNS_LEGACY,
  type Project,
  type SignedProject,
} from "@/lib/projects";

function isOpaqueKey(value: string) {
  return value.startsWith("sb_publishable_") || value.startsWith("sb_secret_");
}

export function createPublicServerClient() {
  const url = process.env["SUPABASE_URL"]!;
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
  return createClient<Database>(url, key, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const headers = new Headers(init?.headers);
        if (isOpaqueKey(key) && headers.get("Authorization") === `Bearer ${key}`) {
          headers.delete("Authorization");
        }
        headers.set("apikey", key);
        return fetch(input, { ...init, headers });
      },
    },
  });
}

/**
 * Read every project row, newest schema first.
 *
 * `decisions` arrives with a migration the deploy may not have run yet, and
 * PostgREST answers an unknown column with 42703 rather than a null, which
 * would take the whole site down. One retry on the pre-migration column list
 * keeps the pages serving with an empty decision log instead.
 */
export async function selectAllProjects(
  supabase: ReturnType<typeof createPublicServerClient>,
): Promise<Project[]> {
  const query = (columns: string) =>
    supabase.from("projects").select(columns).order("sort_order", { ascending: true });

  const { data, error } = await query(PROJECT_COLUMNS);
  if (!error) return withStaticProjects((data ?? []) as unknown as Project[]);
  if (error.code !== "42703") throw new Error(error.message);

  const legacy = await query(PROJECT_COLUMNS_LEGACY);
  if (legacy.error) throw new Error(legacy.error.message);
  return withStaticProjects((legacy.data ?? []) as unknown as Project[]);
}

/** `base` plus whatever in `extra` it does not already have, ignoring case. */
function mergeUnique(base: string[] | null | undefined, extra: string[] | undefined): string[] {
  const result = [...(base ?? [])];
  if (!extra?.length) return result;
  const seen = new Set(result.map((v) => v.toLowerCase()));
  for (const item of extra) {
    if (!seen.has(item.toLowerCase())) {
      result.push(item);
      seen.add(item.toLowerCase());
    }
  }
  return result;
}

/**
 * Add the code-defined projects (content/static-projects.ts) that have no row
 * yet. A row with the same slug always wins, so saving one of them from the
 * admin hands it over to the database. The sort is stable: on equal
 * sort_order, database rows keep their place ahead of the code-defined ones.
 * PROJECT_UPDATES is laid over the database rows on the way through.
 */
function withStaticProjects(rows: Project[]): Project[] {
  const enriched = rows.map((row) => {
    const patch = PROJECT_UPDATES[row.slug];
    if (!patch) return row;
    return {
      ...row,
      // null is a real value here: it takes a dead link off the page.
      live_url: patch.live_url === undefined ? row.live_url : patch.live_url,
      category: patch.category ?? row.category,
      period: patch.period ?? row.period,
      summary: patch.summary ?? row.summary,
      tech: mergeUnique(row.tech, patch.extraTech),
      highlights: mergeUnique(row.highlights, patch.extraHighlights),
    };
  });
  const taken = new Set(enriched.map((row) => row.slug));
  const extra = STATIC_PROJECTS.filter((project) => !taken.has(project.slug));
  if (extra.length === 0) return enriched;
  return [...enriched, ...extra].sort((a, b) => a.sort_order - b.sort_order);
}

/**
 * Screenshots, design pages and documentation files are stored as object paths
 * in the `project-screenshots` bucket. Turn them into URLs a browser can load,
 * while keeping the raw paths for the admin editor.
 *
 * See storage.server.ts for why these are public URLs rather than signed ones.
 */
export async function signScreenshots(rows: Project[]): Promise<SignedProject[]> {
  const { resolveStorageUrls } = await import("@/lib/storage.server");

  const map = await resolveStorageUrls([
    ...rows.flatMap((row) => row.screenshots ?? []),
    ...rows.flatMap((row) => row.designs ?? []),
    ...rows.map((row) => row.doc_path ?? ""),
    ...rows.map((row) => row.slides_path ?? ""),
  ]);

  const resolve = (path: string) => map.get(path) ?? path;

  // Real file extension in the path — Office Online / Google viewers reject
  // query-string-only URLs when embedding .pptx decks.
  const proxy = (row: Project, kind: "doc" | "slides", path: string) => {
    const ext = (path.split(".").pop() ?? "pdf").toLowerCase();
    return `/api/public/project-file/${encodeURIComponent(row.slug)}/${kind}/${kind === "slides" ? "deck" : "documentation"}.${ext}`;
  };

  const isStored = (path: string | null): path is string => !!path && !LOST_FILES.has(path);

  return rows.map((row) => {
    // Curated media (see content/project-media.ts) wins for the projects it
    // covers. Only the display URLs change: the *_paths the admin editor saves
    // from are left as the database has them.
    const curated = PROJECT_MEDIA[row.slug];
    return {
      ...row,
      screenshot_paths: row.screenshots ?? [],
      design_paths: row.designs ?? [],
      screenshots: curated?.screens.length
        ? curated.screens.map((m) => m.src)
        : (row.screenshots ?? []).map(resolve),
      designs: curated?.designs.length
        ? curated.designs.map((m) => m.src)
        : (row.designs ?? []).map(resolve),
      downloads: normaliseDownloads(row.downloads),
      decisions: normaliseDecisions(row.decisions),
      // Served through a proxy so the file renders inline; ext lets the viewer
      // pick a PDF reader or a slide-deck embed.
      // A project without an uploaded document gets its generated case study.
      doc_signed_url: isStored(row.doc_path)
        ? proxy(row, "doc", row.doc_path)
        : CASE_STUDY_DOCS.has(row.slug)
          ? `/docs/${row.slug}.pdf`
          : null,
      slides_signed_url: isStored(row.slides_path) ? proxy(row, "slides", row.slides_path) : null,
    };
  });
}
