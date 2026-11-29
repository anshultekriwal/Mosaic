// Regenerates the static logo SVGs in public/brand and the favicon from the
// same geometry as src/components/brand/Logo.tsx. Run: node scripts/brand-assets.mjs
import fs from "node:fs";

const arc = (r, g) => {
  const a = ((g / 2) * Math.PI) / 180;
  const x = (24 + r * Math.cos(a)).toFixed(2);
  return `M ${x} ${(24 - r * Math.sin(a)).toFixed(2)} A ${r} ${r} 0 1 0 ${x} ${(24 + r * Math.sin(a)).toFixed(2)}`;
};
const LEAF = {
  left: "M0 -8.2 C -4.9 -5.4 -6.4 1.2 -0.2 7 L0 7 L0 -8.2 Z",
  right: "M0 -8.2 C 4.9 -5.4 6.4 1.2 0.2 7 L0 7 L0 -8.2 Z",
  outline: "M0 -8.2 C 4.9 -5.4 6.4 1.2 0 7 C -6.4 1.2 -4.9 -5.4 0 -8.2 Z",
  midrib: "M0 -7.4 C 0.25 -2 0.2 3 0 9.2",
  veins: ["M0.05 -4.6 Q 1.5 -5.3 2.7 -6.1", "M0.05 -4.6 Q -1.5 -5.3 -2.7 -6.1", "M0.1 -1.6 Q 2.2 -2.3 3.9 -3.6", "M0.1 -1.6 Q -2.2 -2.3 -3.9 -3.6", "M0.1 1.4 Q 2.3 0.8 4 -0.4", "M0.1 1.4 Q -2.3 0.8 -4 -0.4", "M0.05 4.1 Q 1.6 3.7 2.8 2.8", "M0.05 4.1 Q -1.6 3.7 -2.8 2.8"],
};
const leaf = (dark) => {
  const [shade, light, vein, edge] = dark ? ["#9CC48F", "#C9E4BF", "#244B3B", "#E3F0DD"] : ["#2F5E45", "#4E8A5E", "#D9EBD2", "#1E3F2F"];
  return `<g transform="translate(24 24) rotate(35) scale(0.92)"><path d="${LEAF.left}" fill="${shade}"/><path d="${LEAF.right}" fill="${light}"/><path d="${LEAF.outline}" fill="none" stroke="${edge}" stroke-width=".35" stroke-opacity=".6"/><path d="${LEAF.midrib}" fill="none" stroke="${vein}" stroke-width=".55" stroke-linecap="round"/>${LEAF.veins.map((v) => `<path d="${v}" fill="none" stroke="${vein}" stroke-width=".38" stroke-linecap="round" stroke-opacity=".9"/>`).join("")}</g>`;
};
const mark = (dark) => {
  const ink = dark ? "#F8F6EF" : "#244B3B";
  const acc = dark ? "#B9D9AF" : "#7FB26F";
  return `<path d="${arc(21, 44)}" fill="none" stroke="${ink}" stroke-width="3" stroke-linecap="round" opacity=".55"/><path d="${arc(15.5, 56)}" fill="none" stroke="${ink}" stroke-width="3" stroke-linecap="round" opacity=".8"/><path d="${arc(10, 70)}" fill="none" stroke="${acc}" stroke-width="3" stroke-linecap="round"/>${leaf(dark)}`;
};
const svg = (vb, body, title = "ECHO") => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}"><title>${title}</title>${body}</svg>\n`;
const word = (dark) => {
  const ink = dark ? "#F8F6EF" : "#244B3B";
  const acc = dark ? "#B9D9AF" : "#7FB26F";
  const sub = dark ? "#D7DED9" : "#4C5F58";
  return svg("0 0 300 80", `<g transform="translate(4 8) scale(1.33)">${mark(dark)}</g><text x="78" y="46" font-family="Oswald, 'Arial Narrow', sans-serif" font-size="40" font-weight="600" fill="${ink}">ECHO<tspan fill="${acc}">.</tspan></text><text x="79" y="66" font-family="Georgia, serif" font-size="12.5" font-style="italic" fill="${sub}">Every Choice Has an Impact.</text>`, "ECHO. Every Choice Has an Impact.");
};
fs.mkdirSync("public/brand", { recursive: true });
fs.writeFileSync("public/brand/echo-mark.svg", svg("0 0 48 48", mark(false)));
fs.writeFileSync("public/brand/echo-mark-dark.svg", svg("0 0 48 48", `<rect width="48" height="48" rx="12" fill="#16382C"/><g transform="translate(5.3 5.3) scale(.78)">${mark(true)}</g>`));
fs.writeFileSync("public/brand/echo-wordmark.svg", word(false));
fs.writeFileSync("public/brand/echo-wordmark-dark.svg", word(true));
fs.writeFileSync("src/app/icon.svg", svg("0 0 48 48", `<rect width="48" height="48" rx="11" fill="#F8F6EF"/><g transform="translate(5.3 5.3) scale(.78)">${mark(false)}</g>`));
console.log("brand assets written");
