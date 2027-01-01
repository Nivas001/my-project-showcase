/**
 * Projects defined in code rather than in the `projects` table.
 *
 * Every other project is a database row edited from /admin. These were
 * added straight from their repositories, so they ship with the site and need
 * no database write to appear. They merge into the list by slug
 * (see selectAllProjects): the moment a row with the same slug exists — for
 * example after saving one of these from the admin editor — the row wins and
 * the entry here is ignored.
 *
 * Media for each slug lives in content/project-media.ts.
 */

import type { Project } from "@/lib/projects";

/** Ids of code-defined projects start with this, so the admin can tell them apart. */
export const STATIC_ID_PREFIX = "static-";

const base = {
  doc_url: null,
  doc_path: null,
  slides_url: null,
  slides_path: null,
  video_url: null,
  downloads: [],
  screenshots: [],
  designs: [],
} satisfies Partial<Project>;

export const STATIC_PROJECTS: Project[] = [
  {
    ...base,
    id: `${STATIC_ID_PREFIX}suganniya-construction`,
    slug: "suganniya-construction",
    title: "Suganniya Construction - Builder Website",
    category: "Web",
    period: "Oct 2026",
    role: "Sole Full-Stack Developer & Designer",
    featured: true,
    sort_order: 4,
    // The Vercel deployment is disabled (HTTP 402). Put the URL back when it is hosted again.
    live_url: null,
    github_url: "https://github.com/Nivas001/suganniya-construction",
    github_visibility: "private",
    summary:
      "A fast, static, multi-page website for a Trichy builder, in a hand-made “Site Work” look: concrete textures, safety-yellow and bold type. It has a cost estimator, a scroll-driven 3D story of a building going up, a two-minute About video made entirely in code, and a Supabase-backed admin for enquiries and content.",
    description: [
      "Suganniya Construction builds houses, apartments and commercial buildings across Tamil Nadu from a head office in Trichy. The website has fourteen plain HTML pages: services, projects with a service-area map, a seven-stage build process, pricing, reviews, building guides, careers and contact. Every icon, floor plan and the map itself is drawn in code (js/art.js), so the site does not depend on stock illustration.",
      "How it works: the pages are static HTML, CSS and vanilla JavaScript, so they load instantly and need no framework. Content (company details, projects, reviews, gallery, accent colour, homepage figures) comes from js/data.js. When Supabase is connected, it comes from the database instead. A build script bundles the Supabase browser client and writes the sitemap, robots.txt and canonical URLs. Vercel serves the folder plus two serverless functions, one for content and one for enquiries.",
      "Enquiries go through a validated, write-only Postgres function with per-phone throttling. The public can submit a request but can never read one back. Row-level security protects customer records, and admin access needs an explicit row in sc_admins, not just a signed-in account. The admin panel lists, searches, filters and exports requests as CSV, with one-tap call or WhatsApp. It also edits business details, the accent colour (with a contrast check), the homepage banner, projects, gallery photos and reviews. Without Supabase on localhost, it runs in a browser-only preview mode.",
      "“Watch a complex go up” (build.html) is a scroll-driven Three.js scene of a G+4 apartment block over 24 months: pen sketch, blueprint, excavation, the frame, a services x-ray, plaster and paint, a section through the furnished flats, then a dusk handover. It is modelled entirely in code, with photo-scanned textures and HDR skies.",
      "The About-page video is generated, not edited. A script.json holds the narration, an HTML composition animates every scene in the site's style, the music and sound effects are synthesised in Python, Indian English neural voices read the voiceover, and build.py renders the MP4, its poster and the chapter list on the page. When the phone number or photos change, it is rebuilt with one command.",
      "Status: the site is a working preview. Projects, figures, team and reviews are sample content, flagged with an on-page notice until the business supplies verified details.",
    ].join("\n\n"),
    highlights: [
      "14 static pages that load instantly: no framework, no hydration, no layout shift",
      "Cost estimator with Basic / Standard / Premium packages and a stage-wise payment schedule",
      "Scroll-driven 3D build story in Three.js: sketch → blueprint → foundation → frame → interiors → dusk handover",
      "Two-minute About video built from code: narration script, animated composition, synthesised sound, neural voiceover",
      "Admin panel: enquiries with search, status, CSV export and call/WhatsApp, plus content, colour and banner editing",
      "Write-only enquiry RPC with per-phone throttling; row-level security on every table",
      "Projects map of central Tamil Nadu and per-project pages with floor plan, timeline and quality record",
      "Browser QA script checks all 14 pages at desktop and mobile widths, including backend failure paths",
    ],
    tech: [
      "HTML",
      "CSS",
      "JavaScript",
      "Three.js",
      "esbuild",
      "Supabase",
      "PostgreSQL",
      "Row-level security",
      "Vercel Functions",
      "Python",
      "ffmpeg",
      "Playwright",
    ],
    decisions: [
      {
        problem:
          "A builder's site is read on mid-range phones over mobile data, mostly by people deciding whether to call.",
        options: ["React / Next.js app", "WordPress theme"],
        chose: "Static multi-page HTML with vanilla JavaScript",
        because:
          "Every page is just a file, so first paint is immediate, hosting is free and nothing breaks when a dependency updates. Shared header, footer and cards come from one small site.js.",
        cost: "No component system, so shared markup is generated by script, and the 3D page needs its own esbuild bundle.",
      },
      {
        problem:
          "Explaining how a building goes up in stages, without filming a real site that does not exist yet.",
        options: ["Pre-rendered video", "Static stage photos"],
        chose: "A Three.js scene modelled in code and scrubbed by scroll",
        because:
          "The visitor controls the pace, every stage is the same building, and the camera can cut a section through the finished flats, which no photo can do.",
        cost: "Heavy on low-end GPUs. Assets need care (compressed textures, glTF props), and the page ships a separate bundle.",
      },
      {
        problem: "Public enquiry forms must write customer data without ever exposing it.",
        options: ["Direct insert into the table from the browser", "Third-party form service"],
        chose: "A validated, write-only Postgres RPC behind RLS",
        because:
          "The browser can call exactly one function that checks the input and throttles per phone number. It has no read path at all, so a leaked key reveals nothing.",
        cost: "CAPTCHA and broader abuse limits are still needed before running paid advertising.",
      },
      {
        problem:
          "The About video has to change whenever the phone number, address or photos change.",
        options: ["Edit it by hand in a video editor"],
        chose:
          "Generate it from code: script → composition → synthesised sound → neural voice → ffmpeg",
        because:
          "One command rebuilds it. The voiceover never reads the phone number aloud, so new details need no new recordings, and cached voice clips keep rebuilds to about six minutes.",
        cost: "A Python, ffmpeg and Playwright toolchain just to make one video.",
      },
    ],
  },
  {
    ...base,
    id: `${STATIC_ID_PREFIX}jobtrail`,
    slug: "jobtrail",
    title: "Jobtrail - AI Job Application Tracker",
    category: "Web",
    period: "Oct 2026 — ongoing",
    role: "Solo developer",
    featured: false,
    sort_order: 5,
    live_url: null,
    github_url: "https://github.com/Nivas001/jobtrail",
    github_visibility: "public",
    summary:
      "A job application tracker that tells you which resume to send, writes the cover letter, preps you for the interview and fills in the application form, all with AI that runs through a helper on your own computer instead of a paid API key.",
    description: [
      "Job hunting with several versions of a resume gets messy fast: which one went to whom, which one fits this posting, what it is missing, and whether you ever followed up. Jobtrail keeps every application on one drag-and-drop board (Wishlist → Applied → Interview → Offer → Rejected), logs every move to the application's timeline, and answers those questions with AI.",
      "How it works: the app is Next.js 16 with React 19 and Server Actions, backed by Appwrite for GitHub sign-in, tables and a private resume bucket. Every row and file has owner-only permissions, and sign-in is limited to an allowlist. Resumes are uploaded as PDFs, and their text is extracted with unpdf so the AI can read them.",
      "The AI is not a hosted API. A small Node helper (helper/server.mjs) runs on your computer on 127.0.0.1:4777. The browser calls it directly, and it turns each request into an Antigravity CLI call with a JSON schema (agy --print --output-format json --json-schema …), so every answer comes back as validated JSON. Each call runs in an empty temporary workspace with tools disabled. The helper answers only allowlisted origins and refuses to fetch local-network URLs. Because the hosted site talks to localhost, it sends Chrome's Private Network Access header, and the browser asks once for permission.",
      "From one job link or pasted posting, it extracts company, role, location, work mode and salary. It then compares all your resumes against the posting, picks the best one, scores the fit from 0 to 100, lists matched and missing keywords, and suggests concrete edits. It can also draft a cover letter in the tone you choose, an interview prep sheet (likely technical and behavioural questions with tips tied to your real projects, plus questions to ask them), and follow-up or thank-you emails.",
      "Auto-fill opens the company's Greenhouse, Lever or Ashby form in its own Chromium window using playwright-core. It attaches the best-matching resume, waits until the site has really accepted the upload, fills standard fields from your profile, and sends the remaining questions to the AI, which answers only from your profile and resume. It leaves blank what it cannot honestly answer, plus legal agreements, declines demographic questions and never ticks marketing opt-ins. It never clicks Submit. You review and send, and the card moves to Applied when the confirmation page appears.",
      "The dashboard shows active applications, response rate, interviews, offers, a weekly chart, the pipeline breakdown, follow-ups due and applications that have gone quiet. A notification bell surfaces interviews in the next three days and overdue follow-ups. Interviews export as calendar invites (.ics), and the whole pipeline exports as a CSV with spreadsheet-formula injection neutralised. When the helper is unreachable (on a phone, say), the AI buttons disable and everything else keeps working.",
    ].join("\n\n"),
    highlights: [
      "Drag-and-drop pipeline board with a per-application activity timeline",
      "Paste a job link → AI fills company, role, location, work mode and salary",
      "Resume match: compares every resume, picks the best, 0–100 fit score, missing keywords, suggested edits",
      "AI cover letters, interview prep sheets, and follow-up / thank-you emails grounded in your real resume",
      "Greenhouse / Lever / Ashby auto-fill in a separate Chromium window that stops before Submit",
      "Local AI helper: Antigravity CLI with JSON-schema output, tools disabled, origin allowlist, no API key",
      "Dashboard with response rate, weekly chart, follow-ups due, gone-quiet applications and a notification bell",
      "Interview .ics invites, CSV export, resume versions; GitHub sign-in with owner-only permissions",
    ],
    tech: [
      "Next.js 16",
      "React 19",
      "TypeScript",
      "Tailwind CSS 4",
      "shadcn/ui",
      "dnd-kit",
      "Recharts",
      "Appwrite",
      "unpdf",
      "playwright-core",
      "Node.js",
      "Antigravity CLI",
      "Zod",
      "Vercel",
    ],
    decisions: [
      {
        problem: "AI features normally mean a paid API key, and resumes are personal data.",
        options: ["Call a hosted LLM API from the server", "Ship a key to the browser"],
        chose: "A localhost helper that drives the Antigravity CLI already signed in on my machine",
        because:
          "There is no key to leak or pay for, resume text goes only to the model I already use, and JSON-schema output makes every answer machine-checkable.",
        cost: "AI works only on a computer running the helper. The hosted site needs Private Network Access permission, and the AI buttons are disabled on a phone.",
      },
      {
        problem: "Auto-filling job applications can easily submit something wrong in your name.",
        options: ["Full auto-apply", "Browser extension"],
        chose: "Fill the form in a separate Chromium profile, then stop before Submit",
        because:
          "The AI answers only from the profile and resume, leaves blank anything it cannot honestly answer, and the human always makes the final click. Jobtrail detects the confirmation page itself.",
        cost: "Only Greenhouse, Lever and Ashby are supported properly. LinkedIn Easy Apply, Indeed and Naukri are left out because their terms forbid automation.",
      },
      {
        problem:
          "The database lives in Appwrite's Singapore region, but Vercel runs functions in the US by default.",
        options: ["Default US region"],
        chose: "Pin Vercel functions to Singapore (sin1), next to the Appwrite region",
        because:
          "Server Actions make several database calls per interaction. Putting compute beside the data removes a cross-ocean hop from every one of them.",
        cost: "Cold starts are slower for visitors far from Asia.",
      },
    ],
  },
  {
    ...base,
    id: `${STATIC_ID_PREFIX}miss-minutes`,
    slug: "miss-minutes",
    title: "Miss Minutes - Desktop Voice Assistant",
    category: "Desktop",
    period: "Oct 2026 — ongoing",
    role: "Solo developer",
    featured: true,
    sort_order: 5,
    live_url: null,
    github_url: "https://github.com/Nivas001/miss-minutes",
    github_visibility: "private",
    summary:
      "A voice assistant for my KDE Plasma desktop, living as an animated cartoon clock. Say “Hey Minutes” and she listens, works out what you meant through three tiers of brains (instant rules, a local GPU model, then a cloud model), does it, and answers out loud. Wake word, speech-to-text and voice all run locally.",
    description: [
      "Miss Minutes is a personal assistant that lives on my Linux desktop as a widget and a floating Meta+M overlay. She is a hand-built QML character, a flat orange clock with lashed eyes, rubber-hose arms and white gloves, rendered as a glowing hologram. She has eight moods (idle, listening, thinking, speaking, acting, confirming, sad and sleeping), each with its own pose. Her mouth follows her voice level, her hour ticks light up as a mic meter while she listens and chase around while she thinks, she hops through a ripple of “time-door” rings when she does something, and she does a little hop at the top of every hour.",
      "How a request flows: Vosk listens continuously for “Hey Minutes” with a tiny grammar. Silero VAD records the command, picking up audio spoken while the models were still loading, and faster-whisper transcribes it on the GPU. The text then goes through three routing tiers. First is a 700-line regex router with speech clean-up and compound-command planning, which handles time, timers, volume and apps instantly. Unmatched requests go to “minutes-brain”, Qwen3-1.7B on Ollama with a generated prompt and a strict JSON schema, which either picks skills, makes small talk, or hands off. Anything that needs knowledge goes to Gemini through the Antigravity CLI in a warm session, with web snippets when needed. The reply is spoken by Kokoro TTS while the UI updates over a local WebSocket.",
      "She can do around fifty things: open and close apps, play songs, artists and playlists on Spotify, set reminders that survive restarts, run focus sessions with Do Not Disturb, check battery and system load, toggle Wi-Fi and Bluetooth, take screenshots, and keep the screen awake. As a developer assistant she can open projects in VS Code, start dev servers, run tests, builds and lint, show git status, write a stand-up summary, draft commit messages, and report pull requests, CI and Vercel deploys. She can also explain, review or translate the clipboard.",
      "She remembers. Personal facts, people, important dates, likes and plans you mention are kept in a local JSON memory, and she follows up on them: how did the interview go, a birthday reminder, a break nudge after 90 minutes of non-stop work, a check-in the day after a rough one. All of this respects mute, focus and quiet hours.",
      "Safety is built in, not bolted on. Shell commands proposed by the cloud model are shown and need explicit approval; a conservative parser lets negative or ambiguous wording win (“okay, don't run it” never runs it). Every turn carries its own cancellation token, so a late cloud reply can't fire actions after you've interrupted. Local-only mode blocks every cloud path, including clipboard AI and commit-message drafting.",
      "Engineering: a Python daemon (PySide6) runs as a systemd user service, exposes a D-Bus API (org.minutes.Assistant) and a CLI (minutes ask / say / listen), and keeps speech models in a child process that unloads after inactivity. A KWin script binds Meta+M. Ollama starts on demand and is stopped when idle, and the GPU guard skips the local model when memory is tight. 281 tests cover routing, the local brain, memory, safety, wake timing and latency budgets. Measured on my machine, deterministic answers take about 0.01 s and warm cloud answers about 4 s.",
    ].join("\n\n"),
    highlights: [
      "Hand-built animated QML character with 8 moods, lip-sync to voice level, blinking, glances and hologram effects",
      "Fully local speech: Vosk wake word, Silero VAD, faster-whisper on CUDA, Kokoro neural voice",
      "Three-tier brain: instant regex router → Qwen3-1.7B on Ollama (JSON schema) → Gemini via Antigravity",
      "About 50 skills: apps, Spotify, reminders, focus mode, Wi-Fi/Bluetooth, screenshots, weather, screen time",
      "Developer skills: open projects, dev servers, tests/builds, git status, stand-ups, commit messages, PRs, CI and deploys",
      "Personal memory with caring follow-ups: birthdays, plans, break nudges, quiet hours",
      "Safety: approval for shell commands, per-turn cancellation, a local-only mode that blocks every cloud path",
      "systemd service + D-Bus API + CLI + KWin Meta+M hotkey + Plasma widget; 281 passing tests",
    ],
    tech: [
      "Python",
      "PySide6",
      "Qt Quick / QML",
      "KDE Plasma",
      "KWin scripting",
      "D-Bus",
      "WebSockets",
      "Vosk",
      "Silero VAD",
      "faster-whisper",
      "Kokoro TTS",
      "Ollama",
      "Qwen3-1.7B",
      "Gemini (Antigravity CLI)",
      "systemd",
      "PipeWire",
      "pytest",
    ],
    decisions: [
      {
        problem:
          "Most requests (“what's the time”, “volume up”) need an instant answer, but some need real knowledge.",
        options: ["Send everything to one cloud model", "Run one large local model for everything"],
        chose:
          "Three tiers: deterministic rules → a 1.7B local model on the GPU → a cloud model, each handing off only what it can't do",
        because:
          "The rules answer in about 10 ms with zero hallucination risk. The small model handles loose phrasing (“crank the tunes up a bit”) in well under a second, and the cloud is used only when it adds value. Both brains read their skill list from one source, so they always agree on what she can do.",
        cost: "Three places a request can be misrouted, so an evaluation set (model/cases.jsonl), separate from the prompt's own examples, is needed to keep the local model honest.",
      },
      {
        problem:
          "The wake word fired, but the assistant still seemed deaf: a short Whisper re-check of the wake phrase kept rejecting it as “HEMNIT” or “a minute”.",
        options: ["Add more spelling aliases", "Raise the Vosk confidence bar"],
        chose:
          "Trust Vosk's acoustic word-end timing, start recording immediately, and give Whisper the whole command instead",
        because:
          "Whisper is good at sentences and bad at spelling a made-up name from half a second of audio. Keeping the audio spoken while models load means nothing is lost.",
        cost: "The lightweight recogniser now gets continuous idle audio, about 3% of one CPU core.",
      },
      {
        problem:
          "A cloud model that can propose shell commands is dangerous if “okay, don't run it” sounds like a yes.",
        options: ["Match YES before NO", "Auto-run “safe-looking” commands"],
        chose: "A conservative confirmation parser where any negative or ambiguous wording rejects",
        because:
          "Executing is the irreversible side, so only an explicit, unambiguous yes approves, and the WebSocket API requires a JSON boolean true.",
        cost: "She sometimes asks twice when you meant yes.",
      },
      {
        problem: "Cold cloud answers sometimes took 40–55 seconds, or never arrived.",
        options: ["Always use the strongest model", "Keep every model loaded all the time"],
        chose:
          "A faster model for ordinary questions, a 30-minute warm session, and a 25-second budget shared across retries, fallbacks and web lookups",
        because:
          "Measured on my machine: 16 s from a cold start, about 4 s once warm. When the budget runs out she says so out loud instead of hanging, and “think harder about …” still reaches the deep model.",
        cost: "The warm session holds memory between questions, and very long answers need an explicit request.",
      },
    ],
  },
  {
    ...base,
    id: `${STATIC_ID_PREFIX}jlab-buds-linux`,
    slug: "jlab-buds-linux",
    title: "JLab Buds for Linux - Reverse-Engineered Headphone Control",
    category: "Desktop",
    period: "Oct 2026",
    role: "Solo — reverse engineering & app",
    featured: false,
    sort_order: 5,
    live_url: null,
    github_url: null,
    github_visibility: "none",
    summary:
      "My JLab JBuds Lux ANC headphones could only be controlled from a phone app. I decompiled the Android app, recovered the JieLi RCSP protocol and its native authentication, reimplemented both in Python, and built a native KDE app, a CLI, a background service and global shortcuts for noise cancelling, EQ and every other setting.",
    description: [
      "The JBuds Lux ANC's noise cancelling, EQ, volume limit, Clear Voice and touch controls are only exposed through JLab's Android app. On a Linux laptop the earbuds play audio fine, but none of those settings can be reached. This project closes that gap without touching the audio path.",
      "Finding the protocol: I pulled the APK and decompiled it with JADX. The model maps to device pid 17 on a JieLi chip, which means the app speaks JieLi's RCSP protocol over classic Bluetooth SPP, not BLE. I traced the frame format through ParseHelper (FE DC BA | flags | opcode | length | body | EF), the system-info attributes (battery, EQ, noise mode) and JLab's own custom opcode (0xFF), and checked everything against bytes captured from the phone's Bluetooth logs and from the real headphones.",
      "Breaking the handshake: the earbuds refuse commands until a challenge-response authentication succeeds, and that lives in native code (libjl_bluetooth.so). I loaded the ARM64 library into the Unicorn CPU emulator and called its E1 function directly, which identified it as Bluetooth's standard E1 (SAFER+) with a fixed key and address stored in the library's .data section. I then reimplemented SAFER+ in pure Python (auth.py) and verified it matches the native code 20 out of 20 times, and against live challenges from the device.",
      "The app: BlueZ opens the RFCOMM socket. A Profile1 client is registered for the SPP UUID and Device1.ConnectProfile is called, so A2DP/HFP audio is never interrupted. A background service (jlab-budsd, a D-Bus-activated systemd user unit) owns the connection, reconnects with backoff, polls battery, and publishes its state over D-Bus. The PySide6 + Kirigami app has a live battery ring, Noise Cancelling / Be Aware / Off, a draggable 10-band EQ graph with presets and saved profiles, volume limit, Clear Voice, spatial audio, touch controls, voice prompts and which modes the ANC button cycles through. A jlab-buds CLI does the same from the terminal, and Meta+Alt+N / E / B cycle noise mode, cycle EQ or show battery with an on-screen display.",
      "I kept a strict list of what is never sent: OTA firmware opcodes, reboot, factory reset and JLab's “clear pair record”. Everything in PROTOCOL.md is documented from the decompiled source and confirmed against the real device.",
    ].join("\n\n"),
    highlights: [
      "Decompiled the JLab Android app (JADX) and mapped the JieLi RCSP protocol: framing, opcodes, attributes",
      "Emulated the native ARM64 auth library in Unicorn to identify Bluetooth E1 / SAFER+ with JieLi's fixed key",
      "Pure-Python SAFER+ authentication that matches the native library 20/20 and the live device",
      "BlueZ Profile1 SPP transport that never interrupts A2DP / HFP audio",
      "Native KDE app: battery ring, ANC modes, draggable 10-band EQ, saved profiles, every hidden setting",
      "D-Bus-activated systemd service with reconnect backoff, low-battery notifications and live state",
      "CLI (jlab-buds anc|eq|set|profile) and global shortcuts with on-screen display",
      "Written protocol spec (PROTOCOL.md) with a do-not-send list for firmware, reset and pairing opcodes",
    ],
    tech: [
      "Python",
      "Reverse engineering",
      "JADX",
      "Unicorn Engine",
      "ARM64",
      "pyelftools",
      "Bluetooth SPP / RFCOMM",
      "BlueZ",
      "D-Bus",
      "PySide6",
      "Kirigami / QML",
      "systemd",
      "KDE Plasma",
    ],
    decisions: [
      {
        problem: "The authentication algorithm lived only in a stripped native ARM64 library.",
        options: [
          "Disassemble and port it instruction by instruction",
          "Replay a captured handshake",
        ],
        chose:
          "Run the library's own E1 function in the Unicorn emulator and treat it as an oracle",
        because:
          "Feeding it chosen inputs showed it was standard Bluetooth E1 (SAFER+) with a fixed key. That made a clean Python reimplementation possible, testable against the oracle and against live device challenges. Replays fail because the challenge is random every time.",
        cost: "Malloc, free and the stack guard had to be stubbed by hand so the emulated code could run outside Android.",
      },
      {
        problem:
          "Opening a control channel to Bluetooth headphones can knock out the audio stream.",
        options: ["Open a raw RFCOMM socket on a guessed channel"],
        chose:
          "Register a BlueZ Profile1 client for the SPP UUID and let BlueZ hand over the socket",
        because:
          "BlueZ does the SDP lookup and manages the channel alongside A2DP/HFP, so music keeps playing while settings change.",
        cost: "It needs a GLib main loop thread for dbus-python next to the Qt event loop.",
      },
      {
        problem:
          "The GUI, the CLI and the keyboard shortcuts all need the headphones at the same time.",
        options: ["Each client opens its own Bluetooth connection"],
        chose: "One D-Bus-activated service owns the link; every client talks D-Bus",
        because:
          "The headphones accept a single control channel. A service serialises commands, keeps state in one place, and starts on demand when any client calls it.",
        cost: "One more moving part to install: a systemd unit and a D-Bus activation file.",
      },
    ],
  },
  {
    ...base,
    id: `${STATIC_ID_PREFIX}through-vacations`,
    slug: "through-vacations",
    title: "Through Vacations - Travel Agency Platform",
    category: "Live",
    period: "Oct 2026 — ongoing",
    role: "Sole Full-Stack Developer & Designer",
    featured: true,
    sort_order: 2,
    live_url: "https://throughvacations.com",
    github_url: "https://github.com/Nivas001/through-vacations",
    github_visibility: "public",
    summary:
      "The website and operations desk for a Puducherry travel agency. Travellers filter holidays, shape a trip on a map, hold seats on group departures and follow their booking; the team runs quotations, vouchers, bookings and content from a protected travel desk.",
    description: [
      "Through Vacations plans holidays across India and abroad from Puducherry, and until this project it lived on Instagram. What began as a postcard-style preview is now the agency's live site at throughvacations.com, with real accounts, real seat counts and the desk the team works from.",
      "The public side has a holiday catalogue filtered by destination, style, duration and month; itineraries with day plans, package tiers, inclusions and maps; group departures with live seat availability; a Trip Shaper that starts from your departure airport; a journal, travel services and a world clock. My Trip follows a request from enquiry to confirmation, and guests can look one up with a reference.",
      "The travel desk covers the agency's working day: enquiries with follow-ups, customers and their trips, bookings and seat holds, and a quotation builder for tours, hotels, transport, flights, trains and activities that produces branded PDFs. An accepted quotation becomes a booking, then a voucher. Staff roles decide who sees what, and changes are kept in a history.",
      "How it works: Next.js 16 and React 19 run on Cloudflare Workers through OpenNext. Pages prerender from a bundled catalogue, and published edits from D1 are merged over it by slug at runtime. Better Auth keeps sessions in D1 through Drizzle, with Google sign-in and one-time email codes. Availability is a D1 view over capacity, offline bookings and active holds, and database constraints stop a seat being sold twice. A scheduled Worker clears expired holds.",
      "No payment is taken online. The team confirms the price and records the payment, which is how the agency already sells.",
    ].join("\n\n"),
    highlights: [
      "Holiday catalogue filtered by destination, style, duration and month, with day-by-day itineraries and maps",
      "Group departures with live seat counts: travellers hold seats, and expired holds are released on a schedule",
      "Trip Shaper: pick a departure airport on a map, then dates, travellers and pace",
      "My Trip: follow a request, review the plan and message the team, as a member or a guest",
      "Quotation builder for tours, hotels, transport, flights, trains and activities, with branded PDFs",
      "Quotation to booking to voucher in one flow, with a private page where the customer accepts",
      "Staff roles, team page and a history of changes in the travel desk",
      "Google sign-in and one-time email codes through Better Auth, stored in Cloudflare D1",
    ],
    tech: [
      "Next.js 16",
      "React 19",
      "TypeScript",
      "Tailwind CSS 4",
      "shadcn/ui",
      "Cloudflare Workers",
      "OpenNext",
      "Cloudflare D1",
      "Drizzle ORM",
      "Better Auth",
      "Resend",
      "Zod",
      "React PDF",
      "Motion",
      "Leaflet",
      "Three.js",
    ],
    decisions: [
      {
        problem:
          "A travel agency's real quote depends on dates, hotels and availability, so a fixed online price is usually wrong.",
        options: ["Cart and online payment", "A price table per trip"],
        chose: "A request with dates and travellers, then a custom quotation from the team",
        because:
          "It matches how the agency already sells, and the site never promises a price it cannot honour.",
        cost: "No instant booking, and every request needs a person to answer it.",
      },
      {
        problem: "Two people can try to hold the last seat on a group trip at the same moment.",
        options: ["Check the count in application code", "Let staff fix double bookings by hand"],
        chose: "Work out availability in a D1 view and enforce capacity with database constraints",
        because:
          "The database is the one place both requests have to pass through, so the second one fails cleanly instead of overselling.",
        cost: "The rules live in SQL migrations, which are slower to change than code.",
      },
      {
        problem:
          "Trip pages have to load fast and be indexable, but the team edits them at any time.",
        options: ["Render every page from the database", "Rebuild the site on each edit"],
        chose: "Prerender from a bundled catalogue and merge published edits over it at runtime",
        because:
          "Pages stay fast and still work if the database is slow, and an edit appears without a deploy.",
        cost: "Two sources for one trip, so the merge by slug has to be exact.",
      },
    ],
  },
  {
    ...base,
    id: `${STATIC_ID_PREFIX}plasma-desktop-toolkit`,
    slug: "plasma-desktop-toolkit",
    title: "Plasma Desktop Toolkit - My Own KDE Widgets & Apps",
    category: "Desktop",
    period: "Oct 2026 — ongoing",
    role: "Solo developer",
    featured: false,
    sort_order: 5,
    live_url: null,
    github_url: null,
    github_visibility: "none",
    summary:
      "The desktop I work on every day, largely written by me: a Material You control center, a macOS-style Quick Look for Dolphin, a Linux app for a mouse whose maker only supports Windows, top-bar widgets for AI usage limits, deploys and dev servers, and a patched dock that runs on every monitor.",
    description: [
      "I run Fedora with KDE Plasma, and when a piece of it did not work the way I wanted, I wrote my own. It started as a macOS Tahoe look and turned into a set of real tools: Plasma widgets in QML, Python daemons on D-Bus, KWin scripts and a couple of hardware apps. Miss Minutes and JLab Buds grew out of the same habit and have their own pages.",
      "Quick Settings is a control center in the style of ChromeOS and Android 16, sitting on both top bars. Its colours are full Material 3 schemes generated from one seed colour, computed in OKLCH, with six variants and an option to take the seed from the current wallpaper. It has tiles for Wi-Fi, Bluetooth, volume, brightness, night light, Do Not Disturb, battery, screenshots and screen recording, phone controls through KDE Connect (ring, send a file, share the clipboard), and a tile that starts Miss Minutes listening. Two instances share one theme, so a change on one screen appears on the other.",
      "Quick Look brings macOS's spacebar preview to Dolphin. A KWin script binds Ctrl+Space, reads the selected file, and asks a small PySide6 daemon over D-Bus to show it in a frameless card that opens instantly: images and GIFs, video and audio, PDFs, Markdown, syntax-highlighted code and folder grids, with arrow keys to step through the folder and Enter to open the file properly.",
      "Kreo Mouse is a settings app for a gaming mouse whose web configurator does not support my model. I took the protocol from the Windows installer and found that the receiver ignores the normal HID write path. A write sent that way once left the buttons broken, so the app sends USB control transfers instead, detaching the kernel driver from one vendor interface only. It reads every setting back and retries what did not stick, since commands are relayed over 2.4 GHz. It has DPI stages, polling rate, remappable buttons with custom shortcuts, and a clickable drawing of the mouse.",
      "The top bars carry my own widgets. AI Usage shows Claude, Codex and Antigravity limits as rings with a pace marker and warns at 80% and 95%. Vercel shows a deploy only while it is building or has failed. Dev Servers lists what is listening on my ports, Keep Awake holds a real power-management inhibition, and the system monitor opens into an Activity Monitor-style list of the busiest apps, with Quit and then Force Quit. The macOS dock widget is patched to run on every monitor, hide when a window overlaps it, and show cleaner window previews. There is also a custom boot splash and a KWin glass effect I build from source as an RPM after each KWin upgrade.",
    ].join("\n\n"),
    highlights: [
      "Quick Settings: Material 3 control center, schemes generated from a seed in OKLCH, wallpaper colours",
      "KDE Connect phone tiles, screenshot and recording, focus mode and a Miss Minutes tile",
      "Quick Look for Dolphin: Ctrl+Space KWin script → PySide6 D-Bus daemon → instant previews",
      "Kreo Mouse: protocol from the Windows installer, USB control transfers, read-back and retry",
      "AI Usage widget: Claude, Codex and Antigravity limits as pace rings, with alerts at 80% / 95%",
      "Vercel deploys, dev servers, keep-awake and an Activity Monitor-style process popup",
      "Patched macOS dock: one per monitor, intellihide, rebuilt window previews",
      "Custom Plymouth boot splash; KWin glass effect built from source into an RPM",
    ],
    tech: [
      "QML / Qt Quick",
      "KDE Plasma 6",
      "KWin scripting",
      "Python",
      "PySide6",
      "Kirigami",
      "D-Bus",
      "libusb / usbfs",
      "udev",
      "KDE Connect",
      "OKLCH colour",
      "systemd",
      "Bash",
      "Podman",
    ],
    decisions: [
      {
        problem:
          "A control center has to look right on any wallpaper, in light and dark, without me picking colours by hand.",
        options: ["A fixed palette", "Read the Plasma colour scheme"],
        chose: "Generate full Material 3 tonal schemes from one seed colour, computed in OKLCH",
        because:
          "Tone maps to perceived lightness, so text keeps its contrast whatever the hue. The seed can come from the wallpaper, and six variants change the character without breaking legibility.",
        cost: "My own colour code (material.js) to maintain, instead of a library.",
      },
      {
        problem: "Writing settings to the mouse the normal HID way once left its buttons broken.",
        options: ["Keep using hidraw writes", "Run the Windows app in a VM"],
        chose:
          "USB control transfers through usbfs, detaching the kernel driver from one vendor interface only",
        because:
          "The receiver accepts control transfers reliably, the other interfaces keep working as a normal mouse and keyboard, and a udev rule grants access without root.",
        cost: "The mouse cannot report its own settings, so the app keeps the last applied state in a file and re-sends it.",
      },
      {
        problem:
          "Quick Look has to appear the moment Space is pressed, but a Python app takes about a second to start.",
        options: ["Start a new process per preview", "A Dolphin plugin in C++"],
        chose: "A resident PySide6 daemon on D-Bus, triggered by a KWin script",
        because:
          "The window is already loaded, so a preview only swaps its contents. KWin scripts can bind a global shortcut and know which Dolphin window is focused.",
        cost: "It reads the selection through the clipboard, which Wayland restricts, so a right-click menu entry stays as a fallback.",
      },
    ],
  },
  {
    ...base,
    id: `${STATIC_ID_PREFIX}s1-dash`,
    slug: "s1-dash",
    title: "S1 Dash - Animated Dashboards for an Electric Scooter",
    category: "Mobile",
    period: "Nov 2026 — ongoing",
    role: "Developer & designer of the layouts (fork of OpenDash)",
    featured: true,
    sort_order: 4,
    live_url: null,
    github_url: "https://github.com/Nivas001/s1-dash",
    github_visibility: "public",
    summary:
      "Seventeen full-screen animated dashboards for the Ola S1 electric scooter: a tiger that holds your speed in its jaws, a koi that becomes a dragon, Indian truck art, a pinball table. Built in Flutter on top of the open-source OpenDash, and ridden on my own S1 Pro.",
    description: [
      "Ola S1 scooters have a touchscreen that runs Android. S1 Dash is an app that takes the place of the stock dashboard on that screen. It is a fork of OpenDash by Abhijith Vijayan, and OpenDash does the hard part: talking to the scooter, the lock and safety screens, charging, settings and diagnostics. My work is the layer on top.",
      "That layer is a set of complete riding screens. Each is drawn in code on a 1280×768 canvas, with its own look for every drive mode, a day and a night palette, a start-up animation, its own turn signals and a green plate that shows when cruise is holding the speed. Each one also plays short sounds and a quiet loop whose pace and pitch follow the speed.",
      "I prototyped ten directions first in the browser, in a small studio page at the exact screen size with simulated riding data, then ported the strongest ideas to Flutter.",
      "The newest part lets the rider's phone unlock, lock, open the boot and pick a layout through the dash. The scooter checks its own PIN, nothing is sent unless it is known to be standing still, and “done” is only shown once the vehicle reports it. Mahout is the phone app on the other end.",
      "Status: running on my own S1 Pro Gen 1, with a test build on GitHub. It is an independent community project, not made or endorsed by Ola Electric.",
    ].join("\n\n"),
    highlights: [
      "17 full animated layouts, each with its own look per drive mode, by day and by night",
      "Drawn entirely with Flutter's canvas, and tested in every mode, day and night, through start-up and mode changes",
      "Layout sounds: short cues, plus a riding loop whose pace and pitch follow the speed",
      "A turn-signal animation per layout, an unlock animation and a cruise plate",
      "Draws half the frames when the scooter is parked, to save the battery",
      "Phone remote: sealed one-time requests, PIN checked by the scooter, refused unless it is standing still",
      "Android Auto one tap away on every full layout",
    ],
    tech: [
      "Flutter",
      "Dart",
      "Riverpod",
      "CustomPainter / Canvas",
      "Kotlin",
      "Android",
      "OpenDash",
    ],
    decisions: [
      {
        problem:
          "I wanted my own dashboard, but talking safely to a scooter is a project by itself.",
        options: ["Write the vehicle layer from scratch", "Only re-colour an existing theme"],
        chose: "Fork OpenDash and replace only the riding screen",
        because:
          "Its safety screens, lock and charging are already tested on real scooters and always draw on top, so a layout can be as wild as it likes without hiding a warning.",
        cost: "I have to keep merging upstream, and the credit for the vehicle layer is not mine.",
      },
      {
        problem: "Building and installing on the scooter for every visual change is slow.",
        options: ["Test each idea on the scooter", "Draw static mock-ups"],
        chose: "A browser studio at the real screen size, with simulated riding data",
        because:
          "Ten directions could be compared side by side, moving, before any Flutter was written.",
        cost: "The winners had to be written twice.",
      },
      {
        problem: "A phone that can unlock a scooter is a risk if it gets anything wrong.",
        options: ["Trust the phone's own check", "Leave remote unlock out"],
        chose: "The scooter checks the PIN and its own speed, and each request works once",
        because:
          "A copied request is useless, guesses are limited, and nothing moves unless the vehicle itself says it is stopped.",
        cost: "When the scooter's electronics are asleep it cannot prove it is still, so it refuses until the power button is pressed.",
      },
    ],
  },
  {
    ...base,
    id: `${STATIC_ID_PREFIX}mahout`,
    slug: "mahout",
    title: "Mahout - Phone App for My Scooter",
    category: "Mobile",
    period: "Dec 2026 — ongoing",
    role: "Solo developer & designer",
    featured: true,
    sort_order: 5,
    live_url: null,
    github_url: null,
    github_visibility: "private",
    summary:
      "The companion app I wanted for my electric scooter: live battery and range over home Wi-Fi, every ride on a map, battery health down to the cell, one-tap unlock and boot, and a home screen that takes on the same theme as the dashboard.",
    description: [
      "Mahout is the phone side of S1 Dash. A mahout is the person who rides and looks after an elephant, and this one looks after a scooter. It is written in Flutter and has five pages: Home, Map, Rides, Battery and Dash.",
      "Home shows the scooter turning over a moving scene, with the range left in each riding mode. Map answers “can I get there?” for any place, using OpenStreetMap. Rides is a journal by month and year, and it also lists trips the official record missed. Battery shows the charge as liquid at its real level, range by mode, health and the voltage of all fourteen cells.",
      "Live readings come straight from the scooter over home Wi-Fi, while rides and battery history come read-only from my own Ola account. When the scooter is asleep the app shows the last reading and says how old it is, rather than going blank.",
      "Unlock, lock and boot go through S1 Dash. The PIN is typed once, sealed before it leaves the phone, and kept in Android's encrypted storage only after the scooter has accepted it.",
      "Every dashboard layout has a matching scene here in light and dark, so picking a theme changes the phone and the scooter together. Status: a personal app at version 0.6. The screens on this page use sample data.",
    ].join("\n\n"),
    highlights: [
      "Live battery, range and lock state over home Wi-Fi, with the last reading kept when the scooter sleeps",
      "One-tap unlock, lock and boot, with the PIN sealed and stored in Android's encrypted storage",
      "“Can I get there?” search on OpenStreetMap, with the scooter's last known spot",
      "Ride journal by month and year, including trips the official list never recorded",
      "Battery health, charge curve and all 14 cell voltages",
      "18 themes that match the dashboard's layouts, in light and dark",
      "Every page tested at small, normal and large text sizes in both themes; an overflow fails the test",
    ],
    tech: [
      "Flutter",
      "Dart",
      "gRPC",
      "flutter_map / OpenStreetMap",
      "Android Keystore storage",
      "Widget tests",
    ],
    decisions: [
      {
        problem:
          "The scooter is asleep most of the day, so a live-only app would usually be empty.",
        options: ["Show a loading state", "Poll until it wakes"],
        chose: "Keep the last reading and always say when it was taken",
        because: "Yesterday's 64% with a time on it is useful. A spinner is not.",
        cost: "Every number needs a timestamp beside it, and the interface has to find room for that.",
      },
      {
        problem: "One-tap unlock means the phone has to remember a PIN.",
        options: ["Ask for the PIN every time", "Save it as soon as it is typed"],
        chose: "Store it encrypted, and only after the scooter has accepted it once",
        because: "A mistyped PIN is never kept, and the daily case becomes a single tap.",
        cost: "Anyone holding the unlocked phone near the scooter can unlock it, so the option can be turned off.",
      },
    ],
  },
  {
    ...base,
    id: `${STATIC_ID_PREFIX}nutristride`,
    slug: "nutristride",
    title: "NutriStride - AI Diet & Strava-Style Fitness App",
    category: "Mobile",
    period: "Dec 2026 — ongoing",
    role: "Solo developer",
    featured: true,
    sort_order: 5,
    live_url: null,
    github_url: null,
    github_visibility: "none",
    summary:
      "An Android-first Flutter app that joins GPS workout tracking, Health Connect steps and food logging built for Indian home cooking. It works offline, never saves an AI estimate without your review, and warns when a diet cuts too deep.",
    description: [
      "NutriStride is built local-first in Flutter with Riverpod, go_router and Drift SQLite (with FTS5 full-text search) so every screen works offline, with an outbox ready to sync to Firebase once a project is connected.",
      "GPS tracking runs as an Android foreground service with MapLibre and OpenFreeMap vector tiles, GPS noise filtering (accuracy, speed spikes, stationary drift), per-kilometre splits and encoded polylines. A Health Connect deduplicator reads Samsung Health steps while excluding NutriStride's own workout windows so active calories are never double-counted.",
      "Nutrition logging combines a bundled 56-item offline IFCT-2017 Indian staples database (with household units like katori, ladle and piece), barcode scanning, and Gemini Vision photo/label analysis through firebase_ai with a strict JSON schema and zero API keys in the APK. Every AI scan opens a Mandatory Editable Review Sheet with a cooking oil/ghee stepper and 1-tap meal presets.",
      "Hair-safe guardrails monitor daily and 3-day rolling protein, fat and deficit floors (>700 kcal deficit alerts), while the Dynamic Exercise Gap Engine translates any calorie surplus into body-weight-calibrated walk, cycle or jog durations — plus a 15-minute TTS-guided bodyweight circuit timer and daily micronutrient, hydration and sleep check-ins.",
      "Status: three of five phases are built and running on my own phone. A voice and camera coach and weekly calorie calibration are next. The screens on this page use sample data.",
    ].join("\n\n"),
    highlights: [
      "Local-first Drift SQLite with full-text food search and a Firestore outbox",
      "Foreground-service GPS tracker with MapLibre + OpenFreeMap vector tiles and per-km splits",
      "Health Connect deduplicator that syncs Samsung Health steps without double-counting GPS workouts",
      "Gemini Vision meal photo & label OCR (firebase_ai, zero API keys in APK) + Mandatory Editable Review Sheet",
      "Offline IFCT-2017 Indian staples database with katori/ladle/piece units, barcode scanner and 1-tap presets",
      "Hair-safe fat-loss guardrails, Dynamic MET Exercise Gap Engine and 15-minute TTS bodyweight circuit timer",
      "Unit tests for the energy maths, GPS filter and step deduplication",
    ],
    tech: [
      "Flutter",
      "Dart",
      "Riverpod",
      "Drift SQLite",
      "Firebase",
      "Gemini API",
      "MapLibre",
      "Health Connect",
      "Text-to-Speech",
      "Material 3",
    ],
    decisions: [
      {
        problem:
          "AI calorie estimators frequently miss cooking oil/ghee in Indian home-cooked meals and hallucinate portions.",
        options: ["Auto-save AI estimates directly to the daily log"],
        chose:
          "Force every AI photo scan through a Mandatory Editable Review Sheet with an Oil/Ghee tsp stepper and Indian household units",
        because:
          "Keeping the user in the loop with fast controls turns a rough AI guess into an accurate log in under ten seconds.",
        cost: "One extra confirmation step on every logged meal.",
      },
      {
        problem: "Shipping a Gemini API key inside a mobile APK exposes the key to extraction.",
        options: ["Bundle an API key in .env", "Host a paid proxy server"],
        chose:
          "Use Firebase AI Logic (firebase_ai) protected by Firebase App Check (Play Integrity) on the $0 Spark tier",
        because:
          "Zero API keys live in the APK, meal photos stay compressed locally on-device (WebP), and cloud hosting costs remain $0.",
        cost: "Requires Play Integrity attestation on physical devices.",
      },
    ],
  },
  {
    ...base,
    id: `${STATIC_ID_PREFIX}trio`,
    slug: "trio",
    title: "Trio - Multi-AI Desktop Workspace",
    category: "Desktop",
    period: "Nov 2026 – Dec 2026",
    role: "Solo developer",
    featured: true,
    sort_order: 5,
    live_url: null,
    github_url: null,
    github_visibility: "none",
    summary:
      "One Electron desktop window for Claude, Codex (ChatGPT) and Gemini — using the subscriptions you already pay for through their official CLIs with zero API keys. Supports per-message model/effort switching, side-by-side 3-AI answers, message queuing, slash prompts and file/screenshot attachments.",
    description: [
      "Switching between Claude Code, Codex CLI and Gemini in separate terminals breaks flow and splits context. Trio drives all three official CLIs (claude, codex, agy) in the background from a single clean desktop interface built with Electron, React, TypeScript and Tailwind CSS.",
      "Press Ctrl+1/2/3 to target a specific AI and effort level per message, or Ctrl+4 to ask all three at once and compare their answers side by side. Switching models mid-conversation hands the new AI the full context so far, and 'Ask another' on any reply fetches a second opinion right next to it.",
      "Built for real coding workflows: queue follow-up prompts while an AI is still working (reorder, edit or send now), attach project files with @ or drag-and-drop screenshots, and run custom or project-level .claude/commands/*.md slash prompts.",
    ].join("\n\n"),
    highlights: [
      "Unified desktop app driving Claude Code, Codex CLI and Gemini (Antigravity CLI) with zero API keys",
      "Side-by-side 3-AI mode (Ctrl+4) and 'Ask another' second-opinion comparison on any reply",
      "Mid-chat model handoff, per-message effort levels (Auto to Max) and editable follow-up message queue",
      "Custom slash prompts + automatic discovery of .claude/commands/*.md project prompts",
      "@-mention project file picker, drag-and-drop attachments and pasted screenshot support",
    ],
    tech: [
      "Electron",
      "React",
      "TypeScript",
      "Tailwind CSS",
      "Radix UI",
      "Motion",
      "Node.js",
      "Claude Code",
      "Codex CLI",
      "Gemini CLI",
    ],
    decisions: [
      {
        problem:
          "Using multiple frontier models via API keys adds per-token billing on top of existing Pro/Plus subscriptions.",
        options: ["Integrate OpenRouter / direct HTTP APIs"],
        chose: "Orchestrate each provider's official signed-in CLI from Electron's main process",
        because:
          "Developers already pay for Claude Pro, ChatGPT Plus and Google AI Pro — driving their official CLIs gives full tool-use power with zero extra API spend.",
        cost: "Requires the official CLIs to be installed and signed in locally.",
      },
    ],
  },
  {
    ...base,
    id: `${STATIC_ID_PREFIX}devpilot`,
    slug: "devpilot",
    title: "DevPilot - Local AI Coding Telemetry & Task Board",
    category: "Desktop",
    period: "Oct 2026",
    role: "Solo developer",
    featured: false,
    sort_order: 6,
    live_url: null,
    github_url: null,
    github_visibility: "none",
    summary:
      "A local-first, zero-dependency Python dashboard for tracking Claude Code and OpenAI Codex token activity across 7/14/30/90-day windows, per-project breakdowns and a SQLite Kanban task board — running strictly on 127.0.0.1 with no cloud services or API keys.",
    description: [
      "DevPilot reads local session logs from Claude Code and OpenAI Codex (without modifying them) and renders a clean dark developer cockpit on localhost. It charts daily token activity, active sessions and top projects by working directory.",
      "Alongside telemetry, it includes a persistent SQLite task board (To do / In progress / Done) with agent assignment, plus a read-only snapshot of last-observed rate limits when present in local logs.",
      "Built with Python's standard library only — no pip install, no cloud backend, no account tokens, bound strictly to 127.0.0.1.",
    ].join("\n\n"),
    highlights: [
      "Observed local token activity charts across Claude Code and OpenAI Codex (7 / 14 / 30 / 90 days)",
      "Project-by-project token breakdown inferred from local working directories",
      "Built-in SQLite Kanban task board with To do / In progress / Done and agent assignment",
      "Zero external dependencies: pure Python standard library, strictly 127.0.0.1 local-first",
    ],
    tech: ["Python", "SQLite", "HTML", "CSS", "JavaScript", "Linux"],
    decisions: [
      {
        problem:
          "Developer telemetry tools often require cloud accounts, heavy Node builds or external packages.",
        options: ["Build a Next.js + Postgres app"],
        chose: "Pure Python standard library HTTP server + SQLite bound to 127.0.0.1",
        because:
          "It starts in under a second with zero pip installs, keeps local logs completely private on the machine and never breaks on dependency upgrades.",
        cost: "All charts and UI components are hand-rolled in vanilla HTML/CSS/JS.",
      },
    ],
  },
];

