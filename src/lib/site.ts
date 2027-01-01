export const site = {
  name: "Srinivas",
  /** Canonical origin. No trailing slash — everything else appends a path. */
  url: "https://nivas.tech",
  fullName: "Srinivas M",
  /** Three stacked lines for the homepage display type. Keep them short. */
  displayLines: ["Srinivas M", "Full-Stack", "Engineer"],
  role: "Full-stack engineer · Flutter · Applied NLP",
  shortRole: "Full-stack · Mobile · NLP",
  location: "Pondicherry, India",
  locationShort: "Pondicherry, IN",
  timezone: "Asia/Kolkata",
  email: "nivassri183@gmail.com",
  phone: "+91 7448724920",
  github: "https://github.com/Nivas001",
  linkedin: "https://www.linkedin.com/in/srinivas-m-734631259",
  instagram: "https://www.instagram.com/nivas_sri_001",
  videoResumeUrl:
    "https://drive.google.com/file/d/1U5qK7ywjGuswO9rOsc5f5an4AIRFWibx/view?usp=sharing",
  /* Served from public/. The previous value was a Lovable-only asset path
     (/__l5e/assets-v1/...) which 404s anywhere else — every "Download résumé"
     button on the site was dead outside the Lovable preview. */
  resumeUrl: "/Srinivas-M-Resume.pdf",

  /** One line. Used in the hero, under the name. */
  tagline: "I build production software end to end — and I ship it.",

  /** Two or three sentences. Used on the homepage and /about. */
  summary:
    "I ship production software. Five products are live right now — a cross-border property platform reviewing listings across 18 markets, a weekly magazine publishing in Canada, a travel agency's website and operations desk, an industrial supply storefront, and a streaming client — all built and deployed solo. Off the web, I design animated dashboards for my own electric scooter and the phone app that goes with them. Alongside that I wrote a research-grade Tamil summarisation model that preserves named entities, and put it on Hugging Face where anyone can run it.",

  /** The longer version, for /about. */
  bio: [
    "I'm a full-stack engineer based in Pondicherry. I like the whole arc of a product: the schema, the server, the interface, the deploy, and the unglamorous admin panel someone has to use every day.",
    "Most of what I've built, I've built alone — which means I've had to be decisive about architecture and honest about trade-offs. Ani Bakes runs React 19 on TanStack Start with Appwrite and Razorpay. AARRKKAA runs Prisma and Postgres behind the same stack. Velocity is a Node service with a Flutter client on top.",
    "On my own machine I build the tools I want to use: a voice assistant with a local three-tier brain, a Linux app for headphones whose protocol I reverse-engineered from the Android app, and my own KDE Plasma widgets, from a Material You control center to a Quick Look for Dolphin.",
    "The other half of my work is applied NLP. My postgraduate research tackled abstractive summarisation in Tamil, a low-resource language where off-the-shelf models lose the names that make a news story mean anything. I fine-tuned mT5 with PEFT and wired NER in to hold those entities in place.",
  ],
} as const;

/**
 * The canonical <link> for a page.
 *
 * Without one, every alternate host the app answers on — the Vercel preview
 * domain, the Lovable preview, www vs apex, a URL carrying a `?utm_*` tail —
 * is a separate page as far as a crawler is concerned, and the ranking for the
 * real one is split across all of them.
 *
 * Pass the path only, with a leading slash. Query strings never belong here.
 */
export function canonical(path: string): { rel: "canonical"; href: string } {
  return { rel: "canonical", href: path === "/" ? `${site.url}/` : `${site.url}${path}` };
}

/** `aarrkkaa.com` and `velocitybox.app` are stored without a protocol, which
 *  makes them resolve as relative paths. Normalise before rendering any link. */
export function toAbsoluteUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (!trimmed) return null;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (trimmed.startsWith("/")) return trimmed;
  return `https://${trimmed}`;
}

/**
 * "Ani Bakes - E-comerce Platform" -> "Ani Bakes".
 * Stored titles append a descriptor; the hero only wants the product name.
 */
export function shortTitle(title: string): string {
  return (title.split(/\s+[-–—:|]\s+/)[0] ?? title).trim();
}

