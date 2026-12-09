// Stopframe Media mascot: ten design directions, all drawn in code (SVG) so the chosen one can be
// posed and animated in the reels (Remotion / HyperFrames), like the mascot of The Silicon Guys.
// The idea every option shares: the two pause bars of the logo are the character's eyes.

export type MascotId =
  | 'pausa'
  | 'glass'
  | 'reel'
  | 'frame'
  | 'lab'
  | 'presenter'
  | 'blob'
  | 'focus'
  | 'sticker'
  | 'stop';

export const MASCOTS: { id: MascotId; name: string; note: string; dark?: boolean }[] = [
  { id: 'pausa', name: 'Pausa', note: 'El logo con brazos y piernas. La más fiel a la marca.' },
  { id: 'glass', name: 'Liquid Glass', note: 'Cristal de iOS que flota, con manos sueltas.', dark: true },
  { id: 'reel', name: 'Reel', note: 'Un móvil con cara: el propio vídeo explica.' },
  { id: 'frame', name: 'Fotograma', note: 'Un fotograma de película: el nombre hecho personaje.' },
  { id: 'lab', name: 'Lab', note: 'Gafas de laboratorio y matraz: probamos y medimos.' },
  { id: 'presenter', name: 'Presentador', note: 'Auriculares con micro y gráfica de growth.' },
  { id: 'blob', name: 'Memoji', note: 'Blandito y expresivo, estilo Memoji.' },
  { id: 'focus', name: 'Enfoque', note: 'El recuadro de la cámara del iPhone con cara.' },
  { id: 'sticker', name: 'Sticker', note: 'Plano, con borde blanco, como un sticker de iMessage.' },
  { id: 'stop', name: 'Stop', note: 'Octógono que para el scroll con la mano.' },
];

const INK = '#1c1530';
const PINK = '#FF2E7E';
const PURPLE = '#9B3DFF';
const BLUE = '#0866FF';

const defs = (u: string) => `<defs>
<linearGradient id="${u}g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${PINK}"/><stop offset=".52" stop-color="${PURPLE}"/><stop offset="1" stop-color="${BLUE}"/></linearGradient>
<linearGradient id="${u}gl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
<radialGradient id="${u}sd" cx=".45" cy=".25" r=".95"><stop offset=".55" stop-color="#14002e" stop-opacity="0"/><stop offset="1" stop-color="#14002e" stop-opacity=".32"/></radialGradient>
<radialGradient id="${u}sh"><stop offset="0" stop-color="#2a1a5e" stop-opacity=".32"/><stop offset="1" stop-color="#2a1a5e" stop-opacity="0"/></radialGradient>
<filter id="${u}glow" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<filter id="${u}blur" filterUnits="userSpaceOnUse" x="0" y="0" width="320" height="300"><feGaussianBlur stdDeviation="16"/></filter>
<filter id="${u}ds" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="6" stdDeviation="7" flood-color="#2a1a5e" flood-opacity=".22"/></filter>
</defs>`;

// Gradient body with iOS-style gloss on top and a soft shade at the bottom edge.
const body = (u: string, shape: string, [x, y, w, h]: number[], gloss = true) => `<clipPath id="${u}c">${shape}</clipPath>
<g clip-path="url(#${u}c)">
<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${u}g)"/>
<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${u}sd)"/>
${gloss ? `<ellipse cx="${x + w * 0.4}" cy="${y + h * 0.06}" rx="${w * 0.5}" ry="${h * 0.27}" fill="url(#${u}gl)"/>` : ''}
</g>`;

type EyeOpts = { w?: number; h?: number; gap?: number; dx?: number; dy?: number; pupil?: boolean; fill?: string; glow?: boolean; u?: string };
const eyes = (cx: number, cy: number, o: EyeOpts = {}) => {
  const { w = 24, h = 56, gap = 16, dx = 2, dy = 0, pupil = true, fill = '#fff', glow = false, u = '' } = o;
  let s = `<g class="m-eyes">`;
  for (const x of [cx - gap / 2 - w, cx + gap / 2]) {
    s += `<rect x="${x}" y="${cy - h / 2}" width="${w}" height="${h}" rx="${w / 2}" fill="${fill}"${glow ? ` filter="url(#${u}glow)"` : ''}/>`;
    if (pupil) {
      const px = x + w / 2 + dx;
      const py = cy + h * 0.16 + dy;
      const r = w * 0.34;
      s += `<circle cx="${px}" cy="${py}" r="${r}" fill="${INK}"/><circle cx="${px - r * 0.35}" cy="${py - r * 0.42}" r="${r * 0.32}" fill="#fff"/>`;
    }
  }
  return s + '</g>';
};