/**
 * Corrections laid over database rows at read time, for facts that changed
 * after the row was written: a new address, a later period, new capabilities.
 * `live_url: null` takes a dead link off the site. Saving the same fact from
 * /admin makes the entry here redundant, so delete it then.
 */
export type ProjectUpdate = {
  live_url?: string | null;
  category?: string;
  period?: string;
  summary?: string;
  extraTech?: string[];
  extraHighlights?: string[];
};

export const PROJECT_UPDATES: Record<string, ProjectUpdate> = {
  "estate-ulagam": {
    live_url: "https://estateulagam.com",
    period: "Aug 2026 — ongoing",
    extraTech: ["Supabase", "Cloudflare Workers", "Stripe", "React Native (Expo)", "PostHog"],
    extraHighlights: [
      "Stripe payments for prepaid listing plans, a refund when a listing is rejected, and PDF invoices with receipts",
      "Companion Android and iOS app (Expo) that shares the website's Supabase backend and domain code",
      "Visitor analytics that start only after consent, shown inside the admin reports",
      "Moved to Cloudflare Workers at estateulagam.com, with a Content-Security-Policy nonce on every page",
    ],
  },
  "aarrkkaa-international": {
    period: "Jun 2026 — ongoing",
    extraTech: ["Cloudflare Workers", "Supabase", "Prisma"],
    extraHighlights: [
      "Find My Seal: answer a few questions about the equipment and get the seal type that fits",
      "Part search and a quote list, so several products go out as one enquiry",
      "Animated explainers that show how a pump, a mechanical seal and a valve work",
      "Moved to Cloudflare Workers; public pages are served from the edge cache and renewed in the background",
    ],
  },
  anibakes: {
    // The Vercel deployment is disabled (HTTP 402). Remove these two lines when it is back.
    live_url: null,
    category: "Web",
  },
  velocity: {
    period: "Jun 2026 — ongoing",
    summary:
      "A streaming web app with companion Flutter apps for Android and Windows, built around a personal TorBox cloud library: search, a poster-style activity page, and a full-featured player with subtitles and audio tracks.",
    extraTech: ["Clerk", "hls.js", "Datadog RUM", "Netlify"],
    extraHighlights: [
      "Version 5.1: rebuilt Android app, redesigned web player, subtitles, audio-track switching and one-tap hand-off to VLC",
      "Clerk sign-in, Datadog monitoring and in-app updates from GitHub releases",
    ],
  },
};

