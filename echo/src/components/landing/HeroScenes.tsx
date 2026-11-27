/**
 * Original editorial illustrations for the hero, drawn as SVG so they stay
 * crisp at any size, weigh little, and carry no licensing questions.
 * Each fills its container (preserveAspectRatio slice).
 */

const Grain = ({ id }: { id: string }) => (
  <>
    <filter id={id} x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" stitchTiles="stitch" />
      <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.55 0" />
    </filter>
  </>
);

function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function FoodScene() {
  const r = rng(7);
  const grains = Array.from({ length: 70 }, () => {
    const a = r() * Math.PI * 2;
    const d = 40 + r() * 120;
    return { x: +(905 + Math.cos(a) * d * 1.2).toFixed(1), y: +(560 + Math.sin(a) * d * 0.7).toFixed(1), rot: +(r() * 180).toFixed(1) };
  });
  const spilled = Array.from({ length: 26 }, () => ({ x: +(560 + r() * 230).toFixed(1), y: +(690 + r() * 140).toFixed(1), rot: +(r() * 180).toFixed(1) }));
  return (
    <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" className="h-full w-full" role="img" aria-label="Illustration: a steel thali seen from above, with dal, sabzi, raita, rice and a folded roti. Rice grains have spilled off the plate onto the table.">
      <defs>
        <radialGradient id="f-bg" cx="70%" cy="40%" r="90%">
          <stop offset="0" stopColor="#9c5434" />
          <stop offset="0.55" stopColor="#5b2c19" />
          <stop offset="1" stopColor="#2a140c" />
        </radialGradient>
        <radialGradient id="f-steel" cx="40%" cy="35%" r="75%">
          <stop offset="0" stopColor="#f4f2ee" />
          <stop offset="0.5" stopColor="#cfccc4" />
          <stop offset="1" stopColor="#8f8a80" />
        </radialGradient>
        <radialGradient id="f-katori" cx="35%" cy="30%" r="80%">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#a19c92" />
        </radialGradient>
        <radialGradient id="f-dal" cx="40%" cy="35%" r="70%">
          <stop offset="0" stopColor="#f4c55a" />
          <stop offset="1" stopColor="#c8861f" />
        </radialGradient>
        <radialGradient id="f-sabzi" cx="40%" cy="35%" r="70%">
          <stop offset="0" stopColor="#9db454" />
          <stop offset="1" stopColor="#4f6b24" />
        </radialGradient>
        <radialGradient id="f-raita" cx="40%" cy="35%" r="70%">
          <stop offset="0" stopColor="#fffaf0" />
          <stop offset="1" stopColor="#ddd3bf" />
        </radialGradient>
        <radialGradient id="f-roti" cx="45%" cy="40%" r="70%">
          <stop offset="0" stopColor="#e9c48d" />
          <stop offset="1" stopColor="#b9864b" />
        </radialGradient>
        <radialGradient id="f-light" cx="20%" cy="10%" r="70%">
          <stop offset="0" stopColor="#fff3df" stopOpacity="0.45" />
          <stop offset="1" stopColor="#fff3df" stopOpacity="0" />
        </radialGradient>
        <filter id="f-shadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="18" dy="26" stdDeviation="22" floodColor="#1a0b05" floodOpacity="0.55" />
        </filter>
        <Grain id="f-grain" />
      </defs>
      <rect width="1600" height="900" fill="url(#f-bg)" />
      {Array.from({ length: 14 }, (_, i) => (
        <path key={i} d={`M0 ${60 + i * 66} C 400 ${40 + i * 66}, 900 ${90 + i * 66}, 1600 ${50 + i * 66}`} stroke="#000" strokeOpacity="0.07" strokeWidth="2" fill="none" />
      ))}
      <g filter="url(#f-shadow)">
        <circle cx="1040" cy="450" r="350" fill="url(#f-steel)" />
        <circle cx="1040" cy="450" r="318" fill="none" stroke="#fff" strokeOpacity="0.5" strokeWidth="3" />
        <circle cx="1040" cy="450" r="300" fill="#d9d6cf" opacity="0.35" />
      </g>
      {[
        { x: 1180, y: 250, fill: "url(#f-dal)" },
        { x: 1290, y: 450, fill: "url(#f-sabzi)" },
        { x: 1170, y: 650, fill: "url(#f-raita)" },
      ].map((k, i) => (
        <g key={i} filter="url(#f-shadow)">
          <circle cx={k.x} cy={k.y} r="98" fill="url(#f-katori)" />
          <circle cx={k.x} cy={k.y} r="80" fill={k.fill} />
          <ellipse cx={k.x - 25} cy={k.y - 30} rx="30" ry="12" fill="#fff" opacity="0.25" />
        </g>
      ))}
      {Array.from({ length: 16 }, (_, i) => (
        <circle key={i} cx={+(1290 + Math.cos(i) * 45 * r()).toFixed(1)} cy={+(450 + Math.sin(i * 1.7) * 45 * r()).toFixed(1)} r={+(6 + r() * 6).toFixed(1)} fill="#38511a" opacity="0.6" />
      ))}
      <ellipse cx="905" cy="560" rx="170" ry="110" fill="#f7f1e3" />
      <ellipse cx="880" cy="535" rx="120" ry="70" fill="#fffaf0" />
      {grains.map((g, i) => (
        <ellipse key={i} cx={g.x} cy={g.y} rx="7" ry="2.6" fill="#fffdf6" stroke="#d8cfbb" strokeWidth="0.8" transform={`rotate(${g.rot} ${g.x} ${g.y})`} />
      ))}
      <g filter="url(#f-shadow)">
        <path d="M 760 170 A 165 165 0 0 0 1000 400 Z" fill="url(#f-roti)" /><path d="M 760 170 L 1000 400" stroke="#9c6a35" strokeWidth="4" strokeLinecap="round" opacity="0.5" />
        {Array.from({ length: 14 }, (_, i) => (
          <circle key={i} cx={+(800 + r() * 140).toFixed(1)} cy={+(250 + r() * 130).toFixed(1)} r={+(4 + r() * 7).toFixed(1)} fill="#7d4c1f" opacity="0.45" />
        ))}
      </g>
      {spilled.map((g, i) => (
        <ellipse key={i} cx={g.x} cy={g.y} rx="7" ry="2.6" fill="#fffaf0" opacity="0.92" transform={`rotate(${g.rot} ${g.x} ${g.y})`} />
      ))}
      <rect width="1600" height="900" fill="url(#f-light)" />
      <rect width="1600" height="900" filter="url(#f-grain)" opacity="0.35" />
    </svg>
  );
}

