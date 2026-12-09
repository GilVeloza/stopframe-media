// Stopframe Lab · test reel 02 «Análise de anúncio», European Portuguese version (1080×1920, HyperFrames).
// Voice: macOS «Joana» (pt-PT), because ElevenLabs had no credits left until 8/12/2026; words aligned with scripts/alinhar.py.
// Format copied from what US ad agencies and creative strategists post: the ad big on screen, a host commenting over it
// (green-screen style, here our Sticker mascot), and a breakdown of why it works. The ad is ours: Bruma, a fictional brand
// made with AI (Gemini/Flow), so no one else's ad is shown. Voice: Kokoro af_heart (local, free).
//   node scripts/build.mjs   → index.html
import { readFileSync, writeFileSync } from "node:fs";

const OFF = 0.2; // the voice starts 0.2 s in (a caption at 0 s looks pre-existing)
const D = 26.7;
const T = (s) => +(s + OFF).toFixed(3);

// --- words: script tokens (display) + transcript times (Parakeet) by position
const script = readFileSync("guion-limpio.txt", "utf8").split(/\s+/).filter(Boolean);
const tr = JSON.parse(readFileSync("assets/palabras.json", "utf8"));
const words = (Array.isArray(tr) ? tr : tr.words).map((w, i) => ({ text: script[i] ?? w.text, a: T(w.start), b: T(w.end) }));
if (words.length !== script.length) throw new Error(`words ${words.length} vs script ${script.length}`);
const W = (re, n = 1) => {
  let k = 0;
  const w = words.find((x) => re.test(x.text) && ++k === n);
  if (!w) throw new Error(`word ${re}`);
  return w;
};

// --- beats (anchored to words)
const t = {
  actors: W(/^atores/).a, camera: W(/^câmara/).a, studio: W(/^estúdio/).a,
  so: W(/^Então/).a, one: W(/^Um:/).a, face: W(/^cara$/).a, product: W(/^produto$/).a,
  two: W(/^Dois:/).a, logo: W(/^logótipo$/).a, three: W(/^Três:/).a, proof: W(/^prova/).a,
  four: W(/^Quatro:/).a, idea: W(/^ideia/).a, want: W(/^Queres$/).a, audit: W(/^ANÁLISE/).a,
};
const END = t.want;

// --- caption groups: 2–3 words, break at sentence ends
const groups = [];
let g = [];
for (const w of words) {
  g.push(w);
  if (g.length === 3 || /[.?!:,]$/.test(w.text)) { groups.push(g); g = []; }
}
if (g.length) groups.push(g);
const capHtml = groups.map((g, i) => {
  const s = +(g[0].a - 0.04).toFixed(3);
  const next = groups[i + 1];
  const e = +Math.min(next ? next[0].a - 0.04 : D, g[g.length - 1].b + 0.35).toFixed(3);
  g.s = s; g.e = e;
  return `<div id="cap${i}" class="clip cap" data-start="${s}" data-duration="${(e - s).toFixed(3)}" data-track-index="20"><div class="cap-in">${g.map((w, j) => `<span id="w${i}_${j}" class="w">${w.text}</span>`).join(" ")}</div></div>`;
}).join("\n");

