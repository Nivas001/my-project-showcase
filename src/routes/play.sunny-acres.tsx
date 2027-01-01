import { createFileRoute } from "@tanstack/react-router";
import { canonical } from "@/lib/site";
import { ArcadeAudioProvider } from "@/lib/arcade/use-arcade-audio";
import { SunnyAcres } from "@/components/sim/acres/SunnyAcres";

const TITLE = "Sunny Acres — Srinivas M";
const DESCRIPTION =
  "A cosy 3D farming game in the browser. Plant, water and pick five crops, fill orders for the neighbours, keep hens, chase off crows and win the county fair.";

export const Route = createFileRoute("/play/sunny-acres")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:image", content: "https://nivas.tech/media/arcade/sunny-acres.jpg" },
      { name: "twitter:title", content: TITLE },
      { name: "twitter:description", content: DESCRIPTION },
    ],
    links: [
      canonical("/play/sunny-acres"),
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600;700&display=swap",
      },
    ],
  }),
  component: () => (
    <ArcadeAudioProvider>
      <SunnyAcres />
    </ArcadeAudioProvider>
  ),
});