const limb = (d: string, w = 9, color = INK) =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const hand = (x: number, y: number, r = 10, color = INK) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;
const foot = (x: number, y: number) => `<ellipse cx="${x}" cy="${y}" rx="15" ry="7.5" fill="${INK}"/>`;
const smile = (cx: number, y: number, w = 14, d = 12, color = '#fff', sw = 6) =>
  `<path d="M${cx - w} ${y} Q${cx} ${y + d} ${cx + w} ${y}" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="round"/>`;
const openSmile = (cx: number, y: number, w = 14, d = 12) =>
  `<path d="M${cx - w} ${y} Q${cx} ${y + d * 2} ${cx + w} ${y} Z" fill="${INK}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>` +
  `<path d="M${cx - w * 0.45} ${y + d * 1.1} Q${cx} ${y + d * 0.6} ${cx + w * 0.45} ${y + d * 1.1} Q${cx} ${y + d * 1.75} ${cx - w * 0.45} ${y + d * 1.1} Z" fill="#ff6fa8"/>`;
const shadow = (u: string, cx: number, cy: number, rx = 66) => `<ellipse class="m-shadow" cx="${cx}" cy="${cy}" rx="${rx}" ry="11" fill="url(#${u}sh)"/>`;
const wave = (ox: number, oy: number, inner: string) => `<g class="m-wave" style="transform-origin:${ox}px ${oy}px">${inner}</g>`;

const squircle = (x: number, y: number, s: number, r = s * 0.32) => `<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="${r}"/>`;

function octagon(cx: number, cy: number, r: number) {
  const pts: string[] = [];
  for (let i = 0; i < 8; i++) {
    const a = ((22.5 + i * 45) * Math.PI) / 180;
    pts.push(`${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`);
  }
  return pts.join(' ');
}