// --- mascot (Sticker version: arms and legs behind the body, see personaje/poses.html)
const INK = "#1c1530", P = "#FF2E7E", O = "#FF7A1A";
const B = { x: 92, y: 74, w: 136, h: 136, r: 44 };
const rr = (pad = 0) => `x="${B.x - pad}" y="${B.y - pad}" width="${B.w + pad * 2}" height="${B.h + pad * 2}" rx="${B.r + pad}"`;
const limbW = (d, hx, hy) => `<path d="${d}" fill="none" stroke="#fff" stroke-width="23" stroke-linecap="round"/><circle cx="${hx}" cy="${hy}" r="17" fill="#fff"/>`;
const limbI = (d, hx, hy) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><circle cx="${hx}" cy="${hy}" r="10.5" fill="${INK}"/>`;
const legW = (x, dx) => `<path d="M${x} 196 L${x + dx} 244" fill="none" stroke="#fff" stroke-width="23" stroke-linecap="round"/><ellipse cx="${x + dx * 2.6}" cy="248" rx="20" ry="12" fill="#fff"/>`;
const legI = (x, dx) => `<path d="M${x} 196 L${x + dx} 244" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><ellipse cx="${x + dx * 2.6}" cy="248" rx="15" ry="7.5" fill="${INK}"/>`;
const ARMS = {
  rest: ["M208 160 C 242 162, 258 180, 256 204", 256, 208],
  point: ["M206 152 C 236 146, 250 130, 254 108", 255, 102],
  wave: ["M206 150 C 236 140, 254 120, 258 98", 259, 92],
  think: ["M204 162 C 252 160, 262 116, 238 88", 238, 86],
};
const ARM_L = ["M112 160 C 78 162, 62 180, 64 204", 64, 208];
const armGroups = (fn) => Object.entries(ARMS).map(([k, a]) => `<g class="arm arm-${k}" opacity="${k === "point" ? 1 : 0}">${fn(...a)}</g>`).join("");
const eye = (x, y = 109, h = 50) => `<rect x="${x}" y="${y}" width="22" height="${h}" rx="11" fill="#fff"/>`;
const mascot = `<svg id="m-svg" viewBox="20 40 280 230" width="440" height="361" xmlns="http://www.w3.org/2000/svg" overflow="visible">
<defs><linearGradient id="m-g" x1="${B.x}" y1="${B.y}" x2="${B.x + B.w}" y2="${B.y + B.h}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${P}"/><stop offset="1" stop-color="${O}"/></linearGradient></defs>
<ellipse id="m-shadow" cx="160" cy="262" rx="58" ry="7" fill="#000" opacity=".35"/>
<g id="m-body">
${legW(138, -2)}${legW(182, 2)}${limbW(...ARM_L)}${armGroups(limbW)}
<rect ${rr(6)} fill="#fff"/>
${legI(138, -2)}${legI(182, 2)}${limbI(...ARM_L)}${armGroups(limbI)}
<rect ${rr()} fill="url(#m-g)"/>
<path d="M${B.x + 12} ${B.y + 44} C ${B.x + 12} ${B.y + 22}, ${B.x + 24} ${B.y + 10}, ${B.x + 46} ${B.y + 8}" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".45"/>
<g id="e-open">${eye(130)}${eye(168)}</g>
<g id="e-up" opacity="0">${eye(124, 100, 44)}${eye(162, 100, 44)}</g>
<g id="e-wink" opacity="0">${eye(130)}<path d="M168 136 Q179 120 190 136" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/></g>
<path id="mo-smile" d="M147 172 Q160 184 173 172" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>
<g id="mo-talk" opacity="0"><ellipse cx="160" cy="178" rx="9" ry="10" fill="${INK}"/><ellipse cx="160" cy="183" rx="5" ry="3.5" fill="#ff6fa8"/></g>
<g id="mo-grin" opacity="0"><path d="M143 168 Q160 194 177 168 Z" fill="${INK}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M152 180 Q160 175 168 180 Q160 187 152 180 Z" fill="#ff6fa8"/></g>
</g>
</svg>`;

// --- crossed-out icons for the hook (no actors, no camera, no studio)
const icon = {
  actor: `<circle cx="40" cy="30" r="12" fill="none" stroke="#fff" stroke-width="6"/><path d="M18 66 C 20 48, 60 48, 62 66" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>`,
  camera: `<rect x="12" y="26" width="46" height="34" rx="7" fill="none" stroke="#fff" stroke-width="6"/><path d="M58 38 L70 30 L70 56 L58 48" fill="none" stroke="#fff" stroke-width="6" stroke-linejoin="round"/><circle cx="35" cy="43" r="8" fill="none" stroke="#fff" stroke-width="5"/>`,
  studio: `<path d="M22 22 L58 22 L50 46 L30 46 Z" fill="none" stroke="#fff" stroke-width="6" stroke-linejoin="round"/><path d="M40 46 L40 68 M28 68 L52 68" stroke="#fff" stroke-width="6" stroke-linecap="round"/>`,
};
const hookIcon = (k, i, s) => `<div id="hi-${k}" class="clip hicon" data-start="${s}" data-duration="${(t.so - s).toFixed(3)}" data-track-index="${12 + i}" style="top:${440 + i * 150}px"><div class="hicon-in"><svg viewBox="0 0 80 80" width="96" height="96">${icon[k]}<path class="slash" d="M10 70 L70 10" stroke="#fff" stroke-width="7" stroke-linecap="round"/></svg></div></div>`;

// --- numbered stickers
const stickers = [
  ["s1", "1", "GANCHO", "cara + produto, 0–1 s", t.one, t.two],
  ["s2", "2", "MARCA", "logótipo antes dos 3 s", t.two, t.three],
  ["s3", "3", "PROVA", "mostra, não digas", t.three, t.four],
  ["s4", "4", "ÂNGULOS", "uma ideia, cinco formas", t.four, END],
].map(([id, n, big, small, s, e], i) => `<div id="${id}" class="clip stk" data-start="${s}" data-duration="${(e - s).toFixed(3)}" data-track-index="16"><div class="stk-in"><span class="stk-n">${n}</span><span class="stk-t"><b>${big}</b><small>${small}</small></span></div></div>`).join("\n");

// --- the ad inside the panel: clips, stills and montage
const M = [
  ["ugc", 3.0, "UGC"], ["train", 0.4, "HISTÓRIA"], ["unbox", 0.4, "UNBOXING"], ["review", 0.4, "OPINIÃO"], ["everywhere", 0.4, "DIA A DIA"],
];
const mStart = t.four, mLen = (END - t.four) / M.length;
const vid = (id, src, s, d, ms = 0) => `<video id="${id}" class="clip pv" data-start="${s}" data-duration="${d.toFixed(3)}" data-media-start="${ms}" data-track-index="2" muted playsinline src="assets/clips/${src}.mp4"></video>`;
const panelClips = [
  vid("pv-hook", "logo", 0, t.so),
  vid("pv-ugc", "ugc", t.so, t.one - t.so, 0.8),
  `<div id="pv-still1" class="clip pst" data-start="${t.one}" data-duration="${(t.two - t.one).toFixed(3)}" data-track-index="3"><img id="pst1-img" src="assets/still-0.3.jpg" alt=""></div>`,
  `<div id="pv-still2" class="clip pst" data-start="${t.two}" data-duration="${(t.three - t.two).toFixed(3)}" data-track-index="3"><img id="pst2-img" src="assets/still-2.0.jpg" alt=""></div>`,
  vid("pv-steam", "steam", t.three, t.four - t.three, 1.2),
  ...M.map(([c, ms], i) => vid(`pv-m${i}`, c, +(mStart + i * mLen).toFixed(3), mLen, ms)),
  vid("pv-end", "logo", END, D - END, 0),
].join("\n");
const angleLabels = M.map(([, , label], i) => `<div id="al${i}" class="clip alab" data-start="${(mStart + i * mLen).toFixed(3)}" data-duration="${mLen.toFixed(3)}" data-track-index="4"><span class="alab-in">${label}</span></div>`).join("\n");
// circles over the stills, in panel pixels (600×1066): face, bottle, logo
const ring = (id, s, e, cx, cy, rx, ry, rot = 0) => `<svg id="${id}" class="clip ring" data-start="${s}" data-duration="${(e - s).toFixed(3)}" data-track-index="5" viewBox="0 0 600 1066" width="600" height="1066"><ellipse class="ring-e" cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" transform="rotate(${rot} ${cx} ${cy})" pathLength="1"/></svg>`;
const rings = [
  ring("r-face", t.face, t.two, 300, 300, 150, 190),
  ring("r-bottle", t.product, t.two, 414, 704, 108, 236, -6),
].join("\n");

