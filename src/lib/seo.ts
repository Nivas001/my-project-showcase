import { site } from "@/lib/site";

/**
 * Structured data (schema.org JSON-LD).
 *
 * Every node carries a stable `@id` so pages can point at the same Person
 * instead of re-describing it. Google then treats the homepage, /about,
 * /contact and every project page as facts about one entity, which is what
 * earns a name search a knowledge panel and a "contact" rich result.
 */

export const PERSON_ID = `${site.url}/#person`;
export const WEBSITE_ID = `${site.url}/#website`;
export const SERVICE_ID = `${site.url}/#service`;

export const personSchema = {
  "@type": "Person",
  "@id": PERSON_ID,
  name: site.fullName,
  alternateName: ["Srinivas", "Nivas"],
  url: `${site.url}/`,
  image: `${site.url}/portrait.png`,
  jobTitle: "Full-Stack Developer",
  description:
    "Full-stack developer in Pondicherry, India, building websites and mobile apps with React, TanStack Start, Flutter and Supabase. Applied NLP researcher.",
  email: `mailto:${site.email}`,
  telephone: site.phone,
  sameAs: [site.github, site.linkedin, site.instagram],
  address: {
    "@type": "PostalAddress",
    addressLocality: "Puducherry",
    addressRegion: "Puducherry",
    addressCountry: "IN",
  },
  alumniOf: { "@type": "CollegeOrUniversity", name: "Pondicherry University" },
  knowsAbout: [
    "Web development",
    "Mobile app development",
    "Full-stack development",
    "React",
    "TypeScript",
    "Next.js",
    "TanStack Start",
    "Flutter",
    "Supabase",
    "PostgreSQL",
    "Python",
    "Natural language processing",
  ],
  contactPoint: {
    "@type": "ContactPoint",
    contactType: "hiring",
    email: site.email,
    telephone: site.phone,
    url: `${site.url}/contact`,
    availableLanguage: ["English", "Tamil"],
  },
} as const;

export const websiteSchema = {
  "@type": "WebSite",
  "@id": WEBSITE_ID,
  url: `${site.url}/`,
  name: site.fullName,
  inLanguage: "en",
  publisher: { "@id": PERSON_ID },
} as const;

/** Local intent: "website developer in Pondicherry", "app developer near me". */
export const serviceSchema = {
  "@type": "ProfessionalService",
  "@id": SERVICE_ID,
  name: `${site.fullName} — Website & App Development`,
  url: `${site.url}/`,
  image: `${site.url}/og.png`,
  email: site.email,
  telephone: site.phone,
  founder: { "@id": PERSON_ID },
  address: personSchema.address,
  areaServed: [
    { "@type": "City", name: "Puducherry" },
    { "@type": "State", name: "Tamil Nadu" },
    { "@type": "Country", name: "India" },
    "Worldwide (remote)",
  ],
  knowsLanguage: ["en", "ta"],
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "Services",
    itemListElement: [
      "Website development",
      "Mobile app development (Flutter)",
      "E-commerce websites with payments",
      "Admin panels and dashboards",
      "AI / NLP integration",
    ].map((name) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name } })),
  },
} as const;

/** One `<script type="application/ld+json">` entry for a route's `head().scripts`. */
export function jsonLd(...nodes: object[]) {
  return {
    type: "application/ld+json",
    children: JSON.stringify({ "@context": "https://schema.org", "@graph": nodes }),
  };
}

/** og:url for a path — the share-preview twin of `canonical()`. */
export function ogUrl(path: string) {
  return { property: "og:url", content: path === "/" ? `${site.url}/` : `${site.url}${path}` };
}
