import { useState } from "react";
import { Check, Copy } from "lucide-react";
import type { ProjectLook as Look } from "@/content/project-looks";

/** Black or white, whichever reads better on the colour (WCAG luminance). */
function inkOn(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.18 ? "#000000" : "#ffffff";
}

/**
 * A project's colours, type and the rules behind them. Every swatch copies its
 * hex when pressed.
 */
export function ProjectLook({ look }: { look: Look }) {
  const [copied, setCopied] = useState<string | null>(null);

  const copy = async (hex: string) => {
    try {
      await navigator.clipboard.writeText(hex);
      setCopied(hex);
      window.setTimeout(() => setCopied((c) => (c === hex ? null : c)), 1400);
    } catch {
      /* Clipboard blocked: the value is printed on the swatch anyway. */
    }
  };

  return (
    <div>
      <p className="max-w-2xl text-[17px] leading-relaxed text-foreground">{look.idea}</p>

      <ul className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {look.colors.map((c) => {
          const ink = inkOn(c.hex);
          const Icon = copied === c.hex ? Check : Copy;
          return (
            <li key={c.hex}>
              <button
                type="button"
                onClick={() => void copy(c.hex)}
                aria-label={`Copy ${c.name}, ${c.hex}`}
                className="group flex h-28 w-full flex-col justify-between rounded-lg border border-border/40 p-3.5 text-left transition-transform active:scale-[0.98] sm:h-32"
                style={{ background: c.hex, color: ink }}
              >
                <span className="flex w-full items-start justify-between gap-2 text-[15px] font-semibold leading-tight">
                  {c.name}
                  <Icon className="h-4 w-4 shrink-0 opacity-70 group-hover:opacity-100" />
                </span>
                <span className="text-[13px] font-medium tabular-nums">
                  {copied === c.hex ? "Copied" : c.hex}
                </span>
              </button>
              <p className="mt-2 text-[13px] leading-snug text-muted-foreground">{c.use}</p>
            </li>
          );
        })}
      </ul>

      {look.dark ? (
        <div className="mt-7">
          <h3 className="text-sm font-semibold text-foreground">After dark</h3>
          <div className="mt-3 grid grid-cols-2 overflow-hidden rounded-lg border border-border/40 sm:grid-cols-4">
            {look.dark.map((c) => (
              <div
                key={c.hex}
                className="px-3 py-4"
                style={{ background: c.hex, color: inkOn(c.hex) }}
              >
                <p className="text-[13px] font-semibold leading-tight">{c.name}</p>
                <p className="mt-0.5 text-xs tabular-nums">{c.hex}</p>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {look.type.length > 0 ? (
        <dl className="mt-9 divide-y divide-border/30 border-y border-border/30">
          {look.type.map((t) => (
            <div
              key={t.family}
              className="grid gap-1 py-5 sm:grid-cols-[11rem_1fr] sm:items-baseline sm:gap-6"
            >
              <dt>
                <span className="block text-sm font-semibold text-foreground">{t.family}</span>
                <span className="text-[13px] text-muted-foreground">{t.use}</span>
              </dt>
              <dd
                className="text-balance text-[clamp(1.5rem,3.4vw,2.35rem)] leading-tight text-foreground"
                style={{
                  fontFamily: t.css,
                  fontWeight: t.family === "Bricolage Grotesque" ? 700 : 400,
                }}
              >
                {t.sample}
              </dd>
            </div>
          ))}
        </dl>
      ) : null}

      <ul className="mt-7 max-w-2xl list-disc space-y-2.5 pl-5 text-[15px] leading-relaxed text-muted-foreground marker:text-hog-red">
        {look.rules.map((r) => (
          <li key={r}>{r}</li>
        ))}
      </ul>
    </div>
  );
}
