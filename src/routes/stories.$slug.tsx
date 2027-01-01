import { useCallback, useEffect, useRef, useState } from "react";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, Lock, RotateCcw, Undo2 } from "lucide-react";
import { canonical } from "@/lib/site";
import { TaleArt } from "@/components/tales/TaleArt";
import { TALE_INDEX, loadTale, recordEnding, taleMeta } from "@/content/tales";
import {
  allowed,
  apply,
  begin,
  settle,
  type Choice,
  type State,
  type Tale,
} from "@/content/tales/types";

export const Route = createFileRoute("/stories/$slug")({
  loader: async ({ params }) => {
    const tale = await loadTale(params.slug);
    if (!tale) throw notFound();
    return { tale };
  },
  head: ({ params }) => {
    const meta = taleMeta(params.slug);
    if (!meta)
      return {
        meta: [{ title: "Story not found — Srinivas M" }, { name: "robots", content: "noindex" }],
      };
    const title = `${meta.title} — an interactive story by Srinivas M`;
    return {
      meta: [
        { title },
        { name: "description", content: meta.hook },
        { property: "og:title", content: title },
        { property: "og:description", content: meta.hook },
        { property: "og:type", content: "article" },
        { name: "twitter:title", content: title },
        { name: "twitter:description", content: meta.hook },
      ],
      links: [canonical(`/stories/${meta.slug}`)],
    };
  },
  notFoundComponent: () => (
    <section
      data-act="noir"
      className="act-noir grid min-h-svh place-items-center px-5 text-center"
    >
      <div>
        <h1 className="display-md text-foreground">That story isn't on the shelf</h1>
        <Link
          to="/stories"
          className="mt-6 inline-block font-semibold text-foreground underline underline-offset-4"
        >
          See the ones that are
        </Link>
      </div>
    </section>
  ),
  component: Reader,
});

type Step = { scene: string; state: State };

function Reader() {
  const { tale } = Route.useLoaderData() as { tale: Tale };
  // A new story starts from its first page, not from the last one's state.
  return <Pages key={tale.slug} tale={tale} />;
}