// --- sound effects (CC0 recordings from The Silicon Guys, public/ep02/sfx)
const sfx = [];
const pops = ["pop", "blip", "bolha"];
let pi = 0;
const pop = (s) => sfx.push(["pop", pops[pi++ % pops.length], s, 0.4]);
const swish = ["whoosh", "swoosh"];
let wi = 0;
const whoosh = (s) => sfx.push(["wh", swish[wi++ % 2], s - 0.08, 0.32]);
pop(0.3); pop(t.actors + 0.03); pop(t.camera + 0.03); pop(t.studio + 0.03);
whoosh(t.so); whoosh(t.one); whoosh(t.three); whoosh(t.four); whoosh(END);
for (const s of [t.one, t.two, t.three, t.four]) pop(s + 0.06);
pop(END + 0.5);
const dur = { pop: 0.105, blip: 0.48, bolha: 0.6, whoosh: 0.52, swoosh: 0.315 };
const sfxHtml = sfx.map(([k, f, s, v], i) => `<audio id="fx${i}" class="clip" data-start="${s.toFixed(3)}" data-duration="${dur[f]}" data-track-index="${40 + i}" data-volume="${v}" src="assets/sfx/${f}.mp3"></audio>`).join("\n");

// --- mascot keyed states
const mouthKeys = [];
for (const w of words) {
  mouthKeys.push([w.a, "talk"]);
  mouthKeys.push([+(w.a + Math.max(0.07, Math.min(0.16, (w.b - w.a) * 0.55))).toFixed(3), w.a >= END ? "grin" : "smile"]);
}
mouthKeys.push([END - 0.01, "grin"]);
mouthKeys.sort((x, y) => x[0] - y[0]);
const STATE = {
  arms: [[0, "point"], [t.so, "think"], [t.one, "point"], [END, "wave"]],
  eyes: [[0, "open"], [t.so, "up"], [t.one, "open"], [END + 0.3, "wink"]],
  takes: [t.so, t.one, END],
  blinks: [1.9, 8.4, 11.9, 15.4, 18.6].filter((b) => !(b > t.so && b < t.one)),
};

