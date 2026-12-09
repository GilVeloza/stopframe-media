// The Stopframe Media mascot, Sticker version (Gil, 26/11/2026): the logo with arms and legs, flat gradient
// with a white die-cut edge. Arms and legs always sit BEHIND the body. Drawing order makes that work:
// limbs' white edge, then the body's white edge, then the limbs' ink, then the body on top.
// Same geometry as personaje/poses.html, where the six poses are drawn.

const INK = '#1c1530';
const PINK = '#FF2E7E';
const ORANGE = '#FF7A1A';
const B = { x: 92, y: 74, w: 136, h: 136, r: 44 };

const rr = (pad = 0) => `x="${B.x - pad}" y="${B.y - pad}" width="${B.w + pad * 2}" height="${B.h + pad * 2}" rx="${B.r + pad}"`;

type Limb = { w: string; i: string };
const limb = (d: string, hx: number, hy: number): Limb => ({
  w: `<path d="${d}" fill="none" stroke="#fff" stroke-width="23" stroke-linecap="round"/><circle cx="${hx}" cy="${hy}" r="17" fill="#fff"/>`,
  i: `<path d="${d}" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><circle cx="${hx}" cy="${hy}" r="10.5" fill="${INK}"/>`,
});
const leg = (x: number, dx: number): Limb => ({
  w: `<path d="M${x} 196 L${x + dx} 244" fill="none" stroke="#fff" stroke-width="23" stroke-linecap="round"/><ellipse cx="${x + dx * 2.6}" cy="248" rx="20" ry="12" fill="#fff"/>`,
  i: `<path d="M${x} 196 L${x + dx} 244" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><ellipse cx="${x + dx * 2.6}" cy="248" rx="15" ry="7.5" fill="${INK}"/>`,
});

/** Standing mascot that waves now and then. Classes: m-float, m-eyes, m-rest, m-wave (animated by the page). */
export function stickerMascotSvg(uid = 'dock'): string {
  const u = `ms-${uid}-`;
  const legs = [leg(138, -2), leg(182, 2)];
  const armL = limb('M112 160 C 78 162, 62 180, 64 204', 64, 208);
  const armRest = limb('M208 160 C 242 162, 258 180, 256 204', 256, 208);
  const armWave = limb('M206 150 C 236 140, 254 120, 258 98', 259, 92);
  const W = (l: Limb) => l.w;
  const I = (l: Limb) => l.i;
  const eye = (x: number) => `<rect x="${x}" y="109" width="22" height="50" rx="11" fill="#fff"/>`;
  return `<svg class="mascot-svg" viewBox="40 56 240 214" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
<defs><linearGradient id="${u}g" x1="${B.x}" y1="${B.y}" x2="${B.x + B.w}" y2="${B.y + B.h}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${PINK}"/><stop offset="1" stop-color="${ORANGE}"/></linearGradient></defs>
<ellipse class="m-shadow" cx="160" cy="262" rx="58" ry="7" fill="#1c1530" opacity=".18"/>
<g class="m-float">
${legs.map(W).join('')}${W(armL)}<g class="m-rest">${W(armRest)}</g><g class="m-wave">${W(armWave)}</g>
<rect ${rr(6)} fill="#fff"/>
${legs.map(I).join('')}${I(armL)}<g class="m-rest">${I(armRest)}</g><g class="m-wave">${I(armWave)}</g>
<rect ${rr()} fill="url(#${u}g)"/>
<path d="M${B.x + 12} ${B.y + 44} C ${B.x + 12} ${B.y + 22}, ${B.x + 24} ${B.y + 10}, ${B.x + 46} ${B.y + 8}" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".45"/>
<g class="m-eyes">${eye(130)}${eye(168)}</g>
<path d="M147 172 Q160 184 173 172" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>
</g>
</svg>`;
}
