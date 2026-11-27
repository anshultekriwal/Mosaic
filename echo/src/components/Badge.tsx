/**
 * Original ECHO badges: a scalloped medallion with ripple rings and an emblem.
 * Unearned badges render in muted greys.
 */
const BADGES: Record<string, { bg: string; ring: string; emblem: string }> = {
  "first-ripple": {
    bg: "#244B3B",
    ring: "#B9D9AF",
    emblem: "M32 24c4.6 3.2 6.1 8.8 0 16.2-6.1-7.4-4.6-13 0-16.2Z",
  },
  "waste-watcher": {
    bg: "#B85A33",
    ring: "#F6E2D6",
    emblem: "M20 30h24l-2.5 12a3 3 0 0 1-3 2.4h-13a3 3 0 0 1-3-2.4ZM24 30c0-5 3.5-8 8-8s8 3 8 8",
  },
  "rewear-hero": {
    bg: "#8A5A8F",
    ring: "#F1E6F2",
    emblem: "M24 21l-6 5 3 5 3-2v15h16V29l3 2 3-5-6-5h-4a4 4 0 0 1-8 0Z",
  },
  "consistency-builder": {
    bg: "#1266A0",
    ring: "#DFECEF",
    emblem: "M20 22h24v22H20ZM20 28h24M26 19v6M38 19v6M25 36l4 4 9-9",
  },
  "mindful-month": {
    bg: "#2F6F7E",
    ring: "#DFECEF",
    emblem: "M28 18h8v4c0 1.5 4 3 4 7v14a2 2 0 0 1-2 2H26a2 2 0 0 1-2-2V29c0-4 4-5.5 4-7Z",
  },
  "conscious-consumer": {
    bg: "#16382C",
    ring: "#E8D9A8",
    emblem: "M32 18l4 8.5 9.2 1.2-6.7 6.3 1.7 9.1L32 38.7 23.8 43l1.7-9.1-6.7-6.3 9.2-1.2Z",
  },
};

export function Badge({ id, earned, size = 72 }: { id: string; earned: boolean; size?: number }) {
  const b = BADGES[id] ?? BADGES["first-ripple"];
  const bg = earned ? b.bg : "#CFC9B9";
  const ring = earned ? b.ring : "#EFEADC";
  const n = 14;
  const scallop = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    return `${(32 + Math.cos(a) * 29).toFixed(2)},${(32 + Math.sin(a) * 29).toFixed(2)}`;
  });
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden className="shrink-0">
      {scallop.map((p, i) => {
        const [x, y] = p.split(",").map(Number);
        return <circle key={i} cx={x} cy={y} r="5" fill={bg} />;
      })}
      <circle cx="32" cy="32" r="28" fill={bg} />
      <circle cx="32" cy="32" r="23" fill="none" stroke={ring} strokeOpacity="0.45" strokeWidth="1.2" />
      <circle cx="32" cy="32" r="19" fill="none" stroke={ring} strokeOpacity="0.3" strokeWidth="1" strokeDasharray="2 3" />
      <path d={b.emblem} fill={id === "first-ripple" || id === "mindful-month" || id === "conscious-consumer" ? ring : "none"} stroke={ring} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