/** Strip protocol and trailing slash for display: "https://x.com/" -> "x.com" */
export function prettyUrl(url: string | null | undefined): string {
  if (!url) return "";
  return url
    .trim()
    .replace(/^https?:\/\//i, "")
    .replace(/^www\./i, "")
    .replace(/\/$/, "");
}

/* -------------------------------------------------------------------------- */
/* Homepage content                                                            */
/* -------------------------------------------------------------------------- */

/**
 * /about's hero is a page being edited: the bio types itself out, line by
 * line, with notes pinned in the margin. Three drafts of the same person, so
 * a visitor in a hurry and a visitor who wants the whole thing both get served.
 *
 * `lines` are typed in order. A line with a `note` gets a handwritten aside
 * pinned beside it once it lands.
 */
export const aboutDrafts = [
  {
    id: "short",
    label: "30 seconds",
    stamp: "draft 1",
    lines: [
      { text: "Full-stack engineer. Pondicherry, India.", note: null },
      { text: "Five products live in production.", note: "all shipped solo" },
      { text: "One published NLP model on Hugging Face.", note: null },
      { text: "MCA, Pondicherry University — 8.79 / 10.", note: null },
      { text: "Available for work. Replies within a day.", note: "yes, really" },
    ],
  },
  {
    id: "long",
    label: "The long version",
    stamp: "draft 3",
    lines: [
      { text: "I like the whole arc of a product —", note: null },
      { text: "the schema, the server, the interface,", note: null },
      { text: "the deploy, and the unglamorous admin", note: "especially this one" },
      { text: "panel someone has to use every day.", note: null },
      { text: "Most of it I have built alone, which", note: null },
      { text: "means being decisive about architecture", note: null },
      { text: "and honest about the trade-offs.", note: "both are learnable" },
    ],
  },
  {
    id: "facts",
    label: "Just the facts",
    stamp: "final",
    lines: [
      { text: "Web:     Next.js 16 · React 19 · TanStack Start", note: null },
      { text: "Mobile:  Flutter · React Native (Expo) · Firebase", note: null },
      { text: "Data:    PostgreSQL · Supabase · Stripe · Drizzle", note: null },
      { text: "ML:      Python · mT5 + PEFT · spaCy", note: "the research half" },
      { text: "Ship:    Vercel · Cloudflare · GitHub CI", note: null },
    ],
  },
] as const;

/** Pinned to the /about hero like notes stuck to a monitor. */
export const aboutNotes = [
  { text: "built the admin panel too", tone: "hog-green", rotate: -4 },
  { text: "reads the Postgres docs for fun", tone: "hog-blue", rotate: 3 },
  { text: "will argue about naming", tone: "hog-red", rotate: -2 },
] as const;

/** Rotates under the name. Short enough to read in one glance. */
export const roleRotation = [
  "ships whole products",
  "writes the schema too",
  "builds the admin panel",
  "publishes the research",
  "deploys it himself",
];

/**
 * Act I statement panels. One per full-height pinned screen.
 *
 * `evidence` is the part that stops each claim being a slogan: three checkable
 * facts sitting directly under it. `scene` selects the illustration that plays
 * behind the panel (see Statements.tsx).
 */
export const statements = [
  {
    index: "01",
    kicker: "What I do",
    line: ["I build things", "that ship."],
    body: "Not prototypes. Five products are in production with real users, real payments and real uptime. I own them end to end — schema to deploy.",
    note: "all five are live right now",
    accent: "hog-red",
    scene: "deploy",
    evidence: [
      { value: "5", label: "live in production" },
      { value: "0", label: "handoffs required" },
      { value: "100%", label: "built solo" },
    ],
  },
  {
    index: "02",
    kicker: "How I think",
    line: ["Research-grade", "when it earns it."],
    body: "My postgraduate work solved abstractive summarisation for Tamil, a low-resource language. mT5 fine-tuned with PEFT, NER wired in to keep names intact. It's public on Hugging Face.",
    note: "names survive the summary",
    accent: "hog-blue",
    scene: "model",
    evidence: [
      { value: "mT5", label: "fine-tuned with PEFT" },
      { value: "NER", label: "entities preserved" },
      { value: "8.79", label: "MCA GPA / 10" },
    ],
  },
  {
    index: "03",
    kicker: "Where I work",
    line: ["Web, mobile,", "and the messy", "bits between."],
    body: "React and TanStack on the front. Node, Postgres, Supabase and Appwrite behind it. Flutter when it needs to be native. Plus every admin panel nobody else wants to build.",
    note: "including the boring half",
    accent: "hog-green",
    scene: "devices",
    evidence: [
      { value: "Web", label: "React · TanStack · SSR" },
      { value: "Mobile", label: "Flutter · Firebase" },
      { value: "Backend", label: "Postgres · Supabase" },
    ],
  },
] as const;

/** Act II capability cards. Four, to echo PostHog's feature grid. */
export const pillars = [
  {
    id: "ship",
    label: "Ship",
    title: "Full products, not features",
    body: "Auth, payments, scheduling, storage, admin, deploy. I take a product from an empty repo to a live domain without handing off the hard parts.",
    accent: "hog-red",
    items: [
      "TanStack Start (SSR)",
      "React 19 + TypeScript",
      "Stripe & Razorpay checkout",
      "Cloudflare / Vercel",
    ],
  },
  {
    id: "model",
    label: "Model",
    title: "NLP that survives real text",
    body: "Fine-tuning, evaluation, and the unglamorous data cleaning that decides whether any of it works. Published and reproducible.",
    accent: "hog-blue",
    items: [
      "mT5 + PEFT fine-tuning",
      "Named entity recognition",
      "spaCy / NLTK / TensorFlow",
      "Hugging Face Spaces",
    ],
  },
  {
    id: "mobile",
    label: "Mobile",
    title: "Native when it has to be",
    body: "Flutter apps with real backends behind them — auth, live data sync, and a release pipeline that actually gets to a store build.",
    accent: "hog-yellow",
    items: [
      "Flutter + React Native (Expo)",
      "Firebase / Firestore",
      "Offline-first sync",
      "Play Store releases",
    ],
  },
  {
    id: "operate",
    label: "Operate",
    title: "The panel they use daily",
    body: "Every product I ship comes with a CMS its owner can actually run: drag-to-reorder media, role-gated access, signed uploads, no developer required.",
    accent: "hog-green",
    items: ["Role-gated admin", "Drag-and-drop media", "Signed storage URLs", "Row-level security"],
  },
] as const;

/** How-I-work principles. Deliberately opinionated. */
export const principles = [
  {
    title: "Ship it, then make it good",
    body: "A live v1 teaches you more in a week than a spec does in a month. I get something real in front of people early, then harden it against what actually broke.",
  },
  {
    title: "Own the whole stack",
    body: "Handoffs are where products die. I'd rather understand the schema, the server, the client and the deploy than be excellent at exactly one of them.",
  },
  {
    title: "Boring tech, interesting problems",
    body: "Postgres, TypeScript and server-rendered React solve almost everything. I save the novelty budget for the part of the problem that's genuinely new.",
  },
  {
    title: "Build the admin panel too",
    body: "Software that needs a developer to update it isn't finished. If the person who owns the product can't change it themselves, I haven't done my job.",
  },
] as const;

/** Milestones, newest first. `slug` links to a project; null links to /about. */
export const changelog = [
  {
    date: "Dec 2026",
    tag: "Building",
    accent: "hog-green",
    title: "Mahout, a phone app for my scooter",
    body: "Live battery and range over home Wi-Fi, a ride journal, all 14 cell voltages, and one-tap unlock through the dashboard. It wears the same theme as the scooter. Flutter.",
    slug: "mahout",
  },
  {
    date: "Dec 2026",
    tag: "Shipped",
    accent: "hog-blue",
    title: "S1 Dash reaches seventeen animated layouts",
    body: "A tiger that holds your speed in its jaws, a koi that becomes a dragon, Indian truck art, a pinball table: full riding screens for the Ola S1, drawn in Flutter on top of the open-source OpenDash.",
    slug: "s1-dash",
  },
  {
    date: "Dec 2026",
    tag: "Shipped",
    accent: "hog-red",
    title: "Through Vacations goes live",
    body: "From a preview to the agency's real site at throughvacations.com: live seat counts, traveller accounts, and a desk that turns a quotation into a booking and a voucher. Next.js 16 on Cloudflare Workers.",
    slug: "through-vacations",
  },
  {
    date: "Dec 2026",
    tag: "Updated",
    accent: "hog-yellow",
    title: "AARRKKAA gets an animated redesign",
    body: "Part search, a quote list that sends several products as one enquiry, a seal selector, animated explainers, and pages served from Cloudflare's edge cache.",
    slug: "aarrkkaa-international",
  },
  {
    date: "Dec 2026",
    tag: "Updated",
    accent: "hog-purple",
    title: "Estate Ulagam moves to estateulagam.com",
    body: "Now on Cloudflare Workers, with Stripe payments for listing plans, refunds when a listing is rejected, PDF invoices and receipts, consent-first analytics and an Expo app for Android and iOS.",
    slug: "estate-ulagam",
  },
  {
    date: "Dec 2026",
    tag: "Building",
    accent: "hog-green",
    title: "NutriStride, a diet and fitness app for Indian kitchens",
    body: "GPS workouts, Health Connect steps, an offline database of Indian staples in katoris and ladles, and a warning when a diet cuts too deep. Flutter, offline first.",
    slug: "nutristride",
  },
  {
    date: "Nov 2026",
    tag: "Shipped",
    accent: "hog-red",
    title: "Trio, one window for Claude, Codex and Gemini",
    body: "An Electron app that drives each company's own command-line tool, so there are no API keys. Ask one or all three, compare the answers, and review the changes before keeping them.",
    slug: "trio",
  },
  {
    date: "Oct 2026",
    tag: "Building",
    accent: "hog-blue",
    title: "Through Vacations gets a website",
    body: "A Pondicherry travel agency moves off Instagram: 17 trips, a draggable postcard hero, a departure-board destinations page, a trip shaper and a travel desk for quote requests. Next.js 16.",
    slug: "through-vacations",
  },
  {
    date: "Oct 2026",
    tag: "Updated",
    accent: "hog-green",
    title: "The Tamil summariser Space gets a new interface",
    body: "Samples, entity highlighting in the article, a check mark on every entity the summary kept, a baseline comparison and JSON export of each run.",
    slug: "tamil-ner-summarizer",
  },
  {
    date: "Oct 2026",
    tag: "Building",
    accent: "hog-purple",
    title: "My own KDE Plasma widgets and apps",
    body: "A Material You control center, Quick Look for Dolphin, a Linux app for a Windows-only mouse, and top-bar widgets for AI limits, deploys and dev servers.",
    slug: "plasma-desktop-toolkit",
  },
  {
    date: "Oct 2026",
    tag: "Building",
    accent: "hog-yellow",
    title: "Miss Minutes, a desktop voice assistant",
    body: "Local wake word, speech and voice, a three-tier brain from regex rules to a local GPU model to the cloud, about fifty skills and 281 tests.",
    slug: "miss-minutes",
  },
  {
    date: "Oct 2026",
    tag: "Shipped",
    accent: "hog-red",
    title: "Jobtrail, an AI job application tracker",
    body: "Resume matching, cover letters, interview prep and form auto-fill that stops before Submit, through a local helper instead of a paid API key. Open source.",
    slug: "jobtrail",
  },
  {
    date: "Oct 2026",
    tag: "Shipped",
    accent: "hog-blue",
    title: "JLab headphones, controlled from Linux",
    body: "Decompiled the Android app, emulated its native auth library to recover the handshake, and built a KDE app, CLI and shortcuts for noise cancelling and EQ.",
    slug: "jlab-buds-linux",
  },
  {
    date: "Oct 2026",
    tag: "Shipped",
    accent: "hog-yellow",
    title: "Suganniya Construction goes live",
    body: "Fourteen static pages for a Trichy builder, a cost estimator, a scroll-driven Three.js story of a building going up and an About video generated from code.",
    slug: "suganniya-construction",
  },
  {
    date: "Sep 2026",
    tag: "Shipped",
    accent: "hog-blue",
    title: "Vaaram Magazine publishes its first edition",
    body: "A weekly advertising and classifieds magazine for readers across Canada — PDF editions, a full archive, sponsored banner slots and a one-email-per-edition list. Next.js and Supabase.",
    slug: "vaaram-magazine",
  },
  {
    date: "Sep 2026",
    tag: "Building",
    accent: "hog-purple",
    title: "Estate Ulagam opens across 18 markets",
    body: "Review-gated property discovery spanning South Asia, the Middle East, Europe, the Americas and Asia-Pacific. Multi-currency pricing, curated collections, mobile clients planned.",
    slug: "estate-ulagam",
  },
  {
    date: "Aug 2026",
    tag: "Shipped",
    accent: "hog-red",
    title: "AARRKKAA International goes live",
    body: "Industrial supply storefront for a Hosur-based distributor of pumps, seals and precision components. Prisma + Postgres behind TanStack Start.",
    slug: "aarrkkaa-international",
  },
  {
    date: "Jun 2026",
    tag: "Started",
    accent: "hog-purple",
    title: "Velocity enters development",
    body: "An open-source streaming client — Node and Express service, React web app, Flutter mobile client on top.",
    slug: "velocity",
  },
  {
    date: "Jul 2025",
    tag: "Building",
    accent: "hog-yellow",
    title: "Ani Bakes commerce platform",
    body: "Small-batch slot scheduling, bespoke cake customisation, multi-tier pricing and Razorpay checkout for a boutique bakery.",
    slug: "anibakes",
  },
  {
    date: "Jun 2025",
    tag: "Published",
    accent: "hog-blue",
    title: "Tamil summarisation model released",
    body: "Postgraduate research on entity-preserving abstractive summarisation, deployed as a public Hugging Face Space.",
    slug: "tamil-ner-summarizer",
  },
  {
    date: "Jun 2025",
    tag: "Graduated",
    accent: "hog-green",
    title: "MCA, Pondicherry University — 8.79/10",
    body: "Two years of computer applications, finished with a research project instead of a coursework one.",
    slug: null,
  },
] as const;

/* -------------------------------------------------------------------------- */
/* Static fallbacks — used when the Supabase tables are empty                   */
/* -------------------------------------------------------------------------- */

export const skills = [
  {
    group: "Languages",
    items: ["TypeScript", "JavaScript", "Python", "Dart", "SQL", "Java", "C", "QML"],
  },
  {
    group: "Frameworks & Libraries",
    items: [
      "React 19",
      "Next.js 16",
      "TanStack Start",
      "Flutter",
      "React Native (Expo)",
      "Electron",
      "Tailwind CSS",
      "shadcn/ui",
      "Node.js",
      "Express",
      "Three.js",
      "Riverpod",
      "TensorFlow",
      "spaCy",
      "NLTK",
    ],
  },
  {
    group: "Data, Payments & Cloud",
    items: [
      "Stripe",
      "Razorpay",
      "PostgreSQL",
      "Supabase (RLS)",
      "Cloudflare Workers",
      "Cloudflare D1 & R2",
      "Drizzle ORM",
      "Prisma",
      "Better Auth",
      "Clerk",
      "Firebase",
      "Appwrite",
      "Drift SQLite",
      "PostHog",
      "Vercel",
      "Netlify",
      "Playwright",
    ],
  },
  {
    group: "AI, Mobile & Systems",
    items: [
      "Gemini API & Live",
      "Hugging Face / mT5 + PEFT",
      "NLP & NER",
      "MapLibre & Health Connect",
      "Reverse Engineering (JADX / Unicorn)",
      "KDE Plasma / D-Bus",
      "SSR & Edge Caching",
      "REST APIs & Webhooks",
    ],
  },
];

export const education = [
  {
    degree: "Master of Computer Application (MCA)",
    school: "Pondicherry University",
    period: "2023 – 2025",
    score: "GPA 8.79 / 10",
    note: "Postgraduate research: Tamil abstractive summarisation with NER",
  },
  {
    degree: "Bachelor of Computer Application (BCA)",
    school: "Indira Gandhi College of Arts and Science",
    period: "2020 – 2023",
    score: "GPA 7.7 / 10",
    note: "Final year project: CENTAC admissions Android app — team lead",
  },
  {
    degree: "Higher Secondary (12th)",
    school: "Petit Seminaire, Pondicherry",
    period: "2019 – 2020",
    score: "74%",
    note: "",
  },
  {
    degree: "Secondary (10th)",
    school: "Petit Seminaire, Pondicherry",
    period: "2017 – 2018",
    score: "85%",
    note: "",
  },
];

export const certifications = [
  { title: "Python Bootcamp", issuer: "NPTEL & Udemy", year: "2025" },
  { title: "Ethical Hacking", issuer: "NPTEL & Udemy", year: "2025" },
  { title: "Web Development", issuer: "Udemy", year: "2025" },
  { title: "Android Development", issuer: "Udemy", year: "2023" },
  { title: "Cisco Packet Tracer Networking Workshop", issuer: "Cisco", year: "2022" },
];

/**
 * What the menu bar cycles through. A deliberate static mirror of the projects
 * marked live in the database: the chrome renders on every route, and a decorative
 * ticker is not worth a data fetch on pages that need nothing else from it.
 */
export const shippingNow = [
  "Estate Ulagam",
  "Vaaram Magazine",
  "AARRKKAA",
  "Through Vacations",
  "Velocity",
];

/** The tech ticker under the hero. */
export const tickerItems = [
  "React 19",
  "Next.js 16",
  "TanStack Start",
  "TypeScript",
  "Stripe",
  "Razorpay",
  "Flutter",
  "React Native (Expo)",
  "PostgreSQL",
  "Supabase",
  "Cloudflare Workers",
  "Drizzle ORM",
  "Prisma",
  "Better Auth",
  "Clerk",
  "Gemini API",
  "PostHog",
  "Python",
  "Electron",
  "Hugging Face",
];

/** Turn a YouTube or Google Drive share link into an embeddable URL. */
export function toEmbedUrl(url: string): string | null {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    if (parsed.hostname.includes("youtu.be")) {
      return `https://www.youtube.com/embed${parsed.pathname}`;
    }
    if (parsed.hostname.includes("youtube.com")) {
      const id = parsed.searchParams.get("v");
      if (id) return `https://www.youtube.com/embed/${id}`;
      if (parsed.pathname.startsWith("/embed/")) return url;
    }
    if (parsed.hostname.includes("drive.google.com")) {
      const match = parsed.pathname.match(/\/d\/([^/]+)/);
      if (match) return `https://drive.google.com/file/d/${match[1]}/preview`;
    }
    return url;
  } catch {
    return null;
  }
}

