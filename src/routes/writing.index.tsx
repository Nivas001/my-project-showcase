import { createFileRoute, Link } from "@tanstack/react-router";
import { canonical } from "@/lib/site";
import { PageHero } from "@/components/kit";
import { ARTICLES } from "@/content/writing";

const TITLE = "Writing — Srinivas M";
const DESCRIPTION =
  "Short articles on how things here were built, each with something to play with: a race for the last seat, a bot that farms, and seventeen scooter dashboards.";

export const Route = createFileRoute("/writing/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { name: "twitter:title", content: TITLE },
      { name: "twitter:description", content: DESCRIPTION },
    ],
    links: [canonical("/writing")],
  }),
  component: () => (
    <>
      <PageHero
        label="Writing"
        lines={["How it works,", "and what it cost."]}
        lede="Short pieces about decisions inside my projects. Each has something in the middle you can press, because that explains it faster than I can."
      />
      <section data-act="noir" className="act-noir relative">
        <ul className="mx-auto max-w-6xl px-5 pb-24 sm:px-8 sm:pb-32">
          {ARTICLES.map((a) => (
            <li key={a.slug} className="border-t border-border last:border-b">
              <Link
                to="/writing/$slug"
                params={{ slug: a.slug }}
                className="group grid gap-3 py-9 md:grid-cols-[1fr_1.1fr] md:gap-12"
              >
                <div>
                  <h2 className="max-w-[20ch] text-balance font-display text-[clamp(1.6rem,3vw,2.35rem)] font-semibold leading-[1.1] tracking-[-0.03em] text-foreground underline-offset-[6px] group-hover:underline">
                    {a.title}
                  </h2>
                  <p className="mt-3 text-sm text-muted-foreground">
                    {a.project.label}, {a.minutes} minutes
                  </p>
                </div>
                <p className="max-w-prose text-[17px] leading-relaxed text-muted-foreground">
                  {a.summary}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  ),
});
