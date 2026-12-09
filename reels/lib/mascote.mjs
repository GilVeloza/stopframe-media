// The Stopframe Lab mascot (Sticker version) as inline SVG for HyperFrames reels.
// Arms and legs are always drawn BEHIND the body (white edges → white body pad → ink limbs → gradient body), Gil's rule.
// Mouth: one group per lip-sync shape (see lipsync.mjs) plus «grin»; arms: rest/point/wave/think; eyes: open/up/wink.
export const INK = "#1c1530", P = "#FF2E7E", O = "#FF7A1A";
const TONGUE = "#ff6fa8";
const B = { x: 92, y: 74, w: 136, h: 136, r: 44 };
const rr = (pad = 0) => `x="${B.x - pad}" y="${B.y - pad}" width="${B.w + pad * 2}" height="${B.h + pad * 2}" rx="${B.r + pad}"`;
const limbW = (d, hx, hy) => `<path d="${d}" fill="none" stroke="#fff" stroke-width="23" stroke-linecap="round"/><circle cx="${hx}" cy="${hy}" r="17" fill="#fff"/>`;
const limbI = (d, hx, hy) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><circle cx="${hx}" cy="${hy}" r="10.5" fill="${INK}"/>`;
const legW = (x, dx) => `<path d="M${x} 196 L${x + dx} 244" fill="none" stroke="#fff" stroke-width="23" stroke-linecap="round"/><ellipse cx="${x + dx * 2.6}" cy="248" rx="20" ry="12" fill="#fff"/>`;
const legI = (x, dx) => `<path d="M${x} 196 L${x + dx} 244" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><ellipse cx="${x + dx * 2.6}" cy="248" rx="15" ry="7.5" fill="${INK}"/>`;
export const ARMS = {
  rest: ["M208 160 C 242 162, 258 180, 256 204", 256, 208],
  point: ["M206 152 C 236 146, 250 130, 254 108", 255, 102],
  wave: ["M206 150 C 236 140, 254 120, 258 98", 259, 92],
  think: ["M204 162 C 252 160, 262 116, 238 88", 238, 86],
};
const ARM_L = ["M112 160 C 78 162, 62 180, 64 204", 64, 208];
const eye = (x, y = 109, h = 50) => `<rect x="${x}" y="${y}" width="22" height="${h}" rx="11" fill="#fff"/>`;
const line = (d, w = 6) => `<path d="${d}" fill="none" stroke="#fff" stroke-width="${w}" stroke-linecap="round"/>`;

// mouth shapes, centred near (160, 177) on the body
export const MOUTH_SVG = {
  X: line("M147 172 Q160 184 173 172"),
  A: line("M147 177 Q160 180 173 177", 7),
  B: `<rect x="145" y="170" width="30" height="13" rx="6.5" fill="${INK}"/><rect x="148.5" y="170" width="23" height="4.5" rx="2" fill="#fff"/>`,
  C: `<ellipse cx="160" cy="177" rx="14" ry="10" fill="${INK}"/><rect x="149" y="167.5" width="22" height="4" rx="2" fill="#fff"/><ellipse cx="160" cy="183" rx="7.5" ry="3.5" fill="${TONGUE}"/>`,
  D: `<path d="M144 170 Q160 165 176 170 Q178 195 160 197 Q142 195 144 170 Z" fill="${INK}"/><rect x="148.5" y="168.5" width="23" height="4.5" rx="2" fill="#fff"/><ellipse cx="160" cy="190" rx="9" ry="4.5" fill="${TONGUE}"/>`,
  E: `<ellipse cx="160" cy="179" rx="10" ry="13" fill="${INK}"/><ellipse cx="160" cy="187" rx="5.5" ry="3" fill="${TONGUE}"/>`,
  F: `<ellipse cx="160" cy="178" rx="6.5" ry="7.5" fill="${INK}"/>`,
  G: `<rect x="146" y="171" width="28" height="11" rx="5.5" fill="${INK}"/><path d="M148.5 171 h23 v5.5 q-11.5 3 -23 0 z" fill="#fff"/>`,
  grin: `<path d="M143 168 Q160 194 177 168 Z" fill="${INK}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M152 180 Q160 175 168 180 Q160 187 152 180 Z" fill="${TONGUE}"/>`,
};

export function mascotSvg(id = "m", width = 440) {
  const armGroups = (fn) => Object.entries(ARMS).map(([k, a]) => `<g class="arm arm-${k}" opacity="${k === "point" ? 1 : 0}">${fn(...a)}</g>`).join("");
  const mouths = Object.entries(MOUTH_SVG).map(([k, svg]) => `<g id="${id}-mo-${k}" class="mo" opacity="${k === "X" ? 1 : 0}">${svg}</g>`).join("");
  return `<svg id="${id}-svg" viewBox="20 40 280 230" width="${width}" height="${Math.round((width * 230) / 280)}" xmlns="http://www.w3.org/2000/svg" overflow="visible">