/**
 * ============================================================================
 * THE BOOMBOX
 * ============================================================================
 *
 * What the Spotify app on the desktop plays.
 *
 * These are Spotify's own embed players, which need no API key, no OAuth and
 * no account on this side. A visitor who is signed in to Spotify in the same
 * browser gets full tracks; everyone else gets Spotify's thirty-second
 * previews. That is a limit of the embed, not of this code, and it is the
 * reason there is no "log in with Spotify" button — collecting somebody's
 * Spotify credentials to play background music on a portfolio would be a
 * spectacularly bad trade.
 *
 * TO PUT YOUR OWN MUSIC HERE
 * --------------------------
 * Open the playlist, album or track in Spotify, hit Share → Copy link. The id
 * is the part after /playlist/ (or /album/, /track/) and before the `?`:
 *
 *   https://open.spotify.com/playlist/37i9dQZF1DXcBWIGoYBM5M?si=abc123
 *                                     ^^^^^^^^^^^^^^^^^^^^^^
 *
 * Add a row below with that id and `kind` set to playlist | album | track.
 * `profileUrl` is your public Spotify profile — the app links to it so anyone
 * can follow you properly rather than listening through an iframe.
 *
 * The three seeded rows are Spotify's own editorial playlists, so the app has
 * something to play before anyone touches this file. Replace them.
 */