const BOTTLE =
  "M -14 -120 h 28 v 22 c 0 8 4 12 10 20 c 14 18 22 32 22 54 v 190 c 0 14 -10 22 -24 22 h -44 c -14 0 -24 -8 -24 -22 v -190 c 0 -22 8 -36 22 -54 c 6 -8 10 -12 10 -20 Z";

export function PlasticScene() {
  const r = rng(11);
  const bottles = [
    { x: 300, y: 560, s: 1.25, rot: -28, o: 0.5 },
    { x: 620, y: 380, s: 0.8, rot: 64, o: 0.32 },
    { x: 1080, y: 600, s: 1.55, rot: 18, o: 0.55 },
    { x: 1380, y: 330, s: 0.95, rot: -52, o: 0.38 },
    { x: 860, y: 760, s: 0.7, rot: 100, o: 0.28 },
    { x: 180, y: 220, s: 0.6, rot: 30, o: 0.22 },
  ];
  const bubbles = Array.from({ length: 40 }, () => ({ x: +(r() * 1600).toFixed(1), y: +(200 + r() * 700).toFixed(1), rr: +(2 + r() * 7).toFixed(1) }));
  return (
    <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" className="h-full w-full" role="img" aria-label="Illustration: clear plastic bottles and a carry bag drifting in deep blue water, lit by rippling light from the surface.">
      <defs>
        <linearGradient id="p-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4f97a8" />
          <stop offset="0.45" stopColor="#1d5767" />
          <stop offset="1" stopColor="#081d26" />
        </linearGradient>
        <linearGradient id="p-bottle" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#e8f6fa" stopOpacity="0.55" />
          <stop offset="0.35" stopColor="#c8e7ef" stopOpacity="0.12" />
          <stop offset="0.8" stopColor="#e8f6fa" stopOpacity="0.4" />
        </linearGradient>
        <radialGradient id="p-sun" cx="60%" cy="-10%" r="70%">
          <stop offset="0" stopColor="#eaffff" stopOpacity="0.6" />
          <stop offset="1" stopColor="#eaffff" stopOpacity="0" />
        </radialGradient>
        <Grain id="p-grain" />
      </defs>
      <rect width="1600" height="900" fill="url(#p-bg)" />
      <rect width="1600" height="900" fill="url(#p-sun)" />
      {Array.from({ length: 7 }, (_, i) => (
        <path key={i} d={`M ${700 + i * 90} -20 L ${300 + i * 210} 900`} stroke="#eaffff" strokeOpacity={0.05 + (i % 3) * 0.02} strokeWidth={30 + (i % 4) * 24} />
      ))}
      {Array.from({ length: 9 }, (_, i) => (
        <path
          key={i}
          d={`M -50 ${40 + i * 22} C 200 ${20 + i * 22 + (i % 2) * 20}, 500 ${60 + i * 22}, 800 ${36 + i * 22} S 1300 ${70 + i * 18}, 1650 ${40 + i * 22}`}
          stroke="#f0ffff"
          strokeOpacity={0.18 - i * 0.015}
          strokeWidth="2.5"
          fill="none"
        />
      ))}
      {[90, 160, 240].map((rr, i) => (
        <ellipse key={i} cx="1120" cy="60" rx={rr} ry={rr * 0.22} fill="none" stroke="#fff" strokeOpacity={0.4 - i * 0.12} strokeWidth="2" />
      ))}
      {bottles.map((b, i) => (
        <g key={i} transform={`translate(${b.x} ${b.y}) rotate(${b.rot}) scale(${b.s})`} opacity={b.o + 0.35}>
          <path d={BOTTLE} fill="url(#p-bottle)" stroke="#eefcff" strokeOpacity="0.7" strokeWidth="2" />
          <rect x="-15" y="-138" width="30" height="20" rx="4" fill="#d9eef3" opacity="0.7" />
          {[-20, 20, 60, 100].map((y) => (
            <path key={y} d={`M -34 ${y} q 34 10 68 0`} stroke="#fff" strokeOpacity="0.3" strokeWidth="2" fill="none" />
          ))}
          <rect x="-36" y="0" width="72" height="44" fill="#fff" opacity="0.08" />
        </g>
      ))}
      <g transform="translate(470 700) rotate(-14)" opacity="0.6">
        <path d="M -110 -60 C -120 40 -80 110 0 120 C 90 112 120 40 108 -64 C 70 -40 40 -80 0 -60 C -40 -84 -80 -40 -110 -60 Z" fill="#e9f7fb" fillOpacity="0.16" stroke="#f4feff" strokeOpacity="0.55" strokeWidth="2" />
        <path d="M -70 -64 C -70 -130 -20 -130 -20 -70 M 20 -70 C 20 -130 70 -130 70 -64" stroke="#f4feff" strokeOpacity="0.55" strokeWidth="3" fill="none" />
      </g>
      {bubbles.map((b, i) => (
        <circle key={i} cx={b.x} cy={b.y} r={b.rr} fill="none" stroke="#e8fbff" strokeOpacity="0.35" strokeWidth="1.5" />
      ))}
      <rect width="1600" height="900" filter="url(#p-grain)" opacity="0.3" />
    </svg>
  );
}

