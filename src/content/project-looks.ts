/**
 * The visual identity of a project: its colours, its type and the rules that
 * hold them together. Values are copied from each project's own stylesheet,
 * not sampled from screenshots.
 *
 * Shown as “Look and feel” on the project page and in its case-study PDF.
 */
export type ProjectLook = {
  idea: string;
  colors: { name: string; hex: string; use: string }[];
  /** The same roles after dark, when the project has a dark theme. */
  dark?: { name: string; hex: string }[];
  type: { family: string; use: string; sample: string; css: string }[];
  /** Google Fonts `family=` values, loaded only on that project's page. */
  fonts: string;
  rules: string[];
};

export const PROJECT_LOOKS: Record<string, ProjectLook> = {
  "through-vacations": {
    idea: "A departure lounge, not a discount flyer. The blue comes from the agency's own logo, and the yellow does one job: it marks the thing to press.",
    colors: [
      { name: "Through blue", hex: "#1e4be6", use: "Brand, links, active states" },
      { name: "Sun", hex: "#ffd23f", use: "The main action, highlighted words" },
      { name: "Night ink", hex: "#070b24", use: "Text, footer, announcement bar" },
      { name: "Deep blue", hex: "#0a1a7a", use: "Text on pale blue" },
      { name: "Sky wash", hex: "#c7d4ff", use: "Chips, soft panels" },
      { name: "Paper", hex: "#f1f3fa", use: "Page background" },
    ],
    dark: [
      { name: "Blue", hex: "#6f8dff" },
      { name: "Night", hex: "#050817" },
      { name: "Card", hex: "#0e1433" },
      { name: "Text", hex: "#eef0fb" },
    ],
    type: [
      {
        family: "Bricolage Grotesque",
        use: "Headlines",
        sample: "Be there.",
        css: "'Bricolage Grotesque', sans-serif",
      },
      {
        family: "DM Serif Display",
        use: "Journal and quiet moments",
        sample: "The journey starts before you go",
        css: "'DM Serif Display', serif",
      },
      {
        family: "Inter",
        use: "Everything you read or fill in",
        sample: "4 nights, from Chennai, two travellers",
        css: "'Inter', sans-serif",
      },
    ],
    fonts: "Bricolage+Grotesque:opsz,wght@12..96,700&family=DM+Serif+Display",
    rules: [
      "One yellow action per screen. If two things are yellow, neither is the next step.",
      "Full photographs of real places, with the headline sharing the frame instead of sitting in a box.",
      "Flight details are set like a boarding pass: gateway, dates, duration, in that order.",
      "Phones get their own bottom bar and lighter pictures, not a squeezed desktop.",
      "Quotation and voucher PDFs use the same blue and yellow, so paper and screen match.",
    ],
  },
  "estate-ulagam": {
    idea: "A land registry with good manners. Navy and paper say the listing has been checked. Gold is kept for what a buyer should notice.",
    colors: [
      { name: "Registry navy", hex: "#003366", use: "Brand, primary actions" },
      { name: "Seal gold", hex: "#c98f26", use: "Accents, verification marks" },
      { name: "Ink", hex: "#0f1720", use: "Text" },
      { name: "Paper", hex: "#f6f5f1", use: "Page background" },
      { name: "Verified green", hex: "#1f6b4a", use: "Passed a check" },
      { name: "Rejected red", hex: "#8f2d21", use: "Failed a check" },
    ],
    type: [],
    fonts: "",
    rules: [
      "Trust marks are only shown for checks that really happened.",
      "Advertising is always labelled, and never styled like a listing.",
    ],
  },
  "vaaram-magazine": {
    idea: "Newsprint warmth for a weekly. Wine for the masthead, and a run of golds borrowed from old paper.",
    colors: [
      { name: "Wine", hex: "#8a1332", use: "Masthead, main actions" },
      { name: "Deep wine", hex: "#6a0d26", use: "Pressed and hover states" },
      { name: "Glow", hex: "#c33150", use: "Highlighted words on dark" },
      { name: "Old gold", hex: "#b07a5c", use: "Rules and small labels" },
      { name: "Soft gold", hex: "#e0b29b", use: "Borders on dark" },
      { name: "Pale gold", hex: "#f0d7c8", use: "Text on wine" },
    ],
    type: [],
    fonts: "",
    rules: [
      "The edition is the page. Everything else gets out of its way.",
      "Sponsored slots hold their size before the picture arrives, so nothing jumps.",
    ],
  },
};
