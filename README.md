# nivas.tech — Srinivas M's portfolio

![The homepage](screenshots/01-home.png)

The source of **[nivas.tech](https://nivas.tech)**: my work as a website and mobile app developer, with a full case study for every project, plus the parts of a portfolio nobody asked for (an arcade, a horror room, a fake desktop OS).

Built with TanStack Start (React 19, SSR) and Supabase, styled with Tailwind CSS 4, animated with Motion. Connected to [Lovable](https://lovable.dev/projects/6307a852-b20a-4277-b229-dbceb744db18), so commits to `main` sync back to the editor.

## What's on the site

| Page          | Route               | What it is                                                                                                                                                      |
| ------------- | ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Home          | `/`                 | A desktop-style landing page: the lead project running in a browser frame, selected work, skills, a dock                                                        |
| Work          | `/projects`         | The pinned project, the toolbelt, a scroll-driven 3D “how a project ships” story, then every project, filterable and searchable                                 |
| Case study    | `/projects/<slug>`  | The full write-up for one project: overview, how it works, what it does, the decision log (“Calls I made”), screens, the zoomable design board, docs and slides |
| About         | `/about`            | Story, a 75-second showreel (Remotion source in the repo), a 3D studio scene, experience and certificates                                                       |
| Contact       | `/contact`          | Contact form and details                                                                                                                                        |
| Arcade        | `/fun`              | Nine quick games with a public leaderboard, a roast bot, and the posters for the two big games                                                                  |
| Sunny Acres   | `/play/sunny-acres` | A 3D farming game: plant, water, sell, fill orders, win the county fair. Saves in the browser                                                                   |
| Ship It Inc.  | `/play/ship-it`     | A 3D tycoon game about a dev agency in a garage                                                                                                                 |
| Writing       | `/writing`          | Short articles about how the projects work, each with an interactive figure                                                                                     |
| Stories       | `/stories`          | Four short branching stories set around Pondicherry, with eighteen endings                                                                                      |
| Apps          | `/apps`             | Paint, Notes, a tycoon game, a terminal, a music player and other in-browser toys                                                                               |
| Paint wall    | `/wall`             | Everything visitors drew in Paint, with ratings                                                                                                                 |
| The Dark Room | `/horror`           | Branching and narrated horror stories in English, Tamil and Tanglish                                                                                            |
| Admin         | `/admin`            | Sign-in-protected editor for projects, media, decisions and the guestbook                                                                                       |

## Projects and how they're stored

Most projects are rows in the Supabase `projects` table, edited from `/admin`. Each row holds the summary, description, highlights, tech, links, GitHub visibility (`public` / `private` / `none`), downloads, and a **decision log**: what had to be chosen, what lost, why, and what it cost.

Three files in `src/content/` sit on top of the database:

- **`project-media.ts`** — curated screenshots and full-page design captures served from `public/media/<slug>/`, each with its real size so frames match the image. For a slug listed here, these replace the database's media.
- **`static-projects.ts`** — projects defined in code (Suganniya Construction, Jobtrail, Miss Minutes, JLab Buds for Linux, Through Vacations, Plasma Desktop Toolkit, S1 Dash, Mahout, NutriStride, Trio and DevPilot), the step-by-step **“How it works”** flows, and `PROJECT_UPDATES`. They merge into the list by slug, and a database row with the same slug always wins. Saving one of them from `/admin` inserts a real row, and from then on the admin owns it.
- **`project-docs.ts`** — which projects have a generated case-study PDF, and which uploaded files storage has lost.

`PROJECT_UPDATES` lays later facts over database rows when they are read: a new address, a newer period, added capabilities. `live_url: null` takes a dead link off the site. Once the same fact is saved from `/admin`, delete the entry.

- **`project-looks.ts`** — a project's real colours, typefaces and design rules, shown as “Look and feel” on its page and in its PDF.

### Case-study documents

Every project page offers a PDF. If none was uploaded in `/admin`, it serves `public/docs/<slug>.pdf`, which is built from the same content as the page:

```sh
npm run docs              # all of them
npm run docs -- s1-dash   # just one
```

Run it after changing a project, and add new slugs to `CASE_STUDY_DOCS`. It needs Node 24, Chromium and ImageMagick.

### Project case studies at a glance

| Project                             | Kind                                                               | Links                                                                                                                                 |
| ----------------------------------- | ------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------- |
| Estate Ulagam                       | Property platform across 18 markets, with an Expo app              | [live](https://estateulagam.com) · private repo                                                                                       |
| Vaaram Magazine                     | Weekly publication                                                 | [live](https://vaaram.ca)                                                                                                             |
| AARRKKAA International              | Industrial supplier site and admin                                 | [live](https://aarrkkaa.com)                                                                                                          |
| Through Vacations                   | Travel agency site and operations desk                             | [live](https://throughvacations.com) · [GitHub](https://github.com/Nivas001/through-vacations)                                        |
| Velocity                            | Streaming web + Flutter app                                        | [live](https://velocitybox.app) · private repo                                                                                        |
| Ani Bakes                           | Bakery e-commerce                                                  | case study (deployment currently disabled)                                                                                            |
| Suganniya Construction              | Builder website with a 3D build story                              | case study (deployment currently disabled) · private repo                                                                             |
| S1 Dash                             | 17 animated dashboards for an electric scooter, a fork of OpenDash | [GitHub](https://github.com/Nivas001/s1-dash)                                                                                         |
| Mahout                              | Phone app for the same scooter                                     | case study · private repo                                                                                                             |
| NutriStride                         | Offline-first diet and fitness app, Flutter                        | case study                                                                                                                            |
| Trio                                | One desktop window for Claude, Codex and Gemini                    | case study                                                                                                                            |
| DevPilot                            | Local dashboard for AI coding activity                             | case study                                                                                                                            |
| Jobtrail                            | AI job application tracker with a local AI helper                  | [GitHub](https://github.com/Nivas001/jobtrail)                                                                                        |
| Miss Minutes                        | KDE desktop voice assistant with an animated character             | case study · private repo                                                                                                             |
| JLab Buds for Linux                 | Reverse-engineered headphone control (JieLi RCSP)                  | case study                                                                                                                            |
| Plasma Desktop Toolkit              | My own KDE widgets and apps                                        | case study                                                                                                                            |
| Tamil text summarisation (NER)      | Research, PG main project                                          | [demo](https://huggingface.co/spaces/Nivas007/Tamil_txt_Summarisation_NER) · [GitHub](https://github.com/Nivas001/Tamil_text_Summary) |
| CENTAC Android app                  | Flutter app, UG main project                                       | case study                                                                                                                            |
| Clinical Assistance for Dental Care | React + Firebase                                                   | case study                                                                                                                            |

**Miss Minutes** has a page of its own design. A time door opens in the title card and she steps out, an exact SVG port of her QML character with all eight moods. “Talk to her” walks a request through her wake word, transcription, three brains and skills while she acts it out. She also follows you down the page from the corner, commenting on each section. The code is in `src/components/projects/miss-minutes/`.

### Adding a project

- **From the admin** (normal case): sign in at `/admin`, add the project, upload screenshots, write the decision log.
- **From code**: add an entry to `STATIC_PROJECTS` in `src/content/static-projects.ts`, put its images in `public/media/<slug>/` (WebP, `screen-NN-name.webp` at 1440 px wide, `design-NN-name.webp` for full pages at 1200 px wide), list them in `project-media.ts` with their sizes, optionally add a `PROJECT_FLOWS` entry, then add the slug to `project-docs.ts` and run `npm run docs`.
- **Screenshots**: capture apps with invented data. Session names, locations and account details end up public otherwise.

## Stack

|           |                                                                                                   |
| --------- | ------------------------------------------------------------------------------------------------- |
| Framework | TanStack Start + TanStack Router (file-based routes, SSR, server functions), React 19, TypeScript |
| Data      | Supabase: Postgres with row-level security, Auth, Storage; TanStack Query on the client           |
| UI        | Tailwind CSS 4, Radix UI, lucide, Motion, Three.js scenes                                         |
| Build     | Vite via `@lovable.dev/vite-tanstack-config` (Nitro server build)                                 |

The logo lives in `src/components/Logo.tsx`. Standalone files for use elsewhere are in `brand/`.

## Games and stories

- **Sunny Acres** lives in `src/components/sim/acres/`. `balance.ts` holds every number, `sim.ts` the rules with no graphics in them, `world.ts` draws it with three.js, and `SunnyAcres.tsx` is the page around it. `npm run test:acres` has a bot play whole farms and fails if the fair cannot be won.
- **Arcade games** are components in `src/components/games/`. Register a new one in `src/lib/games.ts`, `src/lib/taunts.ts` and `src/routes/fun.tsx`.
- **Stories** are scene graphs in `src/content/tales/`. `npm run test:tales` walks every path and fails on dead ends and unreachable endings. Horror has its own engine in `src/content/horror/`.
- **GLITCH-9000**, the roast bot, uses a hosted model when `LOVABLE_API_KEY` is set and its own lines (`src/lib/roast-brain.ts`) when it is not.

## Who can write to the database

Visitors save scores, story endings, paintings and notes with the publishable key, and row-level security decides what that allows. Emails left on paintings and notes are never readable with it. Moderation runs as the signed-in person and needs a row in `user_roles` with the role `admin`. The rules are in `supabase/migrations/20270101210000_guestbook_access_rules.sql`.

Migrations are not applied by a deploy. Run new ones against the linked project:

```sh
supabase db query --linked -f supabase/migrations/<file>.sql
```

## Development

Requires Node.js 20+ (24 for `npm run docs`, and what Netlify builds with).

```sh
npm install
npm run dev       # http://localhost:8080
npm run build     # production build
npm run lint
npm run format
npm run docs      # rebuild the case-study PDFs
npm run test:acres
npm run test:tales
```

`.env` holds the public Supabase URL and publishable key (safe to commit). Server-only secrets such as `SUPABASE_SERVICE_ROLE_KEY` and `LOVABLE_API_KEY` belong in `.env.local`, which is gitignored and must never be committed.

Database changes live in `supabase/migrations/`. Code that depends on a newer column falls back gracefully when a migration hasn't been applied yet (see `selectAllProjects` in `src/lib/projects.server.ts`).

## Hosting on Netlify

Netlify project: [portfolio-nivas](https://app.netlify.com/projects/portfolio-nivas).
The production deployment builds `Nivas001/my-project-showcase` from `main`.
Keep this as the production branch to deploy each push automatically, including
changes synced from Lovable.
`netlify.toml` sets Node 24, `npm run build`, and the Nitro `netlify` preset.
The publish directory is `dist`; Nitro also generates the serverless SSR/API
handler under `.netlify/functions-internal`. Do not add an `index.html` catch-all.

Set these site environment variables in the Netlify dashboard before deploying:

| Variable                        | Purpose                                                                     |
| ------------------------------- | --------------------------------------------------------------------------- |
| `SUPABASE_URL`                  | Existing Supabase project URL, available to builds and functions            |
| `SUPABASE_PUBLISHABLE_KEY`      | Public key for server requests with row-level security                      |
| `VITE_SUPABASE_URL`             | Same URL, embedded in the browser build                                     |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Same public key, embedded in the browser build                              |
| `SUPABASE_SERVICE_ROLE_KEY`     | Server-only Supabase secret/service-role key for storage and trusted writes |
| `LOVABLE_API_KEY`               | Server-only key for the optional AI roast endpoint                          |

Keep server secrets in Netlify's environment settings, available to builds and
functions, never in `VITE_*` variables or committed files. Vercel variables marked
Sensitive cannot be exported; re-enter those values from the original provider.
The app expects `SUPABASE_SERVICE_ROLE_KEY`, even if the old host used the name
`SUPABASE_SERVICE_ROLE` or `SUPABASE_SECRET_KEY`. Redeploy after changing variables.

Supabase remains hosted separately: keeping the same project preserves its data,
users, and storage. Verify the project is active and its URL responds before
cutting over the domain. Allow the Netlify origin in the authentication provider
used by the Google sign-in flow (Lovable Cloud), and in Supabase's redirect URL
settings wherever applicable. Password sign-in does not use an OAuth redirect.

After verifying the Netlify deployment, add `nivas.tech` and `www.nivas.tech` in
Netlify's domain settings, update the DNS records Netlify supplies, and wait for
HTTPS to be provisioned. Keeping `nivas.tech` also preserves the site's canonical
URLs. Local Netlify state and generated functions are gitignored.

## Working with Lovable

This repository syncs both ways with the Lovable project. Keep `main` in a working state, and **never rewrite pushed history** (no force-push, rebase, amend or squash of pushed commits): Lovable would lose its project history.
