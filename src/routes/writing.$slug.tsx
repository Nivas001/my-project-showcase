import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { canonical, site } from "@/lib/site";
import { jsonLd, PERSON_ID, WEBSITE_ID } from "@/lib/seo";
import { Figure } from "@/components/writing/Figures";
import { ARTICLES, articleBySlug, type Block } from "@/content/writing";

export const Route = createFileRoute("/writing/$slug")({
  loader: ({ params }) => {
    const article = articleBySlug(params.slug);
    if (!article) throw notFound();
    return { article };
  },
  head: ({ loaderData }) => {
    const a = loaderData?.article;
    if (!a)
      return {
        meta: [{ title: "Article not found — Srinivas M" }, { name: "robots", content: "noindex" }],
      };
    const title = `${a.title} — Srinivas M`;
    const path = `/writing/${a.slug}`;
    return {
      meta: [
        { title },
        { name: "description", content: a.summary },
        { property: "og:title", content: title },
        { property: "og:description", content: a.summary },
        { property: "og:type", content: "article" },
        { name: "twitter:title", content: title },
        { name: "twitter:description", content: a.summary },
      ],
      links: [canonical(path)],
      scripts: [
        jsonLd({
          "@type": "Article",
          "@id": `${site.url}${path}#article`,
          url: `${site.url}${path}`,
          headline: a.title,
          description: a.summary,
          datePublished: a.date,
          author: { "@id": PERSON_ID },
          isPartOf: { "@id": WEBSITE_ID },
        }),
      ],
    };
  },
  notFoundComponent: () => (
    <section
      data-act="noir"
      className="act-noir grid min-h-svh place-items-center px-5 text-center"
    >
      <div>
        <h1 className="display-md text-foreground">No article by that name</h1>
        <Link
          to="/writing"
          className="mt-6 inline-block font-semibold text-foreground underline underline-offset-4"
        >
          See all of them
        </Link>
      </div>
    </section>
  ),
  component: ArticlePage,
});

function Body({ block }: { block: Block }) {
  if ("p" in block) return <p>{block.p}</p>;
  if ("h" in block)
    return (
      <h2 className="!mt-12 font-display text-[1.65rem] font-semibold leading-tight tracking-[-0.025em] text-foreground">
        {block.h}
      </h2>
    );
  if ("list" in block)
    return (
      <ul className="list-disc space-y-3 pl-5 marker:text-hog-red">
        {block.list.map((l) => (
          <li key={l}>{l}</li>
        ))}
      </ul>
    );
  return (
    <figure className="!my-9">
      {"code" in block ? (
        <pre className="overflow-x-auto rounded-xl border border-border bg-card p-5 font-mono text-[13.5px] leading-relaxed text-foreground">
          <code>{block.code}</code>
        </pre>
      ) : (
        <Figure id={block.figure} />
      )}
      {block.caption ? (
        <figcaption className="mt-3 text-sm leading-relaxed text-muted-foreground">
          {block.caption}
        </figcaption>
      ) : null}
    </figure>
  );
}

function ArticlePage() {
  const { article: a } = Route.useLoaderData();
  const next = ARTICLES[(ARTICLES.findIndex((x) => x.slug === a.slug) + 1) % ARTICLES.length]!;
  return (
    <article data-act="noir" className="act-noir relative">
      <div className="mx-auto max-w-[44rem] px-5 pb-24 pt-28 sm:px-8 sm:pb-32 sm:pt-36">
        <Link
          to="/writing"
          className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" /> Writing
        </Link>
        <h1 className="mt-5 text-balance font-display text-[clamp(2.2rem,6vw,3.6rem)] font-semibold leading-[1.04] tracking-[-0.038em] text-foreground">
          {a.title}
        </h1>
        <p className="mt-5 text-xl leading-relaxed text-muted-foreground">{a.summary}</p>
        <div key={a.slug} className="mt-10 space-y-5 text-[18px] leading-[1.7] text-foreground/90">
          {a.blocks.map((b, i) => (
            <Body key={i} block={b} />
          ))}
        </div>
        <nav
          className="mt-16 grid gap-3 border-t border-border pt-8 sm:grid-cols-2"
          aria-label="Keep going"
        >
          {a.project.slug ? (
            <Link
              to="/projects/$slug"
              params={{ slug: a.project.slug }}
              className="rounded-xl border border-border p-5 transition-colors hover:border-foreground"
            >
              <span className="block text-sm text-muted-foreground">The project</span>
              <span className="mt-1 block text-lg font-semibold text-foreground">
                {a.project.label}
              </span>
            </Link>
          ) : (
            <Link
              to="/play/sunny-acres"
              className="rounded-xl border border-border p-5 transition-colors hover:border-foreground"
            >
              <span className="block text-sm text-muted-foreground">Play it yourself</span>
              <span className="mt-1 block text-lg font-semibold text-foreground">
                {a.project.label}
              </span>
            </Link>
          )}
          <Link
            to="/writing/$slug"
            params={{ slug: next.slug }}
            className="group rounded-xl border border-border p-5 transition-colors hover:border-foreground"
          >
            <span className="block text-sm text-muted-foreground">Read next</span>
            <span className="mt-1 flex items-center gap-2 text-lg font-semibold text-foreground">
              {next.title}
              <ArrowRight className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-1" />
            </span>
          </Link>
        </nav>
      </div>
    </article>
  );
}