function Pages({ tale }: { tale: Tale }) {
  const [path, setPath] = useState<Step[]>(() => [{ scene: tale.start, state: begin(tale) }]);
  const [found, setFound] = useState<string[]>([]);
  const headRef = useRef<HTMLDivElement>(null);
  const here = path.at(-1)!;
  const scene = tale.scenes[here.scene]!;
  const ending = scene.ending;

  const choose = useCallback(
    (c: Choice) => {
      setPath((p) => {
        const state = apply(tale, p.at(-1)!.state, c.add);
        return [...p, { scene: settle(tale, c.to, state), state }];
      });
    },
    [tale],
  );

  useEffect(() => {
    if (ending) setFound(recordEnding(tale.slug, ending.id));
  }, [ending, tale.slug]);

  // Turning the page: back to the top, and focus there for screen readers.
  const pages = path.length;
  useEffect(() => {
    if (pages === 1) return;
    window.scrollTo({ top: 0, behavior: "instant" });
    headRef.current?.focus({ preventScroll: true });
  }, [pages]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const c = scene.choices?.[Number(e.key) - 1];
      if (c && allowed(c, here.state)) choose(c);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [scene, here.state, choose]);

  const next =
    TALE_INDEX[(TALE_INDEX.findIndex((t) => t.slug === tale.slug) + 1) % TALE_INDEX.length]!;
  const quiet =
    "inline-flex min-h-11 items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground";

  return (
    <article data-act="noir" className="act-noir relative min-h-svh">
      <div className="relative h-[38svh] min-h-[240px] overflow-hidden sm:h-[46svh]">
        <TaleArt
          key={scene.mood}
          art={tale.art}
          mood={scene.mood}
          className="absolute inset-0 h-full w-full animate-fade-in"
        />
        {/* Keeps the site menu readable over a bright sky. */}
        <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-background/85 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-background to-transparent" />
      </div>

      <div className="mx-auto max-w-[42rem] px-5 pb-24 sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1">
          <Link to="/stories" className={quiet}>
            <ArrowLeft className="h-4 w-4" /> All stories
          </Link>
          {path.length > 1 ? (
            <button type="button" onClick={() => setPath((p) => p.slice(0, -1))} className={quiet}>
              <Undo2 className="h-4 w-4" /> Back one page
            </button>
          ) : null}
        </div>

        <div ref={headRef} tabIndex={-1} className="mt-5 outline-none" aria-live="polite">
          {path.length === 1 ? (
            <h1 className="font-display text-[clamp(2.1rem,6vw,3.4rem)] font-semibold leading-[1.04] tracking-[-0.035em] text-foreground">
              {tale.title}
            </h1>
          ) : (
            <h1 className="sr-only">{tale.title}</h1>
          )}
          {ending ? (
            <h2 className="font-display text-[clamp(1.9rem,5vw,2.9rem)] font-semibold leading-[1.06] tracking-[-0.03em] text-foreground">
              {ending.title}
            </h2>
          ) : null}
          <div
            key={here.scene}
            className="tale-page mt-6 space-y-5 text-[1.3rem] leading-[1.6] text-foreground/95"
          >
            {scene.text.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        </div>

        {ending ? (
          <div className="mt-10 border-t border-border pt-7">
            <p className="text-[17px] leading-relaxed text-muted-foreground">{ending.note}</p>
            <p className="mt-3 text-[17px] text-foreground">
              You have found {found.length || 1} of {tale.endings} endings.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => setPath([{ scene: tale.start, state: begin(tale) }])}
                className="inline-flex min-h-12 items-center gap-2 rounded-full bg-foreground px-6 font-semibold text-background transition-transform active:scale-[0.98]"
              >
                <RotateCcw className="h-4 w-4" /> Start again
              </button>
              <Link
                to="/stories/$slug"
                params={{ slug: next.slug }}
                className="inline-flex min-h-12 items-center rounded-full border border-border px-6 font-semibold text-foreground transition-colors hover:border-foreground"
              >
                Next: {next.title}
              </Link>
            </div>
          </div>
        ) : (
          <ol className="mt-9 grid gap-2.5">
            {(scene.choices ?? []).map((c, i) => {
              const ok = allowed(c, here.state);
              return (
                <li key={c.say}>
                  <button
                    type="button"
                    disabled={!ok}
                    onClick={() => choose(c)}
                    className="flex min-h-14 w-full items-baseline gap-4 rounded-lg border border-border bg-card px-5 py-4 text-left text-[17px] leading-snug text-foreground transition-colors enabled:hover:border-foreground enabled:active:scale-[0.995] disabled:border-dashed disabled:bg-transparent disabled:text-muted-foreground"
                  >
                    {ok ? (
                      <span
                        aria-hidden
                        className="w-4 shrink-0 text-sm font-semibold tabular-nums text-accent"
                      >
                        {i + 1}
                      </span>
                    ) : (
                      <Lock aria-hidden className="h-4 w-4 shrink-0 self-center" />
                    )}
                    {ok ? c.say : c.locked}
                  </button>
                </li>
              );
            })}
          </ol>
        )}

        <dl className="mt-10 flex flex-wrap gap-x-10 gap-y-4">
          {tale.meters.map((m) => {
            const v = here.state[m.id] ?? 0;
            return (
              <div key={m.id}>
                <dt className="text-sm text-muted-foreground">{m.label}</dt>
                <dd className="mt-2 flex gap-1" aria-label={`${v} of ${m.max}`}>
                  {Array.from({ length: m.max }, (_, i) => (
                    <span
                      key={i}
                      className={`h-2 w-6 rounded-full transition-colors duration-500 ${i < v ? "bg-accent" : "bg-secondary"}`}
                    />
                  ))}
                </dd>
              </div>
            );
          })}
        </dl>
      </div>
    </article>
  );
}