const DRAW: Record<MascotId, (u: string) => string> = {
  // 01 — the logo itself, with limbs.
  pausa: (u) => `${shadow(u, 160, 266)}<g class="m-float">
${limb('M138 210 L136 250')}${limb('M182 210 L184 250')}${foot(130, 254)}${foot(190, 254)}
${wave(94, 150, limb('M94 150 C 72 142, 60 120, 58 98') + hand(58, 94))}
${limb('M226 152 C 248 160, 262 152, 272 138')}${hand(275, 134)}
${body(u, squircle(88, 70, 144), [88, 70, 144, 144])}
${eyes(160, 130)}${smile(160, 176)}
</g>`,

  // 02 — Liquid Glass: frosted squircle with the colour glowing through, floating hands.
  glass: (u) => `<ellipse cx="160" cy="268" rx="60" ry="9" fill="${PURPLE}" opacity=".35" filter="url(#${u}blur)"/>
<g class="m-float">
<g filter="url(#${u}blur)" opacity=".55"><circle cx="128" cy="118" r="52" fill="${PINK}"/><circle cx="196" cy="182" r="56" fill="${BLUE}"/><circle cx="178" cy="112" r="38" fill="${PURPLE}"/></g>
<clipPath id="${u}c"><rect x="92" y="74" width="136" height="136" rx="44"/></clipPath>
<g clip-path="url(#${u}c)"><g filter="url(#${u}blur)"><circle cx="128" cy="112" r="56" fill="${PINK}"/><circle cx="200" cy="186" r="62" fill="${BLUE}"/><circle cx="182" cy="108" r="40" fill="${PURPLE}"/></g>
<rect x="92" y="74" width="136" height="136" fill="#fff" opacity=".12"/><ellipse cx="138" cy="82" rx="66" ry="30" fill="url(#${u}gl)"/></g>
<rect x="92.75" y="74.75" width="134.5" height="134.5" rx="43.5" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="1.5"/>
<path d="M106 120 C 106 98, 118 86, 140 84" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".85"/>
${eyes(160, 136, { w: 22, h: 54, gap: 16, pupil: false, glow: true, u })}${smile(160, 180, 12, 10)}
<g class="m-wave" style="transform-origin:60px 150px"><circle cx="60" cy="150" r="17" fill="#fff" fill-opacity=".14" stroke="#fff" stroke-opacity=".6" stroke-width="1.5"/><circle cx="55" cy="144" r="5" fill="#fff" opacity=".7"/></g>
<circle cx="262" cy="126" r="17" fill="#fff" fill-opacity=".14" stroke="#fff" stroke-opacity=".6" stroke-width="1.5"/><circle cx="257" cy="120" r="5" fill="#fff" opacity=".7"/>
<path d="M276 96 l3 -9 l3 9 l9 3 l-9 3 l-3 9 l-3 -9 l-9 -3 Z" fill="#fff" opacity=".9"/>
</g>`,

  // 03 — a phone: the reel explains itself.
  reel: (u) => `${shadow(u, 160, 280, 58)}<g class="m-float">
${limb('M142 238 L140 268')}${limb('M178 238 L180 268')}${foot(134, 272)}${foot(186, 272)}
${limb('M110 140 C 88 148, 78 164, 72 180')}${hand(70, 184)}
${wave(210, 136, limb('M210 136 C 232 128, 244 112, 248 92') + hand(249, 88))}
<rect x="108" y="44" width="104" height="196" rx="27" fill="${INK}"/>
${body(u, '<rect x="114" y="50" width="92" height="184" rx="21"/>', [114, 50, 92, 184])}
<rect x="145" y="58" width="30" height="9" rx="4.5" fill="${INK}"/>
<rect x="122" y="76" width="76" height="3" rx="1.5" fill="#fff" opacity=".35"/><rect class="m-prog" x="122" y="76" width="76" height="3" rx="1.5" fill="#fff"/>
${eyes(160, 128, { w: 17, h: 40, gap: 12, dx: 1 })}${smile(160, 162, 11, 10, '#fff', 5)}
<rect x="124" y="198" width="54" height="8" rx="4" fill="#fff" opacity=".9"/><rect x="124" y="211" width="36" height="7" rx="3.5" fill="#fff" opacity=".55"/>
<circle cx="194" cy="176" r="4" fill="#fff" opacity=".85"/><circle cx="194" cy="190" r="4" fill="#fff" opacity=".85"/><circle cx="194" cy="204" r="4" fill="#fff" opacity=".85"/>
</g>`,

  // 04 — a film frame with sprocket holes.
  frame: (u) => `${shadow(u, 160, 262)}<g class="m-float"><g transform="rotate(-5 160 150)">
${limb('M138 206 L134 244')}${limb('M182 206 L186 244')}${foot(128, 248)}${foot(192, 248)}
${wave(86, 140, limb('M86 140 C 64 132, 54 110, 54 88') + hand(54, 84))}
${limb('M234 146 C 256 152, 266 168, 270 186')}${hand(271, 190)}
${body(u, '<rect x="80" y="76" width="160" height="132" rx="24"/>', [80, 76, 160, 132])}
${[0, 1, 2, 3, 4, 5].map((i) => `<rect x="${97 + i * 22}" y="84" width="14" height="9" rx="3" fill="#fff" opacity=".9"/><rect x="${97 + i * 22}" y="191" width="14" height="9" rx="3" fill="#fff" opacity=".9"/>`).join('')}
${eyes(160, 136, { w: 21, h: 46, gap: 15 })}${smile(160, 170, 12, 10)}
</g></g>`,

  // 05 — lab goggles and a flask: test, measure, keep what sells.
  lab: (u) => `${shadow(u, 160, 266)}<g class="m-float">
${limb('M138 210 L136 250')}${limb('M182 210 L184 250')}${foot(130, 254)}${foot(190, 254)}
${wave(94, 152, limb('M94 152 C 72 144, 60 122, 58 100') + hand(58, 96))}
${limb('M226 156 C 244 160, 252 156, 258 150')}
${body(u, squircle(88, 70, 144), [88, 70, 144, 144])}
<clipPath id="${u}cs"><rect x="88" y="70" width="144" height="144" rx="46"/></clipPath>
<rect x="80" y="122" width="160" height="16" fill="${INK}" clip-path="url(#${u}cs)"/>
<circle cx="138" cy="130" r="25" fill="#fff" fill-opacity=".22" stroke="${INK}" stroke-width="7"/><circle cx="182" cy="130" r="25" fill="#fff" fill-opacity=".22" stroke="${INK}" stroke-width="7"/>
${eyes(160, 131, { w: 15, h: 34, gap: 29, dx: 1 })}
<path d="M124 118 Q130 112 137 112" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/><path d="M168 118 Q174 112 181 112" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/>
${openSmile(160, 176, 13, 9)}
<g transform="translate(250 104)">
<path d="M14 0 L14 22 L0 52 Q-3 60 6 60 L38 60 Q47 60 44 52 L30 22 L30 0 Z" fill="#fff" fill-opacity=".55" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
<path d="M5 42 L39 42 L44 52 Q47 60 38 60 L6 60 Q-3 60 0 52 Z" fill="url(#${u}g)"/>
<rect x="10" y="-5" width="24" height="7" rx="3.5" fill="${INK}"/>
<circle class="m-bub" cx="20" cy="30" r="3.5" fill="#fff"/><circle class="m-bub m-bub2" cx="27" cy="36" r="2.5" fill="#fff"/>
</g>${hand(258, 150)}
</g>`,

  // 06 — presenter with headset, pointing at a growth chart.
  presenter: (u) => `${shadow(u, 136, 270, 60)}<g class="m-float">
${limb('M114 216 L112 252')}${limb('M158 216 L160 252')}${foot(106, 256)}${foot(166, 256)}
${limb('M70 158 C 54 170, 50 186, 52 200')}${hand(52, 204)}
${body(u, squircle(68, 84, 136), [68, 84, 136, 136])}
<path d="M72 134 C 70 58, 200 58, 200 134" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>
<rect x="62" y="122" width="16" height="30" rx="8" fill="${INK}"/><rect x="194" y="122" width="16" height="30" rx="8" fill="${INK}"/>
<path d="M202 146 C 200 176, 180 188, 158 188" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><rect x="146" y="182" width="16" height="11" rx="5.5" fill="${INK}"/>
${eyes(134, 140, { w: 21, h: 48, gap: 15, dx: 4 })}${smile(130, 178, 10, 8, '#fff', 5)}
<g filter="url(#${u}ds)"><rect x="216" y="62" width="88" height="104" rx="18" fill="#fff"/></g>
${[0, 1, 2, 3].map((i) => `<rect x="${230 + i * 17}" y="${142 - (i + 1) * 15}" width="11" height="${(i + 1) * 15}" rx="4" fill="url(#${u}g)" opacity="${0.45 + i * 0.18}"/>`).join('')}
<path d="M230 112 L250 100 L266 106 L292 78" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M282 76 L293 76 L293 87" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
<rect x="230" y="150" width="48" height="6" rx="3" fill="#d9d9e3"/>
${wave(202, 160, limb('M202 160 C 214 160, 220 152, 226 144') + hand(228, 141, 8) + limb('M228 141 L262 118', 3.5))}
</g>`,

  // 07 — soft Memoji-like blob.
  blob: (u) => `${shadow(u, 160, 262, 70)}<g class="m-float">
<ellipse cx="134" cy="244" rx="16" ry="9" fill="${INK}"/><ellipse cx="186" cy="244" rx="16" ry="9" fill="${INK}"/>
${body(u, '<path d="M160 60 C 216 58 248 100 246 152 C 244 206 208 240 160 240 C 110 240 74 208 74 156 C 74 102 104 62 160 60 Z"/>', [74, 58, 172, 182])}
<g class="m-wave" style="transform-origin:80px 170px"><ellipse cx="66" cy="166" rx="14" ry="18" fill="url(#${u}g)" transform="rotate(-25 66 166)"/></g>
<ellipse cx="254" cy="166" rx="14" ry="18" fill="url(#${u}g)" transform="rotate(25 254 166)"/>
${eyes(160, 136, { w: 28, h: 62, gap: 18, dx: 0 })}
<ellipse cx="110" cy="178" rx="14" ry="8" fill="#ff8cbc" opacity=".6"/><ellipse cx="210" cy="178" rx="14" ry="8" fill="#ff8cbc" opacity=".6"/>
${openSmile(160, 184, 14, 10)}
</g>`,

  // 08 — the iPhone camera focus box, with a face inside.
  focus: (u) => `${shadow(u, 160, 262)}<g class="m-float">
${limb('M140 214 L138 250')}${limb('M180 214 L182 250')}${foot(132, 254)}${foot(188, 254)}
${wave(92, 146, limb('M92 146 C 72 140, 62 120, 60 100') + hand(60, 96))}
${limb('M228 148 C 248 156, 260 150, 270 136')}${hand(273, 132)}
<g fill="none" stroke="url(#${u}g)" stroke-width="12" stroke-linecap="round" stroke-linejoin="round">
<path d="M96 108 L96 90 Q96 74 112 74 L130 74"/><path d="M190 74 L208 74 Q224 74 224 90 L224 108"/><path d="M224 180 L224 198 Q224 214 208 214 L190 214"/><path d="M130 214 L112 214 Q96 214 96 198 L96 180"/></g>
${eyes(160, 136, { w: 22, h: 52, gap: 16, fill: `url(#${u}g)`, pupil: false })}${smile(160, 180, 13, 11, `url(#${u}g)`, 6)}
<circle class="m-rec" cx="232" cy="58" r="7" fill="${PINK}"/>
</g>`,

  // 09 — flat iMessage-style sticker with a white die-cut edge, winking.
  sticker: (u) => `<g class="m-float" filter="url(#${u}ds)">
<g stroke="#fff" stroke-width="24" stroke-linecap="round" fill="none"><path d="M138 206 L136 244"/><path d="M182 206 L184 244"/><path d="M96 156 C 82 170, 84 184, 96 192"/><path d="M226 150 C 244 146, 252 132, 254 116"/></g>
<rect x="86" y="72" width="148" height="148" rx="48" fill="#fff"/>
${limb('M138 206 L136 244')}${limb('M182 206 L184 244')}${foot(130, 248)}${foot(190, 248)}
${limb('M96 156 C 82 170, 84 184, 96 192')}
${limb('M226 150 C 244 146, 252 132, 254 116')}
<path class="m-like" transform="translate(258 82) scale(1.25)" d="M0 8 C0 -2 -14 -4 -14 6 C -14 14 -4 20 0 26 C 4 20 14 14 14 6 C 14 -4 0 -2 0 8 Z" fill="${PINK}" stroke="#fff" stroke-width="5" stroke-linejoin="round" paint-order="stroke"/>${hand(254, 116)}
<rect x="92" y="78" width="136" height="136" rx="44" fill="url(#${u}g)"/>
<path d="M104 120 C 104 98, 116 88, 138 86" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".45"/>
<rect x="130" y="106" width="22" height="50" rx="11" fill="#fff"/>
<path d="M170 134 Q181 120 192 134" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/>
${openSmile(160, 172, 18, 12)}
</g>`,

  // 10 — stop-sign octagon, palm up: it stops the scroll.
  stop: (u) => `${shadow(u, 160, 266)}<g class="m-float">
${limb('M138 214 L136 250')}${limb('M182 214 L184 250')}${foot(130, 254)}${foot(190, 254)}
${limb('M232 160 C 248 172, 252 188, 250 204')}${hand(250, 208)}
<polygon points="${octagon(160, 144, 76)}" fill="url(#${u}g)" stroke="url(#${u}g)" stroke-width="16" stroke-linejoin="round"/>
<clipPath id="${u}c"><polygon points="${octagon(160, 144, 84)}"/></clipPath>
<g clip-path="url(#${u}c)"><rect x="70" y="54" width="180" height="180" fill="url(#${u}sd)"/><ellipse cx="146" cy="70" rx="84" ry="44" fill="url(#${u}gl)"/></g>
<polygon points="${octagon(160, 144, 66)}" fill="none" stroke="#fff" stroke-width="4" stroke-linejoin="round" opacity=".9"/>
${eyes(160, 132, { w: 22, h: 50, gap: 16, dx: 0 })}
<path d="M128 99 L150 102" stroke="#fff" stroke-width="6" stroke-linecap="round"/><path d="M192 99 L170 102" stroke="#fff" stroke-width="6" stroke-linecap="round"/>
${smile(160, 178, 13, 7)}
${wave(88, 150, limb('M88 150 C 70 140, 62 118, 64 96') + `<ellipse cx="44" cy="92" rx="7" ry="12" transform="rotate(-25 44 92)" fill="#fff" stroke="${INK}" stroke-width="5"/><rect x="46" y="62" width="36" height="40" rx="15" fill="#fff" stroke="${INK}" stroke-width="5"/><path d="M56 72 L56 84 M64 70 L64 84 M72 72 L72 84" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`)}
</g>`,
};

export function mascotSvg(id: MascotId, uid = id): string {
  const u = `m${uid}-`;
  return `<svg class="mascot" viewBox="0 0 320 300" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Stopframe Media mascot, ${id} version">${defs(u)}${DRAW[id](u)}</svg>`;
}