<defs><linearGradient id="${id}-g" x1="${B.x}" y1="${B.y}" x2="${B.x + B.w}" y2="${B.y + B.h}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${P}"/><stop offset="1" stop-color="${O}"/></linearGradient></defs>
<ellipse cx="160" cy="262" rx="58" ry="7" fill="#000" opacity=".35"/>
<g id="${id}-body">
${legW(138, -2)}${legW(182, 2)}${limbW(...ARM_L)}${armGroups(limbW)}
<rect ${rr(6)} fill="#fff"/>
${legI(138, -2)}${legI(182, 2)}${limbI(...ARM_L)}${armGroups(limbI)}
<rect ${rr()} fill="url(#${id}-g)"/>
<path d="M${B.x + 12} ${B.y + 44} C ${B.x + 12} ${B.y + 22}, ${B.x + 24} ${B.y + 10}, ${B.x + 46} ${B.y + 8}" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".45"/>
<g id="${id}-e-open">${eye(130)}${eye(168)}</g>
<g id="${id}-e-up" opacity="0">${eye(124, 100, 44)}${eye(162, 100, 44)}</g>
<g id="${id}-e-wink" opacity="0">${eye(130)}<path d="M168 136 Q179 120 190 136" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/></g>
<g id="${id}-e-wide" opacity="0"><rect x="124" y="98" width="31" height="68" rx="15.5" fill="#fff"/><rect x="165" y="98" width="31" height="68" rx="15.5" fill="#fff"/><circle cx="141" cy="128" r="6" fill="${INK}"/><circle cx="181" cy="128" r="6" fill="${INK}"/></g>
<g id="${id}-e-happy" opacity="0">${line("M128 138 Q141 118 154 138", 8)}${line("M166 138 Q179 118 192 138", 8)}</g>
<g id="${id}-e-squint" opacity="0"><rect x="128" y="127" width="26" height="15" rx="7.5" fill="#fff"/><rect x="166" y="127" width="26" height="15" rx="7.5" fill="#fff"/></g>
<g id="${id}-e-sad" opacity="0"><rect x="130" y="123" width="22" height="34" rx="11" fill="#fff"/><rect x="168" y="123" width="22" height="34" rx="11" fill="#fff"/>${line("M127 118 L151 109", 6)}${line("M193 118 L169 109", 6)}</g>
${mouths}
</g>
</svg>`;
}

// GSAP code (as a string for the page script) that switches mouth shapes at the given keys: [[t, shape], …]
export function mouthScript(id, keys) {
  return `(() => { const K = ${JSON.stringify(keys)}; const all = ${JSON.stringify(Object.keys(MOUTH_SVG))};
  let cur = "X"; for (const [t, s] of K) { if (s === cur) continue; tl.set("#${id}-mo-" + cur, { opacity: 0 }, t); tl.set("#${id}-mo-" + s, { opacity: 1 }, t); cur = s; } })();`;
}