export function ClothingScene() {
  const garments = [
    { x: 560, color: "#c98a5c", pattern: "c-stripe", w: 150, h: 360, kind: "kurta" },
    { x: 740, color: "#d6b6d9", pattern: "c-dots", w: 140, h: 250, kind: "shirt" },
    { x: 910, color: "#5f7f6c", pattern: "c-block", w: 160, h: 410, kind: "kurta" },
    { x: 1090, color: "#e7dcc7", pattern: "c-check", w: 140, h: 250, kind: "shirt" },
    { x: 1260, color: "#8b5a8f", pattern: "c-stripe2", w: 150, h: 330, kind: "dress" },
  ];
  return (
    <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" className="h-full w-full" role="img" aria-label="Illustration: a clothing rail with kurtas, shirts and a dress in patterned fabrics, a stack of folded clothes, and a needle trailing thread for mending.">
      <defs>
        <linearGradient id="c-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#8a6b95" />
          <stop offset="0.6" stopColor="#4c3756" />
          <stop offset="1" stopColor="#251a2c" />
        </linearGradient>
        <radialGradient id="c-light" cx="75%" cy="20%" r="60%">
          <stop offset="0" stopColor="#fff2fb" stopOpacity="0.4" />
          <stop offset="1" stopColor="#fff2fb" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="c-fold" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#000" stopOpacity="0.18" />
          <stop offset="0.3" stopColor="#000" stopOpacity="0" />
          <stop offset="0.7" stopColor="#fff" stopOpacity="0.08" />
          <stop offset="1" stopColor="#000" stopOpacity="0.2" />
        </linearGradient>
        <pattern id="c-stripe" width="18" height="18" patternUnits="userSpaceOnUse" patternTransform="rotate(90)">
          <rect width="18" height="18" fill="#c98a5c" />
          <rect width="5" height="18" fill="#a8683d" />
        </pattern>
        <pattern id="c-stripe2" width="26" height="26" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="26" height="26" fill="#8b5a8f" />
          <rect width="4" height="26" fill="#a978ad" />
        </pattern>
        <pattern id="c-dots" width="22" height="22" patternUnits="userSpaceOnUse">
          <rect width="22" height="22" fill="#d6b6d9" />
          <circle cx="11" cy="11" r="3" fill="#f6ecf7" />
        </pattern>
        <pattern id="c-block" width="46" height="46" patternUnits="userSpaceOnUse">
          <rect width="46" height="46" fill="#5f7f6c" />
          <path d="M23 8 l7 15 -7 15 -7 -15 Z" fill="#e8d9a8" opacity="0.7" />
          <circle cx="0" cy="0" r="4" fill="#e8d9a8" opacity="0.6" />
          <circle cx="46" cy="46" r="4" fill="#e8d9a8" opacity="0.6" />
        </pattern>
        <pattern id="c-check" width="30" height="30" patternUnits="userSpaceOnUse">
          <rect width="30" height="30" fill="#e7dcc7" />
          <rect width="30" height="6" fill="#c7b796" opacity="0.6" />
          <rect width="6" height="30" fill="#c7b796" opacity="0.6" />
        </pattern>
        <filter id="c-shadow" x="-30%" y="-10%" width="160%" height="140%">
          <feDropShadow dx="14" dy="20" stdDeviation="16" floodColor="#140b18" floodOpacity="0.5" />
        </filter>
        <Grain id="c-grain" />
      </defs>
      <rect width="1600" height="900" fill="url(#c-bg)" />
      <rect width="1600" height="900" fill="url(#c-light)" />
      <rect x="440" y="150" width="960" height="12" rx="6" fill="#d9cfc0" />
      <rect x="452" y="150" width="10" height="760" fill="#cfc4b4" />
      <rect x="1378" y="150" width="10" height="760" fill="#cfc4b4" />
      {garments.map((g, i) => {
        const top = 200;
        const half = g.w / 2;
        const body =
          g.kind === "dress"
            ? `M ${g.x - half * 0.55} ${top} L ${g.x + half * 0.55} ${top} L ${g.x + half * 0.7} ${top + 110} L ${g.x + half * 1.2} ${top + g.h} L ${g.x - half * 1.2} ${top + g.h} L ${g.x - half * 0.7} ${top + 110} Z`
            : `M ${g.x - half} ${top + 10} L ${g.x - half - 40} ${top + 140} L ${g.x - half - 12} ${top + 152} L ${g.x - half + 6} ${top + 90} L ${g.x - half + 6} ${top + g.h} L ${g.x + half - 6} ${top + g.h} L ${g.x + half - 6} ${top + 90} L ${g.x + half + 12} ${top + 152} L ${g.x + half + 40} ${top + 140} L ${g.x + half} ${top + 10} Q ${g.x} ${top + 40} ${g.x - half} ${top + 10} Z`;
        return (
          <g key={i} filter="url(#c-shadow)">
            <path d={`M ${g.x} ${top - 6} q 0 -26 14 -26 q 12 0 12 12`} stroke="#e6e0d6" strokeWidth="4" fill="none" />
            <path d={`M ${g.x - half + 4} ${top + 8} L ${g.x} ${top - 6} L ${g.x + half - 4} ${top + 8}`} stroke="#e6e0d6" strokeWidth="5" fill="none" strokeLinecap="round" />
            <path d={body} fill={`url(#${g.pattern})`} />
            <path d={body} fill="url(#c-fold)" />
            <path d={`M ${g.x} ${top + 30} L ${g.x} ${top + (g.kind === "dress" ? 110 : 120)}`} stroke="#000" strokeOpacity="0.2" strokeWidth="2" />
          </g>
        );
      })}
      <g filter="url(#c-shadow)">
        {[
          ["#b6865e", 0],
          ["#6d8f7a", 42],
          ["#d6b6d9", 84],
          ["#e9dfcb", 126],
        ].map(([c, dy], i) => (
          <g key={i}>
            <rect x={90 + (i % 2) * 8} y={780 - Number(dy)} width="270" height="40" rx="10" fill={String(c)} />
            <rect x={90 + (i % 2) * 8} y={780 - Number(dy)} width="270" height="10" rx="5" fill="#fff" opacity="0.15" />
          </g>
        ))}
      </g>
      <path d="M 1440 820 C 1300 700, 1180 860, 1020 800 S 820 860, 700 840" stroke="#f3d27a" strokeWidth="3" fill="none" strokeDasharray="1 0" opacity="0.9" />
      <g transform="translate(1440 820) rotate(-40)">
        <rect x="-4" y="-80" width="8" height="120" rx="4" fill="#e9e9ef" />
        <ellipse cx="0" cy="-68" rx="2" ry="7" fill="#4c3756" />
      </g>
      <rect width="1600" height="900" filter="url(#c-grain)" opacity="0.3" />
    </svg>
  );
}
