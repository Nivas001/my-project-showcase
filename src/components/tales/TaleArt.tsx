import type { Mood, Tale } from "@/content/tales/types";

/* ==========================================================================
 * TALE ART
 *
 * One drawn scene per story, lit differently by the mood of the page you are
 * on. Flat shapes on purpose: the prose does the detail, this does the light.
 * ======================================================================== */

type Light = {
  sky: [string, string];
  far: string;
  mid: string;
  near: string;
  glow: string;
  lamp: number;
};

const LIGHT: Record<Mood, Light> = {
  dawn: {
    sky: ["#f7b68f", "#fbe3c0"],
    far: "#c99a92",
    mid: "#8d6b78",
    near: "#4a3a4c",
    glow: "#fff2cf",
    lamp: 0.35,
  },
  day: {
    sky: ["#8fd0e6", "#e6f3e2"],
    far: "#a9cfa6",
    mid: "#5f9c72",
    near: "#2f5c4a",
    glow: "#fff8df",
    lamp: 0,
  },
  dusk: {
    sky: ["#6d5a9c", "#f59a6b"],
    far: "#9a6a8e",
    mid: "#5f4674",
    near: "#2f2547",
    glow: "#ffd58a",
    lamp: 0.75,
  },
  night: {
    sky: ["#131c3c", "#34457a"],
    far: "#2c3a68",
    mid: "#1f2a50",
    near: "#101733",
    glow: "#ffd98a",
    lamp: 1,
  },
  rain: {
    sky: ["#3c5266", "#7d97a3"],
    far: "#587082",
    mid: "#3d5364",
    near: "#213340",
    glow: "#ffdf9a",
    lamp: 0.9,
  },
};

