/**
 * Curated project media, served from public/media/<slug>/.
 *
 * GENERATED from the screenshots in asset/ and from fresh captures of the live
 * sites (1440×900 viewport, WebP). Each image carries its real size, so every
 * frame on the site can be cut to the exact shape of the picture inside it.
 *
 *   screens  what a visitor sees on one screen — carousels, cards, covers
 *   designs  whole pages, top to bottom — the zoomable design board
 *
 * For a slug listed here these take precedence over the rows in the
 * database (whose design files are missing from storage). Projects not listed
 * keep whatever the admin panel uploaded.
 */

export type Media = { src: string; w: number; h: number; label: string };
export type ProjectMedia = { screens: Media[]; designs: Media[] };

export const PROJECT_MEDIA: Record<string, ProjectMedia> = {
  anibakes: {
    screens: [
      { src: "/media/anibakes/screen-01-home.webp", w: 1440, h: 900, label: "Home" },
      {
        src: "/media/anibakes/screen-02-fresh-from-the-counter.webp",
        w: 1440,
        h: 710,
        label: "Fresh from the counter",
      },
      { src: "/media/anibakes/screen-03-shop.webp", w: 1440, h: 900, label: "Shop" },
      {
        src: "/media/anibakes/screen-04-product-detail.webp",
        w: 1440,
        h: 900,
        label: "Product detail",
      },
      { src: "/media/anibakes/screen-05-offers.webp", w: 1440, h: 710, label: "Offers" },
      {
        src: "/media/anibakes/screen-06-checkout-slot-booking.webp",
        w: 1440,
        h: 710,
        label: "Checkout — slot booking",
      },
      { src: "/media/anibakes/screen-07-your-orders.webp", w: 1440, h: 710, label: "Your orders" },
      { src: "/media/anibakes/screen-08-reviews.webp", w: 1440, h: 710, label: "Reviews" },
      { src: "/media/anibakes/screen-09-gallery.webp", w: 1440, h: 710, label: "Gallery" },
      { src: "/media/anibakes/screen-10-about.webp", w: 1440, h: 900, label: "About" },
      {
        src: "/media/anibakes/screen-11-admin-analytics.webp",
        w: 1440,
        h: 710,
        label: "Admin — analytics",
      },
      {
        src: "/media/anibakes/screen-12-admin-orders.webp",
        w: 1440,
        h: 900,
        label: "Admin — orders",
      },
      {
        src: "/media/anibakes/screen-13-admin-bake-sheet.webp",
        w: 1440,
        h: 710,
        label: "Admin — bake sheet",
      },
      {
        src: "/media/anibakes/screen-14-admin-catalogue.webp",
        w: 1440,
        h: 900,
        label: "Admin — catalogue",
      },
      {
        src: "/media/anibakes/screen-15-admin-reviews.webp",
        w: 1440,
        h: 900,
        label: "Admin — reviews",
      },
      {
        src: "/media/anibakes/screen-16-admin-promo-codes.webp",
        w: 1440,
        h: 710,
        label: "Admin — promo codes",
      },
    ],
    designs: [
      { src: "/media/anibakes/design-01-home.webp", w: 1200, h: 4908, label: "Home" },
      { src: "/media/anibakes/design-02-shop.webp", w: 1200, h: 1112, label: "Shop" },
      {
        src: "/media/anibakes/design-03-product-detail.webp",
        w: 1200,
        h: 2739,
        label: "Product detail",
      },
      { src: "/media/anibakes/design-04-offers.webp", w: 1200, h: 1768, label: "Offers" },
      { src: "/media/anibakes/design-05-orders.webp", w: 1200, h: 1916, label: "Orders" },
      { src: "/media/anibakes/design-06-about.webp", w: 1200, h: 3916, label: "About" },
      {
        src: "/media/anibakes/design-07-admin-catalogue.webp",
        w: 1200,
        h: 2182,
        label: "Admin — catalogue",
      },
      {
        src: "/media/anibakes/design-08-admin-orders.webp",
        w: 1200,
        h: 1575,
        label: "Admin — orders",
      },
      {
        src: "/media/anibakes/design-09-admin-gallery.webp",
        w: 1200,
        h: 980,
        label: "Admin — gallery",
      },
      {
        src: "/media/anibakes/design-10-admin-newsletter.webp",
        w: 1200,
        h: 918,
        label: "Admin — newsletter",
      },
      {
        src: "/media/anibakes/design-11-admin-reviews.webp",
        w: 1200,
        h: 846,
        label: "Admin — reviews",
      },
      {
        src: "/media/anibakes/design-12-admin-categories.webp",
        w: 1200,
        h: 738,
        label: "Admin — categories",
      },
    ],
  },
  "aarrkkaa-international": {
    screens: [
      { src: "/media/aarrkkaa-international/screen-01-home.webp", w: 1440, h: 900, label: "Home" },
      {
        src: "/media/aarrkkaa-international/screen-02-products.webp",
        w: 1440,
        h: 900,
        label: "Products",
      },
      {
        src: "/media/aarrkkaa-international/screen-03-product-range.webp",
        w: 1440,
        h: 900,
        label: "Product range",
      },
      {
        src: "/media/aarrkkaa-international/screen-04-product-spec.webp",
        w: 1440,
        h: 900,
        label: "Product spec",
      },
      {
        src: "/media/aarrkkaa-international/screen-05-find-my-seal-wizard.webp",
        w: 1440,
        h: 900,
        label: "Find My Seal",
      },
      {
        src: "/media/aarrkkaa-international/screen-06-industries.webp",
        w: 1440,
        h: 900,
        label: "Industries",
      },
      {
        src: "/media/aarrkkaa-international/screen-07-about.webp",
        w: 1440,
        h: 900,
        label: "About",
      },
      {
        src: "/media/aarrkkaa-international/screen-08-request-a-quote.webp",
        w: 1440,
        h: 900,
        label: "Request a quote",
      },
      {
        src: "/media/aarrkkaa-international/screen-09-easter-egg.webp",
        w: 1440,
        h: 900,
        label: "Easter egg",
      },
      { src: "/media/aarrkkaa-international/screen-10-404.webp", w: 1440, h: 900, label: "404" },
      {
        src: "/media/aarrkkaa-international/screen-11-admin-dashboard.webp",
        w: 1440,
        h: 710,
        label: "Admin — dashboard",
      },
      {
        src: "/media/aarrkkaa-international/screen-12-admin-analytics.webp",
        w: 1440,
        h: 900,
        label: "Admin — analytics",
      },
      {
        src: "/media/aarrkkaa-international/screen-13-admin-products.webp",
        w: 1440,
        h: 900,
        label: "Admin — products",
      },
      {
        src: "/media/aarrkkaa-international/screen-14-admin-hero-carousel.webp",
        w: 1440,
        h: 710,
        label: "Admin — hero carousel",
      },
      {
        src: "/media/aarrkkaa-international/screen-15-admin-enquiries.webp",
        w: 1440,
        h: 710,
        label: "Admin — enquiries",
      },
      {
        src: "/media/aarrkkaa-international/screen-16-how-it-works.webp",
        w: 1440,
        h: 900,
        label: "How it works — animated parts",
      },
      {
        src: "/media/aarrkkaa-international/screen-17-mobile.webp",
        w: 390,
        h: 844,
        label: "On a phone",
      },
    ],
    designs: [
      { src: "/media/aarrkkaa-international/design-01-home.webp", w: 1200, h: 7200, label: "Home" },
      {
        src: "/media/aarrkkaa-international/design-02-products.webp",
        w: 1200,
        h: 2667,
        label: "Products",
      },
      {
        src: "/media/aarrkkaa-international/design-03-product-range.webp",
        w: 1200,
        h: 5597,
        label: "Product range",
      },
      {
        src: "/media/aarrkkaa-international/design-04-product-spec.webp",
        w: 1200,
        h: 1786,
        label: "Product spec",
      },
      {
        src: "/media/aarrkkaa-international/design-05-industries.webp",
        w: 1200,
        h: 2775,
        label: "Industries",
      },
      {
        src: "/media/aarrkkaa-international/design-06-about.webp",
        w: 1200,
        h: 4379,
        label: "About",
      },
      {
        src: "/media/aarrkkaa-international/design-07-contact.webp",
        w: 1200,
        h: 4086,
        label: "Contact",
      },
      { src: "/media/aarrkkaa-international/design-08-404.webp", w: 1200, h: 989, label: "404" },
      {
        src: "/media/aarrkkaa-international/design-09-ask-arka-chatbot.webp",
        w: 400,
        h: 520,
        label: "Ask ARKA chatbot",
      },
      {
        src: "/media/aarrkkaa-international/design-10-admin-analytics.webp",
        w: 1200,
        h: 1100,
        label: "Admin — analytics",
      },
      {
        src: "/media/aarrkkaa-international/design-11-admin-edit-product.webp",
        w: 1200,
        h: 1087,
        label: "Admin — edit product",
      },
      {
        src: "/media/aarrkkaa-international/design-12-admin-categories.webp",
        w: 1200,
        h: 1049,
        label: "Admin — categories",
      },
      {
        src: "/media/aarrkkaa-international/design-13-find-my-seal.webp",
        w: 1200,
        h: 1976,
        label: "Find My Seal",
      },
      {
        src: "/media/aarrkkaa-international/design-14-how-it-works.webp",
        w: 1200,
        h: 5412,
        label: "How it works",
      },
    ],
  },
  "estate-ulagam": {
    screens: [
      { src: "/media/estate-ulagam/screen-01-home.webp", w: 1440, h: 900, label: "Home" },
      {
        src: "/media/estate-ulagam/screen-02-explore-listings.webp",
        w: 1440,
        h: 900,
        label: "Explore listings",
      },
      {
        src: "/media/estate-ulagam/screen-03-country-page.webp",
        w: 1440,
        h: 900,
        label: "Country page",
      },
      {
        src: "/media/estate-ulagam/screen-04-property-detail.webp",
        w: 1440,
        h: 900,
        label: "Property detail",
      },
      { src: "/media/estate-ulagam/screen-05-packages.webp", w: 1440, h: 900, label: "Packages" },
      {
        src: "/media/estate-ulagam/screen-06-for-sellers.webp",
        w: 1440,
        h: 900,
        label: "For sellers",
      },
      { src: "/media/estate-ulagam/screen-07-about.webp", w: 1440, h: 900, label: "About" },
      {
        src: "/media/estate-ulagam/screen-08-contact.webp",
        w: 1440,
        h: 900,
        label: "Contact — verification desk",
      },
      {
        src: "/media/estate-ulagam/screen-09-login.webp",
        w: 1440,
        h: 900,
        label: "Account sign-in",
      },
      { src: "/media/estate-ulagam/screen-10-mobile.webp", w: 390, h: 844, label: "On a phone" },
    ],
    designs: [
      { src: "/media/estate-ulagam/design-01-home.webp", w: 1200, h: 7200, label: "Home" },
      {
        src: "/media/estate-ulagam/design-02-explore-listings.webp",
        w: 1200,
        h: 4690,
        label: "Explore listings",
      },
      {
        src: "/media/estate-ulagam/design-03-country-page.webp",
        w: 1200,
        h: 7200,
        label: "Country page",
      },
      {
        src: "/media/estate-ulagam/design-04-property-detail.webp",
        w: 1200,
        h: 3825,
        label: "Property detail",
      },
      { src: "/media/estate-ulagam/design-05-packages.webp", w: 1200, h: 5618, label: "Packages" },
      {
        src: "/media/estate-ulagam/design-06-for-sellers.webp",
        w: 1200,
        h: 1292,
        label: "For sellers",
      },
      { src: "/media/estate-ulagam/design-07-about.webp", w: 1200, h: 7000, label: "About" },
      { src: "/media/estate-ulagam/design-08-contact.webp", w: 1200, h: 4042, label: "Contact" },
    ],
  },
  "vaaram-magazine": {
    screens: [
      { src: "/media/vaaram-magazine/screen-01-home.webp", w: 1440, h: 900, label: "Home" },
      { src: "/media/vaaram-magazine/screen-02-archives.webp", w: 1440, h: 900, label: "Archives" },
      {
        src: "/media/vaaram-magazine/screen-03-edition-reader.webp",
        w: 1440,
        h: 900,
        label: "Edition reader",
      },
      { src: "/media/vaaram-magazine/screen-04-about.webp", w: 1440, h: 900, label: "About" },
      {
        src: "/media/vaaram-magazine/screen-05-contact.webp",
        w: 1440,
        h: 900,
        label: "Contact & advertise",
      },
      { src: "/media/vaaram-magazine/screen-06-mobile.webp", w: 390, h: 844, label: "On a phone" },
    ],
    designs: [
      { src: "/media/vaaram-magazine/design-01-home.webp", w: 1200, h: 6705, label: "Home" },
      {
        src: "/media/vaaram-magazine/design-02-archives.webp",
        w: 1200,
        h: 3657,
        label: "Archives",
      },
      {
        src: "/media/vaaram-magazine/design-03-edition-reader.webp",
        w: 1200,
        h: 4686,
        label: "Edition reader",
      },
      { src: "/media/vaaram-magazine/design-04-about.webp", w: 1200, h: 6534, label: "About" },
      { src: "/media/vaaram-magazine/design-05-contact.webp", w: 1200, h: 2514, label: "Contact" },
    ],
  },
  velocity: {
    screens: [
      { src: "/media/velocity/screen-01-home.webp", w: 1440, h: 900, label: "Home" },
      { src: "/media/velocity/screen-02-premium.webp", w: 1440, h: 900, label: "Premium" },
      {
        src: "/media/velocity/screen-03-architecture.webp",
        w: 1440,
        h: 900,
        label: "Architecture",
      },
      { src: "/media/velocity/screen-04-security.webp", w: 1440, h: 900, label: "Security" },
      { src: "/media/velocity/screen-05-install.webp", w: 1440, h: 900, label: "Install" },
      { src: "/media/velocity/screen-06-changelog.webp", w: 1440, h: 900, label: "Changelog" },
      { src: "/media/velocity/screen-07-support.webp", w: 1440, h: 900, label: "Support" },
    ],
    designs: [
      { src: "/media/velocity/design-01-home.webp", w: 1200, h: 1011, label: "Home" },
      { src: "/media/velocity/design-02-premium.webp", w: 1200, h: 1812, label: "Premium" },
      {
        src: "/media/velocity/design-03-architecture.webp",
        w: 1200,
        h: 1945,
        label: "Architecture",
      },
      { src: "/media/velocity/design-04-security.webp", w: 1200, h: 1838, label: "Security" },
      { src: "/media/velocity/design-05-install.webp", w: 1200, h: 934, label: "Install" },
      { src: "/media/velocity/design-06-changelog.webp", w: 1200, h: 5095, label: "Changelog" },
    ],
  },
  "suganniya-construction": {
    screens: [
      { src: "/media/suganniya-construction/screen-01-home.webp", w: 1440, h: 900, label: "Home" },
      {
        src: "/media/suganniya-construction/screen-02-build-3d.webp",
        w: 1440,
        h: 900,
        label: "Watch a complex go up — the pen sketch",
      },
      {
        src: "/media/suganniya-construction/screen-03-b3d-blueprint.webp",
        w: 1440,
        h: 900,
        label: "3D story — blueprint",
      },
      {
        src: "/media/suganniya-construction/screen-04-b3d-foundation.webp",
        w: 1440,
        h: 900,
        label: "3D story — excavation and raft foundation",
      },
      {
        src: "/media/suganniya-construction/screen-05-b3d-frame.webp",
        w: 1440,
        h: 900,
        label: "3D story — frame and slabs",
      },
      {
        src: "/media/suganniya-construction/screen-06-b3d-interiors.webp",
        w: 1440,
        h: 900,
        label: "3D story — section through furnished flats",
      },
      {
        src: "/media/suganniya-construction/screen-07-b3d-dusk.webp",
        w: 1440,
        h: 900,
        label: "3D story — dusk handover",
      },
      {
        src: "/media/suganniya-construction/screen-08-projects.webp",
        w: 1440,
        h: 900,
        label: "Projects",
      },
      {
        src: "/media/suganniya-construction/screen-09-project-detail.webp",
        w: 1440,
        h: 900,
        label: "Project detail",
      },
      {
        src: "/media/suganniya-construction/screen-10-estimate.webp",
        w: 1440,
        h: 900,
        label: "Cost estimator",
      },
      {
        src: "/media/suganniya-construction/screen-11-process.webp",
        w: 1440,
        h: 900,
        label: "How we build",
      },
      {
        src: "/media/suganniya-construction/screen-12-services.webp",
        w: 1440,
        h: 900,
        label: "Services",
      },
      {
        src: "/media/suganniya-construction/screen-13-about.webp",
        w: 1440,
        h: 900,
        label: "About",
      },
      {
        src: "/media/suganniya-construction/screen-14-gallery.webp",
        w: 1440,
        h: 900,
        label: "Gallery",
      },
      {
        src: "/media/suganniya-construction/screen-15-reviews.webp",
        w: 1440,
        h: 900,
        label: "Reviews",
      },
      {
        src: "/media/suganniya-construction/screen-16-guides.webp",
        w: 1440,
        h: 900,
        label: "Building guides",
      },
      {
        src: "/media/suganniya-construction/screen-17-contact.webp",
        w: 1440,
        h: 900,
        label: "Contact",
      },
      {
        src: "/media/suganniya-construction/screen-18-admin.webp",
        w: 1440,
        h: 900,
        label: "Admin — colours & banner",
      },
    ],
    designs: [
      { src: "/media/suganniya-construction/design-01-home.webp", w: 1200, h: 8721, label: "Home" },
      {
        src: "/media/suganniya-construction/design-02-about.webp",
        w: 1200,
        h: 6055,
        label: "About",
      },
      {
        src: "/media/suganniya-construction/design-03-services.webp",
        w: 1200,
        h: 8193,
        label: "Services",
      },
      {
        src: "/media/suganniya-construction/design-04-projects.webp",
        w: 1200,
        h: 4884,
        label: "Projects",
      },
      {
        src: "/media/suganniya-construction/design-05-project-detail.webp",
        w: 1200,
        h: 6425,
        label: "Project detail",
      },
      {
        src: "/media/suganniya-construction/design-06-process.webp",
        w: 1200,
        h: 6784,
        label: "How we build",
      },
      {
        src: "/media/suganniya-construction/design-07-estimate.webp",
        w: 1200,
        h: 4714,
        label: "Pricing & estimator",
      },
    ],
  },
  "miss-minutes": {
    screens: [
      {
        src: "/media/miss-minutes/screen-01-cover.webp",
        w: 1440,
        h: 900,
        label: "Speaking, listening and acting",
      },
      {
        src: "/media/miss-minutes/screen-02-idle.webp",
        w: 680,
        h: 1136,
        label: "Idle — ready when you are",
      },
      {
        src: "/media/miss-minutes/screen-03-listening.webp",
        w: 680,
        h: 1136,
        label: "Listening — ticks become a mic meter",
      },
      { src: "/media/miss-minutes/screen-04-thinking.webp", w: 680, h: 1136, label: "Thinking" },
      {
        src: "/media/miss-minutes/screen-05-speaking.webp",
        w: 680,
        h: 1136,
        label: "Speaking — mouth follows her voice",
      },
      {
        src: "/media/miss-minutes/screen-06-acting.webp",
        w: 680,
        h: 1136,
        label: "Acting — hop, sparkles and time-door rings",
      },
      {
        src: "/media/miss-minutes/screen-07-confirm.webp",
        w: 680,
        h: 1136,
        label: "Asking before running a shell command",
      },
      {
        src: "/media/miss-minutes/screen-08-sad.webp",
        w: 680,
        h: 1136,
        label: "When something fails",
      },
      { src: "/media/miss-minutes/screen-09-sleeping.webp", w: 680, h: 1136, label: "Sleeping" },
      {
        src: "/media/miss-minutes/screen-10-focus-local-mode.webp",
        w: 680,
        h: 1136,
        label: "Focus session in local-only mode",
      },
      {
        src: "/media/miss-minutes/screen-11-preferences.webp",
        w: 680,
        h: 1136,
        label: "Preferences",
      },
    ],
    designs: [],
  },
  jobtrail: {
    screens: [
      { src: "/media/jobtrail/screen-01-dashboard.webp", w: 1440, h: 900, label: "Dashboard" },
      { src: "/media/jobtrail/screen-02-board.webp", w: 1440, h: 900, label: "Pipeline board" },
      {
        src: "/media/jobtrail/screen-03-resume-match.webp",
        w: 1440,
        h: 900,
        label: "Resume match",
      },
      {
        src: "/media/jobtrail/screen-04-new-application.webp",
        w: 1440,
        h: 900,
        label: "New application from a job link",
      },
      { src: "/media/jobtrail/screen-05-resumes.webp", w: 1440, h: 900, label: "Resume library" },
      {
        src: "/media/jobtrail/screen-06-autofill.webp",
        w: 370,
        h: 840,
        label: "Application auto-fill panel",
      },
      { src: "/media/jobtrail/screen-07-mobile.webp", w: 390, h: 1859, label: "On a phone" },
    ],
    designs: [],
  },
  "jlab-buds-linux": {
    screens: [
      {
        src: "/media/jlab-buds-linux/screen-01-sound.webp",
        w: 1500,
        h: 1050,
        label: "Sound — noise control, 10-band EQ, profiles",
      },
      {
        src: "/media/jlab-buds-linux/screen-02-settings.webp",
        w: 1500,
        h: 1050,
        label: "Settings — volume limit, Clear Voice, headphone controls",
      },
    ],
    designs: [],
  },
  "through-vacations": {
    screens: [
      { src: "/media/through-vacations/screen-01-home.webp", w: 1440, h: 900, label: "Home" },
      {
        src: "/media/through-vacations/screen-02-packages.webp",
        w: 1440,
        h: 900,
        label: "Holiday catalogue",
      },
      {
        src: "/media/through-vacations/screen-03-package-detail.webp",
        w: 1440,
        h: 900,
        label: "Trip page — Kashmir",
      },
      {
        src: "/media/through-vacations/screen-04-trip-shaper.webp",
        w: 1440,
        h: 900,
        label: "Trip Shaper — choose where you board",
      },
      {
        src: "/media/through-vacations/screen-05-upcoming.webp",
        w: 1440,
        h: 900,
        label: "Group departures with live seats",
      },
      {
        src: "/media/through-vacations/screen-06-destinations.webp",
        w: 1440,
        h: 900,
        label: "Destinations",
      },
      {
        src: "/media/through-vacations/screen-07-plan.webp",
        w: 1440,
        h: 900,
        label: "Request a custom plan",
      },
      {
        src: "/media/through-vacations/screen-08-services.webp",
        w: 1440,
        h: 900,
        label: "Travel services",
      },
      { src: "/media/through-vacations/screen-09-journal.webp", w: 1440, h: 900, label: "Journal" },
      {
        src: "/media/through-vacations/screen-10-time-zones.webp",
        w: 1440,
        h: 900,
        label: "World clock",
      },
      { src: "/media/through-vacations/screen-11-contact.webp", w: 1440, h: 900, label: "Contact" },
      { src: "/media/through-vacations/screen-12-about.webp", w: 1440, h: 900, label: "About" },
      {
        src: "/media/through-vacations/screen-13-mobile.webp",
        w: 390,
        h: 844,
        label: "On a phone",
      },
    ],
    designs: [
      { src: "/media/through-vacations/design-01-home.webp", w: 1200, h: 7200, label: "Home" },
      {
        src: "/media/through-vacations/design-02-packages.webp",
        w: 1200,
        h: 5489,
        label: "Holiday catalogue",
      },
      {
        src: "/media/through-vacations/design-03-package-detail.webp",
        w: 1200,
        h: 4748,
        label: "Trip page",
      },
      { src: "/media/through-vacations/design-04-about.webp", w: 1200, h: 6576, label: "About" },
      {
        src: "/media/through-vacations/design-05-contact.webp",
        w: 1200,
        h: 2954,
        label: "Contact",
      },
    ],
  },
  "tamil-ner-summarizer": {
    screens: [
      {
        src: "/media/tamil-ner-summarizer/screen-01-input.webp",
        w: 1440,
        h: 900,
        label: "The Space — paste an article or pick a sample",
      },
      {
        src: "/media/tamil-ner-summarizer/screen-02-summary.webp",
        w: 1440,
        h: 800,
        label: "NER-guided summary, with the entities it kept",
      },
      {
        src: "/media/tamil-ner-summarizer/screen-03-entities.webp",
        w: 1440,
        h: 380,
        label: "The article with every entity tagged",
      },
    ],
    designs: [],
  },
  "s1-dash": {
    screens: [
      {
        src: "/media/s1-dash/screen-01-dragon-gate.webp",
        w: 1280,
        h: 768,
        label: "Dragon Gate — a koi that becomes a dragon in Hyper",
      },
      {
        src: "/media/s1-dash/screen-02-roar.webp",
        w: 1280,
        h: 768,
        label: "Roar — your speed in a tiger’s jaws",
      },
      {
        src: "/media/s1-dash/screen-03-black-hole.webp",
        w: 1280,
        h: 768,
        label: "Black Hole — speed in the dark centre",
      },
      {
        src: "/media/s1-dash/screen-04-horn-ok.webp",
        w: 1280,
        h: 768,
        label: "Horn OK — Indian truck art",
      },
      {
        src: "/media/s1-dash/screen-05-turbo.webp",
        w: 1280,
        h: 768,
        label: "Turbo — a 16-bit racer, a stage per mode",
      },
      {
        src: "/media/s1-dash/screen-06-multiball.webp",
        w: 1280,
        h: 768,
        label: "Multiball — a pinball table",
      },
      {
        src: "/media/s1-dash/screen-07-mixtape.webp",
        w: 1280,
        h: 768,
        label: "Mixtape — reels that turn with your speed",
      },
      {
        src: "/media/s1-dash/screen-08-big-wave.webp",
        w: 1280,
        h: 768,
        label: "Big Wave — a woodblock sea",
      },
      {
        src: "/media/s1-dash/screen-09-departures.webp",
        w: 1280,
        h: 768,
        label: "Departures — a railway flap board",
      },
      {
        src: "/media/s1-dash/screen-10-other-side.webp",
        w: 1280,
        h: 768,
        label: "Other Side — a lantern forest, by day",
      },
      {
        src: "/media/s1-dash/screen-11-duck-dash.webp",
        w: 1280,
        h: 768,
        label: "Duck Dash — a jump-and-run in felt, by day",
      },
      {
        src: "/media/s1-dash/screen-12-warp.webp",
        w: 1280,
        h: 768,
        label: "Warp — stars that stretch as you ride",
      },
      {
        src: "/media/s1-dash/screen-13-pulse.webp",
        w: 1280,
        h: 768,
        label: "Pulse — rings of glowing dots",
      },
      {
        src: "/media/s1-dash/screen-14-ribbon.webp",
        w: 1280,
        h: 768,
        label: "Ribbon — light that fills as you speed up",
      },
      {
        src: "/media/s1-dash/screen-15-rs-blades.webp",
        w: 1280,
        h: 768,
        label: "RS Blades — glass blades around a dial",
      },
      {
        src: "/media/s1-dash/screen-16-ember.webp",
        w: 1280,
        h: 768,
        label: "Ember — a sunset road in a capsule",
      },
      {
        src: "/media/s1-dash/screen-17-terrain.webp",
        w: 1280,
        h: 768,
        label: "Terrain — ridgelines that rise with the ride",
      },
      {
        src: "/media/s1-dash/screen-18-dashboard-studio.webp",
        w: 1440,
        h: 900,
        label: "Dashboard Studio — the browser prototype",
      },
    ],
    designs: [],
  },
  devpilot: {
    screens: [
      {
        src: "/media/devpilot/screen-01-dashboard.webp",
        w: 1440,
        h: 900,
        label: "Overview — observed token activity",
      },
      { src: "/media/devpilot/screen-02-tasks.webp", w: 1440, h: 900, label: "Task board" },
    ],
    designs: [
      {
        src: "/media/devpilot/design-01-dashboard.webp",
        w: 1440,
        h: 1813,
        label: "Overview, full page",
      },
    ],
  },
  mahout: {
    screens: [
      {
        src: "/media/mahout/screen-01-home.webp",
        w: 538,
        h: 1165,
        label: "Home, in the Dragon Gate theme",
      },
      { src: "/media/mahout/screen-02-home-light.webp", w: 538, h: 1165, label: "Home in light" },
      {
        src: "/media/mahout/screen-03-dash-themes.webp",
        w: 538,
        h: 1165,
        label: "Themes shared with the dashboard",
      },
      {
        src: "/media/mahout/screen-04-dash.webp",
        w: 538,
        h: 1165,
        label: "The dash, from the phone",
      },
      {
        src: "/media/mahout/screen-05-battery.webp",
        w: 538,
        h: 1165,
        label: "Battery and range by mode",
      },
      { src: "/media/mahout/screen-06-rides.webp", w: 538, h: 1165, label: "Ride journal" },
      { src: "/media/mahout/screen-07-map.webp", w: 538, h: 1165, label: "Map" },
      {
        src: "/media/mahout/screen-08-unlock.webp",
        w: 538,
        h: 1165,
        label: "Unlock with the scooter’s PIN",
      },
    ],
    designs: [],
  },
  nutristride: {
    screens: [
      {
        src: "/media/nutristride/screen-01-today.webp",
        w: 720,
        h: 1560,
        label: "Today — energy balance",
      },
      {
        src: "/media/nutristride/screen-02-check-ins.webp",
        w: 720,
        h: 1560,
        label: "Daily check-ins",
      },
      {
        src: "/media/nutristride/screen-03-food-log.webp",
        w: 720,
        h: 1560,
        label: "Food log and presets",
      },
      {
        src: "/media/nutristride/screen-04-workouts.webp",
        w: 720,
        h: 1560,
        label: "Workout history",
      },
      {
        src: "/media/nutristride/screen-05-bodyweight.webp",
        w: 720,
        h: 1560,
        label: "Bodyweight circuits",
      },
    ],
    designs: [],
  },
  trio: {
    screens: [
      {
        src: "/media/trio/screen-01-compare.webp",
        w: 1440,
        h: 900,
        label: "One question, three answers, with the pending changes",
      },
      {
        src: "/media/trio/screen-02-review.webp",
        w: 1440,
        h: 900,
        label: "A review that moves from Claude to Codex",
      },
    ],
    designs: [],
  },
};

/** Width ÷ height for a known image, or undefined for one this file has not seen. */
const RATIOS = new Map<string, number>(
  Object.values(PROJECT_MEDIA).flatMap((m) =>
    [...m.screens, ...m.designs].map((x) => [x.src, x.w / x.h] as const),
  ),
);
export function ratioOf(src: string | undefined): number | undefined {
  return src ? RATIOS.get(src) : undefined;
}

/** The label for a known image, used as its caption and alt text. */
const LABELS = new Map<string, string>(
  Object.values(PROJECT_MEDIA).flatMap((m) =>
    [...m.screens, ...m.designs].map((x) => [x.src, x.label] as const),
  ),
);
export function labelOf(src: string | undefined): string | undefined {
  return src ? LABELS.get(src) : undefined;
}
