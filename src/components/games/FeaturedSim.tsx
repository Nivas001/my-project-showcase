import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

/**
 * The big games do not fit in the cabinet: they are full-screen, have their
 * own HUD and want both hands on a phone. So instead of a cartridge each one
 * gets a poster above the cabinet that opens it on its own page.
 */
const SIMS = [
  {
    to: "/play/sunny-acres",
    title: "Sunny Acres",
    image: "/media/arcade/sunny-acres.jpg",
    alt: "Sunny Acres: a low-poly farm with a red barn, rows of sunflowers, tomatoes and pumpkins, hens by their coop and a striped market stall",
    body: "Plant, water and pick. Fill orders for the neighbours, chase off crows, keep hens and bees, and grow your way to the county fair. Your farm is saved for next time.",
    action: "Start farming",
  },
  {
    to: "/play/ship-it",
    title: "Ship It Inc.",
    image: "/media/arcade/ship-it.jpg",
    alt: "Ship It Inc.: a low-poly garage office with design and frontend desks, a server rack with a launch pad, and clients queueing at reception",
    body: "Run a dev agency out of a garage. Carry briefs from desk to desk, launch finished sites by rocket, and spend what clients pay on upgrades.",
    action: "Open the garage",
  },
] as const;

export function FeaturedSim() {
  return (
    <div className="grid gap-5 md:grid-cols-2">
      {SIMS.map((sim) => (
        <Link
          key={sim.to}
          to={sim.to}
          data-cursor="Play"
          className="group flex flex-col overflow-hidden rounded-xl border border-border bg-card transition-colors hover:border-foreground/50"
        >
          <div className="aspect-[16/10] overflow-hidden">
            <img
              src={sim.image}
              alt={sim.alt}
              width={1600}
              height={1000}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04] motion-reduce:transition-none"
            />
          </div>
          <div className="flex flex-1 flex-col p-6">
            <h2 className="font-display text-[clamp(1.6rem,3vw,2.1rem)] font-bold leading-none tracking-tight text-foreground">
              {sim.title}
            </h2>
            <p className="mt-3 flex-1 text-[15px] leading-relaxed text-muted-foreground">
              {sim.body}
            </p>
            <span className="mt-5 inline-flex items-center gap-2 font-semibold text-foreground">
              {sim.action}
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </span>
          </div>
        </Link>
      ))}
    </div>
  );
}
