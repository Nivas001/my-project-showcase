import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { canonical } from "@/lib/site";
import { PageHero } from "@/components/kit";
import { Reveal } from "@/components/Reveal";
import { TaleArt } from "@/components/tales/TaleArt";
import { TALE_INDEX, readEndings } from "@/content/tales";
import type { Mood } from "@/content/tales/types";

const TITLE = "Stories — Srinivas M";
const DESCRIPTION =
  "Four short interactive stories set around Pondicherry: a kolam, a first client, a last bus and a mango heist. Your choices change what people do, and which of eighteen endings you get.";

export const Route = createFileRoute("/stories/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { name: "twitter:title", content: TITLE },
      { name: "twitter:description", content: DESCRIPTION },
    ],
    links: [canonical("/stories")],
  }),
  component: StoriesPage,
});

const COVER: Record<string, Mood> = { kolam: "dawn", desk: "dusk", bus: "rain", mango: "day" };

function StoriesPage() {
  const [found, setFound] = useState<Record<string, string[]>>({});
  useEffect(() => setFound(readEndings()), []);

  return (
    <>
      <PageHero
        label="Interactive stories"
        lines={["Small stories.", "You decide how they go."]}
        lede="Four five-minute stories set around Pondicherry. What you choose changes how people treat you, and that decides which endings are open. None of them are scary. Those are next door."
      />
      <section data-act="noir" className="act-noir relative">
        <div className="mx-auto max-w-6xl space-y-16 px-5 pb-24 sm:space-y-24 sm:px-8 sm:pb-32">
          {TALE_INDEX.map((tale, i) => {
            const n = found[tale.slug]?.length ?? 0;
            return (
              <Reveal key={tale.slug}>
                <Link
                  to="/stories/$slug"
                  params={{ slug: tale.slug }}
                  className="group grid items-center gap-6 md:grid-cols-2 md:gap-12"
                >
                  <div className={`overflow-hidden rounded-xl ${i % 2 ? "md:order-2" : ""}`}>
                    <TaleArt
                      art={tale.art}
                      mood={COVER[tale.art]!}
                      className="aspect-[16/10] w-full transition-transform duration-700 ease-out group-hover:scale-[1.03] motion-reduce:transition-none"
                    />
                  </div>
                  <div>
                    <h2 className="font-display text-[clamp(1.75rem,3vw,2.5rem)] font-semibold leading-[1.08] tracking-[-0.03em] text-foreground">
                      {tale.title}
                    </h2>
                    <p className="mt-4 max-w-prose text-[17px] leading-relaxed text-muted-foreground">
                      {tale.hook}
                    </p>
                    <p className="mt-4 text-sm text-muted-foreground">
                      {tale.setting}. {tale.minutes},{" "}
                      {n ? `${n} of ${tale.endings} endings found` : `${tale.endings} endings`}.
                    </p>
                    <span className="mt-6 inline-flex items-center gap-2 font-semibold text-foreground">
                      {n ? "Read it again" : "Start reading"}
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </span>
                  </div>
                </Link>
              </Reveal>
            );
          })}
          <p className="border-t border-border pt-8 text-[17px] text-muted-foreground">
            Want something darker?{" "}
            <Link
              to="/horror"
              className="font-semibold text-foreground underline underline-offset-4"
            >
              The Dark Room
            </Link>{" "}
            has sixteen branching horror stories and seven narrated ones.
          </p>
        </div>
      </section>
    </>
  );
}