export const spotify = {
  /** Public profile link. Set to null to hide the "Follow" button. */
  profileUrl: null as string | null,

  stations: [
    {
      id: "37i9dQZF1DXcBWIGoYBM5M",
      kind: "playlist" as const,
      name: "Today's Top Hits",
      blurb: "The default. Swap it for something of yours.",
    },
    {
      id: "37i9dQZF1DX0XUsuxWHRQd",
      kind: "playlist" as const,
      name: "RapCaviar",
      blurb: "For the parts of a build that need momentum.",
    },
    {
      id: "37i9dQZF1DWZeKCadgRdKQ",
      kind: "playlist" as const,
      name: "Deep Focus",
      blurb: "Anything with words in it loses to the compiler.",
    },
  ],
} as const;

export type SpotifyKind = (typeof spotify)["stations"][number]["kind"];

/**
 * Pulls the kind and id out of anything Spotify hands you — a share link, a
 * `spotify:` URI, or a bare id pasted on its own.
 *
 * Returns null rather than guessing, because a malformed id renders as
 * Spotify's own error page inside the iframe, which looks like a bug in this
 * site rather than a typo in the box.
 */
export function parseSpotify(input: string): { kind: string; id: string } | null {
  const text = input.trim();
  if (!text) return null;

  const KINDS = ["playlist", "album", "track", "episode", "show", "artist"];

  const uri = text.match(/^spotify:(\w+):([A-Za-z0-9]{22})$/);
  if (uri && KINDS.includes(uri[1]!)) return { kind: uri[1]!, id: uri[2]! };

  const url = text.match(/open\.spotify\.com\/(?:intl-[a-z-]+\/)?(\w+)\/([A-Za-z0-9]{22})/);
  if (url && KINDS.includes(url[1]!)) return { kind: url[1]!, id: url[2]! };

  // A bare id has no kind attached, and a playlist is the overwhelmingly
  // likely intent when somebody pastes twenty-two characters into a music app.
  if (/^[A-Za-z0-9]{22}$/.test(text)) return { kind: "playlist", id: text };

  return null;
}

/** The embed URL for a station. `theme=0` is Spotify's dark player. */
export function spotifyEmbed(kind: string, id: string): string {
  return `https://open.spotify.com/embed/${kind}/${id}?utm_source=generator&theme=0`;
}