/**
 * “How it works” — the request path through each system, step by step.
 * Rendered as a numbered flow on the project page. Miss Minutes has its own,
 * richer version (components/projects/miss-minutes).
 */
export type FlowStep = { title: string; detail: string; tech: string };

export const PROJECT_FLOWS: Record<string, FlowStep[]> = {
  "suganniya-construction": [
    {
      title: "Content",
      detail:
        "Company details, projects, reviews and gallery live in js/data.js, or in Supabase once it is connected.",
      tech: "js/data.js · Supabase",
    },
    {
      title: "Build",
      detail:
        "npm run build bundles the 3D story and the Supabase client, then writes the sitemap, robots.txt and canonical URLs.",
      tech: "esbuild · scripts/build.js",
    },
    {
      title: "Serve",
      detail:
        "Vercel serves fourteen static pages straight from public/. Nothing renders on the server.",
      tech: "Vercel static",
    },
    {
      title: "Enquire",
      detail:
        "Forms post to a serverless function that calls a write-only, throttled Postgres RPC. The public can never read requests back.",
      tech: "api/enquiry.js · RLS",
    },
    {
      title: "Manage",
      detail:
        "The owner signs in at /admin.html to handle requests and edit content, colours and photos. RLS checks sc_admins on every write.",
      tech: "Supabase Auth · Storage",
    },
  ],
  jobtrail: [
    {
      title: "Capture",
      detail:
        "Paste a job link or the posting text. The helper fetches the page and AI extracts the role details into a new card.",
      tech: "Server Actions · helper",
    },
    {
      title: "Store",
      detail:
        "Applications, timelines and notifications go into Appwrite tables, and resumes into a private bucket. Every row is owner-only.",
      tech: "Appwrite TablesDB · Storage",
    },
    {
      title: "Ask the AI",
      detail:
        "The browser calls the helper on 127.0.0.1:4777, which runs agy --json-schema in an empty workspace and returns validated JSON.",
      tech: "Node helper · Antigravity CLI",
    },
    {
      title: "Match & write",
      detail:
        "It picks the best resume with a fit score and missing keywords, then drafts the cover letter, interview prep and follow-up emails.",
      tech: "unpdf · JSON schema",
    },
    {
      title: "Apply",
      detail:
        "Playwright opens the Greenhouse, Lever or Ashby form, attaches the resume and fills it, then stops. You press Submit and the card moves to Applied.",
      tech: "playwright-core · Chromium",
    },
  ],
  "jlab-buds-linux": [
    {
      title: "Decompile",
      detail:
        "JADX on the JLab Android app identified a JieLi chip speaking RCSP over classic Bluetooth SPP.",
      tech: "JADX · APK",
    },
    {
      title: "Emulate",
      detail:
        "The native auth library ran in Unicorn, which revealed Bluetooth E1 / SAFER+ with a fixed key.",
      tech: "Unicorn · ARM64",
    },
    {
      title: "Reimplement",
      detail:
        "Pure-Python SAFER+ handshake and RCSP framing, tested against the emulator and live device bytes.",
      tech: "auth.py · rcsp.py",
    },
    {
      title: "Connect",
      detail:
        "A BlueZ Profile1 client for the SPP UUID hands over the RFCOMM socket without interrupting audio.",
      tech: "BlueZ · D-Bus",
    },
    {
      title: "Control",
      detail:
        "A D-Bus service owns the link. The KDE app, the CLI and the global shortcuts all talk to it.",
      tech: "systemd · PySide6 · Kirigami",
    },
  ],
  "through-vacations": [
    {
      title: "Explore",
      detail:
        "Trip pages are prerendered from the bundled catalogue, with published edits merged over them by slug.",
      tech: "Next.js 16 · OpenNext",
    },
    {
      title: "Ask or hold",
      detail:
        "A quote request or a seat hold is validated and stored. Capacity is enforced by the database.",
      tech: "Zod · Cloudflare D1",
    },
    {
      title: "Quote",
      detail:
        "The travel desk builds a quotation and sends a branded PDF with a private page where the customer accepts.",
      tech: "React PDF · Resend",
    },
    {
      title: "Confirm",
      detail:
        "An accepted quotation becomes a booking, then a voucher. The traveller follows it in My Trip.",
      tech: "Better Auth · Drizzle",
    },
  ],
  "s1-dash": [
    {
      title: "Read",
      detail: "OpenDash's vehicle layer reports speed, mode, battery, range and signals.",
      tech: "OpenDash · Kotlin",
    },
    {
      title: "Frame",
      detail: "The readings become one immutable frame, so every layout draws from the same facts.",
      tech: "Riverpod · Dart",
    },
    {
      title: "Draw",
      detail:
        "The chosen layout paints the frame, its mode change and its start-up on a 1280×768 canvas.",
      tech: "CustomPainter",
    },
    {
      title: "Protect",
      detail:
        "Tell-tales, alerts and safety screens are drawn on top, whatever the layout is doing.",
      tech: "OpenDash",
    },
  ],
  mahout: [
    {
      title: "Find",
      detail:
        "Looks for the scooter on home Wi-Fi or the phone's hotspot, and checks that it answers like one.",
      tech: "Dart sockets",
    },
    {
      title: "Read",
      detail:
        "Live readings come from the scooter. Rides and battery history come read-only from the owner's account.",
      tech: "gRPC · HTTPS",
    },
    {
      title: "Ask",
      detail:
        "Unlock, lock and boot are sealed and sent to S1 Dash, which checks the PIN and that it is standing still.",
      tech: "Pointy Castle",
    },
    {
      title: "Show",
      detail:
        "The answer, or the last known state with its time, appears in the theme the dashboard is wearing.",
      tech: "Flutter",
    },
  ],
  nutristride: [
    {
      title: "Track",
      detail:
        "Foreground GPS service plots live MapLibre routes while Health Connect deduplicates Samsung Health steps.",
      tech: "Flutter · MapLibre · Health Connect",
    },
    {
      title: "Scan",
      detail:
        "Snap a meal photo or barcode; Gemini Vision (firebase_ai) extracts items with zero API keys in the APK.",
      tech: "Gemini Vision · App Check",
    },
    {
      title: "Review",
      detail:
        "Mandatory Editable Review Sheet adjusts oil/ghee tsp, Indian household units and saves 1-tap presets.",
      tech: "Drift SQLite · IFCT-2017",
    },
    {
      title: "Guard & Coach",
      detail:
        "Hair-safe guardrails, Dynamic MET Exercise Engine and TTS bodyweight timer keep fat loss sustainable.",
      tech: "Riverpod · flutter_tts",
    },
  ],
  trio: [
    {
      title: "Compose",
      detail:
        "Write a prompt, attach files with @ or paste screenshots, and choose Claude, Codex, Gemini or all three.",
      tech: "React · Electron",
    },
    {
      title: "Dispatch",
      detail:
        "Electron main process drives each provider's official signed-in CLI with effort flags — zero API keys.",
      tech: "Node.js · Official CLIs",
    },
    {
      title: "Compare",
      detail:
        "View side-by-side answers, hand off context mid-chat or queue follow-up prompts while models work.",
      tech: "IPC · Streaming",
    },
  ],
  devpilot: [
    {
      title: "Scan",
      detail:
        "Read-only scanner parses local Claude Code and Codex session logs without touching provider files.",
      tech: "Python stdlib",
    },
    {
      title: "Aggregate",
      detail: "Computes 7/14/30/90-day token curves, session counts and per-project breakdowns.",
      tech: "JSONL · Analytics",
    },
    {
      title: "Plan",
      detail:
        "Localhost dark dashboard combines usage charts with a persistent SQLite Kanban task board.",
      tech: "127.0.0.1 · SQLite",
    },
  ],
};