const html = `<!doctype html>
<html lang="pt-PT" data-resolution="portrait">
<head><meta charset="UTF-8" /><meta name="viewport" content="width=1080, height=1920" />
<script src="https://cdn.jsdelivr.net/npm/gsap@3.14.2/dist/gsap.min.js"></script>
<style>
  @font-face { font-family: "Plus Jakarta Sans"; src: url("assets/fonts/plus-jakarta-sans.woff2") format("woff2"); font-weight: 200 800; }
  * { margin: 0; padding: 0; box-sizing: border-box; }
  html, body { width: 1080px; height: 1920px; overflow: hidden; background: #0d0a0f; }
  #root { position: absolute; left: 0; top: 0; width: 1080px; height: 1920px; overflow: hidden; font-family: "Plus Jakarta Sans", sans-serif; color: #fff; }
  #bg { position: absolute; inset: 0; background:
    radial-gradient(620px 520px at 12% 14%, rgba(255,46,126,.28), transparent 70%),
    radial-gradient(700px 600px at 92% 78%, rgba(255,122,26,.24), transparent 70%), #0d0a0f; }
  /* the ad panel: a phone-shaped sticker */
  #panel { position: absolute; left: 240px; top: 360px; width: 600px; height: 1066px; }
  #panel-in { position: absolute; inset: 0; border-radius: 44px; overflow: hidden; background: #000; box-shadow: 0 0 0 8px #fff, 0 40px 90px rgba(0,0,0,.55); }
  .pv { position: absolute; left: 0; top: 0; width: 600px; height: 1066px; object-fit: cover; }
  .pst { position: absolute; left: 0; top: 0; width: 600px; height: 1066px; overflow: hidden; }
  .pst img { position: absolute; left: 0; top: 0; width: 600px; height: 1066px; object-fit: cover; }
  .ring { position: absolute; left: 0; top: 0; }
  .ring-e { fill: none; stroke: #fff; stroke-width: 9; stroke-linecap: round; stroke-dasharray: 1; stroke-dashoffset: 1; filter: drop-shadow(0 0 10px rgba(255,46,126,.9)); }
  #aitag { position: absolute; left: 50%; top: 52px; translate: -50% 0; white-space: nowrap; padding: 8px 16px; border-radius: 99px; background: rgba(0,0,0,.6); font-size: 28px; font-weight: 700; z-index: 6; }
  .alab { position: absolute; left: 0; width: 600px; top: 900px; text-align: center; z-index: 6; }
  .alab-in { display: inline-block; padding: 12px 28px; border-radius: 99px; background: #fff; color: ${INK}; font-size: 44px; font-weight: 800; letter-spacing: .02em; }
  #chip { position: absolute; left: 0; width: 1080px; top: 330px; text-align: center; z-index: 8; }
  #chip-in { display: inline-block; padding: 12px 30px; border-radius: 99px; background: linear-gradient(90deg, #e3166a, #d9530a); font-size: 36px; font-weight: 800; letter-spacing: .06em; box-shadow: 0 0 0 6px #fff; }
  .hicon { position: absolute; left: 862px; width: 132px; height: 132px; z-index: 9; }
  .hicon-in { width: 132px; height: 132px; border-radius: 50%; background: linear-gradient(135deg, #e3166a, #d9530a); box-shadow: 0 0 0 7px #fff, 0 16px 30px rgba(0,0,0,.4); display: grid; place-items: center; }
  .stk { position: absolute; left: 596px; top: 484px; z-index: 9; }
  .stk-in { display: flex; align-items: center; gap: 16px; padding: 16px 26px 16px 16px; border-radius: 30px; background: #fff; color: ${INK}; box-shadow: 0 18px 40px rgba(0,0,0,.45); }
  .stk-n { width: 76px; height: 76px; border-radius: 50%; display: grid; place-items: center; background: linear-gradient(135deg, #e3166a, #d9530a); color: #fff; font-size: 44px; font-weight: 800; }
  .stk-t { display: grid; line-height: 1.05; }
  .stk-t b { font-size: 46px; font-weight: 800; letter-spacing: .01em; }
  .stk-t small { font-size: 28px; font-weight: 600; color: #4a4458; }
  /* captions: top band, white, the spoken word in the brand gradient (never black) */
  .cap { position: absolute; left: 0; width: 1080px; top: 186px; text-align: center; z-index: 10; overflow: visible; }
  .cap-in { display: inline-block; max-width: 960px; font-size: 76px; font-weight: 800; line-height: 1.05; letter-spacing: -.02em; text-shadow: 0 6px 24px rgba(0,0,0,.55); }
  .w { display: inline-block; margin: 0 .11em; color: #fff; background-image: linear-gradient(90deg, ${P}, ${O}); -webkit-background-clip: text; background-clip: text; }
  #mascot { position: absolute; left: -24px; top: 1250px; width: 440px; height: 361px; z-index: 12; }
  #mascot-in { position: absolute; inset: 0; }
  #bubble { position: absolute; left: 700px; top: 930px; z-index: 13; }
  #bubble-in { padding: 22px 34px; border-radius: 34px 34px 34px 8px; background: #fff; color: ${INK}; box-shadow: 0 0 0 6px ${INK}, 10px 10px 0 6px ${INK}; text-align: left; }
  #bubble-in small { display: block; font-size: 34px; font-weight: 700; }
  #bubble-in b { display: block; font-size: 62px; font-weight: 800; letter-spacing: .01em; line-height: 1; background: linear-gradient(90deg, ${P}, ${O}); -webkit-background-clip: text; background-clip: text; color: transparent; }
  #brand { position: absolute; left: 712px; top: 1160px; z-index: 13; display: flex; align-items: center; gap: 14px; font-size: 38px; font-weight: 700; letter-spacing: -.02em; }
</style>
</head>
<body>
<div id="root" data-composition-id="main" data-start="0" data-duration="${D}" data-width="1080" data-height="1920">
  <div id="bg"></div>
  <div id="panel" data-layout-allow-overflow><div id="panel-in">
${panelClips}
${rings}
${angleLabels}
    <div id="aitag">Feito com IA · marca fictícia</div>
  </div></div>
  <div id="chip" class="clip" data-start="0" data-duration="${END}" data-track-index="8"><span id="chip-in">ANÁLISE DE ANÚNCIO</span></div>
${["actor", "camera", "studio"].map((k, i) => hookIcon(k, i, [t.actors, t.camera, t.studio][i])).join("\n")}
${stickers}
${capHtml}
  <div id="mascot" data-layout-allow-overflow><div id="mascot-in">${mascot}</div></div>
  <div id="bubble" class="clip" data-start="${(END + 0.45).toFixed(3)}" data-duration="${(D - END - 0.45).toFixed(3)}" data-track-index="30"><div id="bubble-in"><small>Comenta</small><b>ANÁLISE</b></div></div>
  <div id="brand" class="clip" data-start="${(END + 0.8).toFixed(3)}" data-duration="${(D - END - 0.8).toFixed(3)}" data-track-index="31"><span id="brand-in" style="display:flex;align-items:center;gap:14px"><svg viewBox="0 0 32 32" width="52" height="52"><defs><linearGradient id="lg" x1="3" y1="3" x2="29" y2="29" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${P}"/><stop offset="1" stop-color="${O}"/></linearGradient></defs><rect x="2.5" y="2.5" width="27" height="27" rx="8" fill="url(#lg)"/><rect x="10" y="9" width="4.2" height="14" rx="2.1" fill="#fff"/><rect x="17.8" y="9" width="4.2" height="14" rx="2.1" fill="#fff"/></svg>Stopframe Lab</span></div>
  <audio id="voz" class="clip" data-start="${OFF}" data-duration="24.0" data-track-index="36" data-volume="1" src="assets/voz.wav"></audio>
  <audio id="musica" class="clip" data-start="0" data-duration="${D}" data-track-index="37" data-volume="0.14" data-fade-in="0.2" data-fade-out="1.2" src="assets/musica.wav"></audio>
${sfxHtml}
</div>
<script>
const tl = gsap.timeline({ paused: true });
const D = ${D};
const W = ${JSON.stringify(groups.map((g) => g.map((w) => [w.a, w.b])))};
const G = ${JSON.stringify(groups.map((g) => [g.s, g.e]))};
// captions: group in, active word in the gradient with a small pop, hard kill at the end
G.forEach(([s, e], i) => {
  const el = "#cap" + i + " .cap-in";
  tl.fromTo(el, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.12, ease: "power2.out" }, s);
  W[i].forEach(([a, b], j) => {
    const w = "#w" + i + "_" + j;
    tl.set(w, { color: "rgba(255,255,255,0)" }, a);
    tl.fromTo(w, { scale: 1 }, { scale: 1.08, duration: 0.08, ease: "power2.out" }, a);
    const off = j + 1 < W[i].length ? W[i][j + 1][0] : e;
    tl.set(w, { color: "#fff", scale: 1 }, Math.min(off, e - 0.01));
  });
  tl.to(el, { opacity: 0, duration: 0.1, ease: "power2.in" }, e - 0.1);
});
// chip and hook icons
tl.set("#chip-in", { scale: 1 }, 0);
tl.to("#chip-in", { scale: 1.1, duration: 0.12, ease: "power2.out", yoyo: true, repeat: 1 }, 0.25);
["actor", "camera", "studio"].forEach((k, i) => {
  const s = [${t.actors}, ${t.camera}, ${t.studio}][i];
  tl.fromTo("#hi-" + k + " .hicon-in", { scale: 0, rotation: -25 }, { scale: 1, rotation: [-6, 4, -3][i], duration: 0.38, ease: "back.out(2.4)" }, s);
  tl.fromTo("#hi-" + k + " .slash", { attr: { "stroke-dasharray": "0 90" } }, { attr: { "stroke-dasharray": "90 90" }, duration: 0.18, ease: "power2.out" }, s + 0.16);
  tl.to("#hi-" + k + " .hicon-in", { scale: 0, duration: 0.18, ease: "power2.in" }, ${t.so} - 0.2);
});
// stickers pop in on the number, tilt, pop out before the next
${JSON.stringify([["s1", t.one, t.two], ["s2", t.two, t.three], ["s3", t.three, t.four], ["s4", t.four, END]])}.forEach(([id, s, e], i) => {
  tl.fromTo("#" + id + " .stk-in", { scale: 0.3, rotation: -12, opacity: 0 }, { scale: 1, rotation: [4, -3, 3, -4][i], opacity: 1, duration: 0.4, ease: "back.out(2)" }, s);
  tl.to("#" + id + " .stk-in", { scale: 0.6, opacity: 0, duration: 0.16, ease: "power2.in" }, e - 0.17);
});
// circles draw on the still: face, then the bottle
tl.fromTo("#r-face .ring-e", { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.45, ease: "power2.out" }, ${t.face});
tl.fromTo("#r-bottle .ring-e", { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.45, ease: "power2.out" }, ${t.product});
tl.fromTo("#pst1-img", { scale: 1 }, { scale: 1.05, duration: ${(t.two - t.one).toFixed(3)}, ease: "none", transformOrigin: "50% 45%" }, ${t.one});
// punch-in on the logo
tl.fromTo("#pst2-img", { scale: 1 }, { scale: 2.3, duration: 0.55, ease: "power3.inOut", transformOrigin: "72% 70%" }, ${t.logo} - 0.1);
// angle labels in the montage
for (let i = 0; i < ${M.length}; i++) tl.fromTo("#al" + i + " .alab-in", { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.14, ease: "power2.out" }, ${mStart} + i * ${mLen} + 0.02);
// end card: the ad shrinks to the top, the mascot walks to the centre and waves
tl.fromTo("#panel", { scale: 1, x: 0 }, { scale: 0.52, x: 0, duration: 0.55, ease: "power3.inOut", transformOrigin: "50% 0%" }, ${END});
tl.fromTo("#mascot", { x: 0, y: 0, scale: 1 }, { x: 320, y: -300, scale: 1.12, duration: 0.6, ease: "power3.inOut", transformOrigin: "50% 100%" }, ${END} + 0.05);
tl.fromTo("#bubble-in", { scale: 0.3, opacity: 0, rotation: -8 }, { scale: 1, opacity: 1, rotation: -3, duration: 0.45, ease: "back.out(2)", transformOrigin: "0% 100%" }, ${END} + 0.45);
tl.fromTo("#brand-in", { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.3, ease: "power2.out" }, ${END} + 0.8);
// mascot: enters from below, bobs, takes on mood changes, blinks, talks
const take = (s) => {
  tl.to("#mascot-in", { scaleY: 0.92, scaleX: 1.05, duration: 0.08, ease: "power2.out", transformOrigin: "50% 100%" }, s);
  tl.to("#mascot-in", { scaleY: 1.04, scaleX: 0.98, duration: 0.12, ease: "power2.out" }, s + 0.08);
  tl.to("#mascot-in", { scaleY: 1, scaleX: 1, duration: 0.14, ease: "power2.inOut" }, s + 0.2);
};
tl.set("#mascot-in", { y: 0 }, 0);
take(0.15);
tl.set("#m-body", { y: 0 }, 0);
for (let s = 0.6; s < D - 0.8; s += 0.8) tl.to("#m-body", { y: -7, duration: 0.4, ease: "sine.inOut", yoyo: true, repeat: 1 }, s);

${JSON.stringify(STATE.takes)}.forEach(take);
const set = (sel, on, s) => tl.set(sel, { opacity: on ? 1 : 0 }, s);
const ARMS = ["rest", "point", "wave", "think"];
${JSON.stringify(STATE.arms)}.forEach(([s, a]) => ARMS.forEach((k) => set(".arm-" + k, k === a, s)));
const EYES = ["open", "up", "wink"];
${JSON.stringify(STATE.eyes)}.forEach(([s, e]) => EYES.forEach((k) => set("#e-" + k, k === e, s)));
tl.set("#e-open", { x: 0, y: 0, scaleY: 1, transformOrigin: "50% 50%" }, 0);
${JSON.stringify(STATE.blinks)}.forEach((b) => tl.to("#e-open", { scaleY: 0.12, duration: 0.06, yoyo: true, repeat: 1, ease: "power1.inOut" }, b));
tl.to("#e-open", { x: 4, y: -3, duration: 0.2 }, 0.4);
// wave: the raised arm swings around the shoulder
for (let s = ${END} + 0.2, k = 0; s < D - 0.4; s += 0.36, k++) tl.to(".arm-wave", { rotation: k % 2 ? 6 : -16, svgOrigin: "214 150", duration: 0.36, ease: "sine.inOut" }, s);
const MO = ${JSON.stringify(mouthKeys)};
let ant = "smile";
for (const [s, m] of MO) { if (m === ant) continue; set("#mo-" + ant, false, s); set("#mo-" + m, true, s); ant = m; }
window.__timelines = window.__timelines || {};
window.__timelines["main"] = tl;
</script>
</body></html>`;
writeFileSync("index.html", html);
console.log(`index.html: ${D}s, ${words.length} words, ${groups.length} caption groups, ${sfx.length} sfx; END at ${END}`);