export function TaleArt({
  art,
  mood,
  className,
}: {
  art: Tale["art"];
  mood: Mood;
  className?: string;
}) {
  const l = LIGHT[mood];
  const id = `${art}-${mood}`;
  return (
    <svg
      viewBox="0 0 800 420"
      preserveAspectRatio={art === "kolam" ? "xMidYMax slice" : "xMidYMid slice"}
      aria-hidden
      className={className}
    >
      <defs>
        <linearGradient id={`sky-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={l.sky[0]} />
          <stop offset="1" stopColor={l.sky[1]} />
        </linearGradient>
        <radialGradient id={`lamp-${id}`}>
          <stop offset="0" stopColor={l.glow} stopOpacity="0.85" />
          <stop offset="1" stopColor={l.glow} stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="800" height="420" fill={`url(#sky-${id})`} />
      {mood === "night"
        ? [60, 150, 236, 318, 430, 520, 610, 700, 752].map((x, i) => (
            <circle
              key={x}
              cx={x}
              cy={28 + ((i * 47) % 95)}
              r={i % 3 ? 1.5 : 2.3}
              fill="#fff"
              opacity="0.85"
            />
          ))
        : null}
      {mood !== "rain" ? (
        <circle
          cx={mood === "dusk" ? 612 : 640}
          cy={mood === "dusk" ? 214 : mood === "dawn" ? 196 : 84}
          r="38"
          fill={l.glow}
          opacity="0.95"
        />
      ) : null}
      {art === "kolam" ? (
        <Kolam l={l} id={id} />
      ) : art === "desk" ? (
        <Bakery l={l} id={id} />
      ) : art === "bus" ? (
        <Bus l={l} id={id} />
      ) : (
        <Mango l={l} id={id} />
      )}
      {mood === "rain" ? (
        <g stroke="#e3f0f5" strokeWidth="1.6" opacity="0.5" className="tale-rain">
          {Array.from({ length: 64 }, (_, i) => {
            const x = (i * 137) % 860;
            const y = ((i * 89) % 480) - 30;
            return <path key={i} d={`M${x} ${y}l-9 30`} />;
          })}
        </g>
      ) : null}
    </svg>
  );
}

const Lamp = ({ x, y, r, l, id }: { x: number; y: number; r: number; l: Light; id: string }) => (
  <circle cx={x} cy={y} r={r} fill={`url(#lamp-${id})`} opacity={l.lamp} />
);

/** The street before sunrise: a gopuram, two doorways, and the dots. */
function Kolam({ l, id }: { l: Light; id: string }) {
  const lit = l.lamp > 0.3 ? l.glow : "#5b4a3c";
  const dots = [7, 6, 5, 4, 3, 2, 1].flatMap((n, k) =>
    (k ? [-k, k] : [0]).flatMap((row) =>
      Array.from({ length: n }, (_, i) => ({
        x: 400 + (i - (n - 1) / 2) * 42,
        y: 346 + row * 10.5,
      })),
    ),
  );
  return (
    <g>
      <g fill={l.far}>
        <path d="M322 232 342 92h116l20 140z" />
        {[0, 1, 2, 3].map((i) => (
          <path
            key={i}
            d={`M${318 + i * 5} ${218 - i * 34}h${164 - i * 10}v8h-${164 - i * 10}z`}
            opacity="0.75"
          />
        ))}
        <path d="M350 92c8-26 92-26 100 0z" />
        {[366, 383, 400, 417, 434].map((x) => (
          <path key={x} d={`M${x - 3} 74h6l-3-18z`} />
        ))}
      </g>
      <path d="M0 128h232v146H0z" fill="#c9785a" />
      <path d="M568 118h232v156H568z" fill="#5f93a3" />
      <path d="M0 116h246v14H0zM554 106h246v14H554z" fill={l.near} opacity="0.75" />
      {[
        [110, 158],
        [622, 150],
      ].map(([x, y]) => (
        <g key={x}>
          <rect x={x} y={y} width="62" height="116" fill="#6a432b" />
          <rect x={x! + 7} y={y! + 8} width="48" height="108" fill={lit} />
          <path
            d={`M${x! - 6} ${y! - 6}h74c-8 16-22 10-30 18-8-2-14 2-20-4-8 2-18-4-24-14z`}
            fill="#4f9a55"
          />
        </g>
      ))}
      <g fill={l.near}>
        <path d="M128 274c-2-34 0-52 12-60 14 8 16 28 14 60z" />
        <circle cx="140" cy="205" r="9" />
      </g>
      <path d="M0 274h800v146H0z" fill={l.near} />
      <path d="M0 274h800v8H0z" fill={l.mid} />
      <Lamp x={141} y={226} r={150} l={l} id={id} />
      <Lamp x={653} y={216} r={150} l={l} id={id} />
      <g fill="none" stroke="#fffaf0" strokeWidth="2.2" opacity="0.95">
        {dots.map((d, i) => (
          <ellipse key={i} cx={d.x} cy={d.y} rx="19" ry="8.600" opacity={i % 2 ? 0.9 : 0.6} />
        ))}
      </g>
      <g fill="#fff">
        {dots.map((d, i) => (
          <ellipse key={i} cx={d.x} cy={d.y} rx="3.200" ry="2" />
        ))}
      </g>
      <g fill={l.mid}>
        <path d="M676 318c-4-20 8-32 30-32h48c20 0 28 12 26 34l4 44h-9l-6-34h-58l-5 34h-9z" />
        <path d="M682 300c-14-8-34-8-40 4-2 10 8 18 20 18 10 0 18-8 20-22z" />
        <path d="m652 300-8-14M664 298l2-15" stroke={l.mid} strokeWidth="5" strokeLinecap="round" />
      </g>
    </g>
  );
}

/** A street of old Pondicherry fronts, with the bakery open in the middle. */
function Bakery({ l, id }: { l: Light; id: string }) {
  const lit = l.lamp > 0.3 ? l.glow : "#43565c";
  return (
    <g>
      <path d="M0 214h800v206H0z" fill={l.far} />
      <g fill={l.mid}>
        <path d="M0 132h132v230H0z" />
        <path d="M664 120h136v242H664z" />
      </g>
      <path d="M132 104h178v258H132z" fill="#d8a63f" />
      <path d="M490 116h174v246H490z" fill="#c8674c" />
      <path d="M310 82h180v280H310z" fill="#f3ead6" />
      <path
        d="M302 74h196v14H302zM124 96h194v11H124zM482 108h190v11H482z"
        fill="#fff"
        opacity="0.92"
      />
      {[160, 232, 516, 588].map((x, i) => (
        <g key={x}>
          <rect
            x={x}
            y={i < 2 ? 132 : 144}
            width="44"
            height="66"
            rx="22"
            fill={i % 2 ? lit : "#43565c"}
          />
          <path
            d={`M${x - 11} ${i < 2 ? 138 : 150}h10v56h-10zM${x + 45} ${i < 2 ? 138 : 150}h10v56h-10z`}
            fill="#3f7f86"
          />
        </g>
      ))}
      {[336, 420].map((x) => (
        <rect key={x} x={x} y="112" width="44" height="58" rx="3" fill={lit} />
      ))}
      <path d="M322 196h156v22H322z" fill="#7a3b2e" />
      <text
        x="400"
        y="212"
        textAnchor="middle"
        fontSize="14"
        fontWeight="700"
        fill="#fff5dd"
        letterSpacing="2"
      >
        FERNANDES
      </text>
      {Array.from({ length: 6 }, (_, i) => (
        <path
          key={i}
          d={`M${316 + i * 28} 220h28l4 30h-36z`}
          fill={i % 2 ? "#fff5dd" : "#d9513c"}
        />
      ))}
      <rect x="326" y="252" width="94" height="110" fill={l.lamp > 0.3 ? l.glow : "#ffe6ae"} />
      <rect x="430" y="252" width="44" height="110" fill="#7a3b2e" />
      <g fill="#a95f33">
        <rect x="326" y="306" width="94" height="6" />
        <ellipse cx="346" cy="299" rx="13" ry="7" />
        <ellipse cx="374" cy="299" rx="11" ry="7" />
        <path d="M391 305v-15h20v15z" fill="#fff" />
        <circle cx="401" cy="286" r="4" fill="#d9513c" />
      </g>
      <Lamp x={380} y={300} r={170} l={l} id={id} />
      <path d="M0 362h800v58H0z" fill={l.near} />
      <g fill="none" stroke={l.sky[1]} strokeWidth="4" opacity="0.9">
        <circle cx="566" cy="366" r="21" />
        <circle cx="630" cy="366" r="21" />
        <path d="m566 366 20-34h34l10 34M586 332l14 34 20-34M618 332l-4-13h14M580 328h14" />
      </g>
      <path
        d="M40 362c-4-66 18-116 60-140-10 50-20 92-14 140zM700 362c10-50 30-84 66-96-8 34-20 62-18 96z"
        fill={l.near}
      />
    </g>
  );
}

/** The 10:40, its lit windows, palms, and the road turning into a river. */
function Bus({ l, id }: { l: Light; id: string }) {
  return (
    <g>
      <path d="M0 250c90-34 180-14 270-30s190-22 290 2 160 4 240 16v182H0z" fill={l.far} />
      <g fill={l.mid}>
        {[70, 690, 748].map((x, i) => (
          <g key={x} transform={`translate(${x} ${130 + i * 14})`}>
            <path d="M-3 0c4 70 0 130-6 180h16C6 130 6 60 3 0z" />
            <path d="M0 2c-30-26-60-18-78 8 30-12 52-10 78-8zM0 2c30-26 60-18 78 8-30-12-52-10-78-8zM0 2C-14-34-44-44-70-34 -40-28-18-16 0 2zM0 2c14-36 44-46 70-36C40-28 18-16 0 2z" />
          </g>
        ))}
      </g>
      <path d="M0 332h800v88H0z" fill={l.near} />
      <g>
        <path d="M206 166c0-16 10-26 26-26h340c18 0 28 8 32 24l12 92v76H206z" fill="#3f8a7a" />
        <path d="M206 262h410v20H206z" fill="#f2e6c4" />
        <path d="M206 140h380v10H206z" fill="#2c6659" opacity="0.7" />
        {[0, 1, 2, 3, 4].map((i) => (
          <rect key={i} x={226 + i * 62} y="170" width="50" height="64" rx="5" fill={l.glow} />
        ))}
        <path d="M540 170h48l10 70h-58z" fill={l.glow} opacity="0.75" />
        <g fill={l.near}>
          <path d="M240 234v-22a13 13 0 0 1 26 0v22zM490 234v-20a12 12 0 0 1 24 0v20z" />
          <circle cx="253" cy="196" r="8" />
          <circle cx="502" cy="198" r="8" />
        </g>
        <g>
          <rect x="368" y="211" width="26" height="23" rx="3" fill="#aeb9c0" />
          <path
            d="M368 222h26M374 211c0-9 14-9 14 0"
            stroke="#5c6a73"
            strokeWidth="2"
            fill="none"
          />
        </g>
        <rect x="226" y="290" width="52" height="16" rx="3" fill="#f2e6c4" />
        <text x="252" y="302.500" textAnchor="middle" fontSize="11" fontWeight="700" fill="#213340">
          10:40
        </text>
        <circle cx="608" cy="296" r="9" fill={l.glow} />
      </g>
      <path d="M616 288 800 262v92l-184-50z" fill={l.glow} opacity={0.14 + l.lamp * 0.2} />
      <Lamp x={400} y={204} r={230} l={l} id={id} />
      {[286, 540].map((x) => (
        <g key={x}>
          <circle cx={x} cy="332" r="28" fill="#15191d" />
          <circle cx={x} cy="332" r="12" fill="#8b979e" />
        </g>
      ))}
      <path
        d="M0 348c60-8 120 8 190 2s130-10 210-2 150 8 220 0 120-4 180 2v70H0z"
        fill={l.mid}
        opacity="0.94"
      />
      <g stroke={l.glow} strokeWidth="3" strokeLinecap="round" opacity="0.5">
        <path d="M240 372h60M330 384h90M450 370h46M540 390h70M130 392h50M640 376h60" />
      </g>
    </g>
  );
}

/** The wall, the tree, the chair, and the hat. */
function Mango({ l, id }: { l: Light; id: string }) {
  const fruit = [
    [452, 150],
    [506, 190],
    [560, 138],
    [610, 182],
    [660, 148],
    [420, 196],
    [588, 222],
    [520, 112],
    [690, 196],
    [476, 224],
  ] as const;
  return (
    <g>
      <path d="M0 262h800v158H0z" fill={l.far} />
      <g>
        <path d="M0 196 90 138l92 58v106H0z" fill={l.mid} />
        <path d="M-6 200 90 136l98 64-8 9-90-58L2 210z" fill="#b5533b" />
        <rect
          x="68"
          y="214"
          width="42"
          height="42"
          rx="3"
          fill={l.lamp > 0.3 ? l.glow : "#43565c"}
        />
      </g>
      <path d="M0 300h800v120H0z" fill={l.near} opacity="0.55" />
      <path d="M548 352c12-60 10-110-6-160l34 4c2 50 10 98 34 156z" fill="#5b3b2c" />
      <path
        d="M556 250c-20-26-46-36-74-38l4-12c34 2 60 14 80 36zM584 240c16-30 40-44 66-48l-4-11c-34 4-58 22-72 46z"
        fill="#5b3b2c"
      />
      <g fill="#2f7a4a">
        <circle cx="452" cy="176" r="66" />
        <circle cx="540" cy="126" r="84" />
        <circle cx="634" cy="146" r="78" />
        <circle cx="690" cy="190" r="56" />
      </g>
      <g fill="#43995c">
        <circle cx="438" cy="156" r="40" />
        <circle cx="530" cy="98" r="52" />
        <circle cx="632" cy="116" r="46" />
      </g>
      {fruit.map(([x, y], i) => (
        <g key={x}>
          <path d={`M${x} ${y - 20}v10`} stroke="#274a33" strokeWidth="2" />
          <path
            d={`M${x} ${y - 11}c12 0 15 12 11 21s-15 11-20 4-5-25 9-25z`}
            fill={i % 3 ? "#ffb52e" : "#ff8f3a"}
          />
          <text
            x={x}
            y={y + 6}
            textAnchor="middle"
            fontSize="8.500"
            fontWeight="700"
            fill="#5a3200"
          >
            {[14, 7, 22, 31, 9, 3, 18, 26, 12, 5][i]}
          </text>
        </g>
      ))}
      <g>
        <path d="M330 312h76l-8 44h-60z" fill="#8a5a3a" />
        <path d="M322 268h14l10 88h-10zM396 306h22v8h-22z" fill="#6a432b" />
        <path d="M342 318c-2-30 8-42 26-42s28 12 28 42z" fill="#d8ccb2" />
        <circle cx="362" cy="268" r="15" fill="#a9714b" />
        <ellipse cx="362" cy="260" rx="28" ry="7" fill="#efd9a0" />
        <path d="M347 259c0-18 30-18 30 0z" fill="#efd9a0" />
        <circle cx="402" cy="316" r="4" fill="#f4f4f4" />
      </g>
      <path d="M0 352h800v68H0z" fill="#cf9f74" />
      <path d="M0 346h800v11H0z" fill="#e6bd92" />
      <g fill="#8fd6c6" opacity="0.8">
        {[40, 120, 214, 300, 420, 512, 606, 716].map((x) => (
          <path key={x} d={`m${x} 346 7-12 6 12z`} />
        ))}
      </g>
      <g stroke="#b5825a" strokeWidth="2" opacity="0.8">
        <path d="M0 384h800M90 357v27M250 357v27M410 357v27M570 357v27M730 357v27M170 384v36M330 384v36M490 384v36M650 384v36" />
      </g>
      <g fill="#2b2230">
        <circle cx="228" cy="336" r="14" />
        <path d="M214 333c2-18 27-18 28 0z" />
        <circle cx="272" cy="340" r="12" />
        <path
          d="M284 334c9 2 12 10 9 18M260 334c-9 2-12 10-9 18"
          stroke="#2b2230"
          strokeWidth="5"
          fill="none"
        />
      </g>
      <Lamp x={90} y={236} r={120} l={l} id={id} />
    </g>
  );
}
