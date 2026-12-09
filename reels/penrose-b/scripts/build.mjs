// Stopframe Media · reel «Análise de anúncio» #1: Penrose Skin, «o ginásio» (1080×1920, HyperFrames, European Portuguese).
// Silent on purpose (Gil, 01/12/2026): no voice and no music yet, the on-screen text tells the breakdown.
// The ad: Penrose Skin, Meta Ad Library id 1115168194428868, live since 21/10/2026, 3:26, 3D animation made with AI.
// Only short fragments of it are shown (scripts/cortar.sh), with the brand named on screen.
//   node scripts/build.mjs   → index.html
import { writeFileSync } from "node:fs";

const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
const AD_LEN = "3:26";

// --- beats: [start, end, sticker, text line 1, text line 2, panel clips [file, source start, length]]
// *word* = highlighted in the brand gradient.
const BEATS = [
  { s: 0, e: 4.2, stk: ["3:26", "duração do anúncio", "IA"], l1: "3 minutos. Feito com *IA.*", l2: "E a marca continua a pagar para o mostrar.", clips: [["c-hook", 0.0, 4.2]] },
  { s: 4.2, e: 8.8, stk: ["GANCHO", "segundo 1", "1"], l1: "Abre com um *insulto:*", l2: "«Desculpa, mas cheiras mal.»", clips: [["c-gancho", 2.4, 4.6]] },
  { s: 8.8, e: 13.6, stk: ["A DOR", "vergonha em público", "2"], l1: "Gozado e expulso do ginásio.", l2: "Não vende um cheiro. Vende fugir da *vergonha.*", clips: [["c-dor-a", 28.6, 2.4], ["c-dor-b", 47.0, 2.4]] },
  { s: 13.6, e: 18.4, stk: ["MISTÉRIO", "sem rótulo", "3"], l1: "O produto só aparece aos *1:21.*", l2: "Como um segredo roubado.", clips: [["c-segredo", 80.5, 4.8]] },
  { s: 18.4, e: 23.2, stk: ["MECANISMO", "porque é que funciona", "4"], l1: "Explica porque é que o perfume *falha:*", l2: "«90% álcool. Evapora em duas horas.»", clips: [["c-mec-a", 95.0, 2.4], ["c-mec-b", 107.0, 2.4]] },
  { s: 23.2, e: 27.4, stk: ["PROVA", "dia a dia", "5"], l1: "Dia 1. Dia 4. Dia 9.", l2: "Não diz que funciona. *Mostra.*", clips: [["c-dia1", 119.6, 1.4], ["c-dia4", 122.6, 1.4], ["c-dia9", 125.6, 1.4]] },
  { s: 27.4, e: 32.0, stk: ["A VOLTA", "o fim responde ao início", "6"], l1: "A rapariga do insulto *volta.*", l2: "A mesma frase, agora colada a ele.", clips: [["c-volta", 159.0, 4.6]] },
  { s: 32.0, e: 36.4, stk: ["PREÇO", "só no fim", "7"], l1: "O preço fica para o *fim:*", l2: "Ao lado de perfumes de 300 dólares, custa 35.", clips: [["c-preco-a", 193.6, 2.0], ["c-preco-b", 197.0, 2.4]] },
  { s: 36.4, e: 40.4, stk: null, l1: "A IA fez as imagens.", l2: "A *história* é que vende.", big2: true, clips: [["c-licao", 179.5, 4.0]] },
];
const END = 40.4;
const D = 45.0;
// end: the jar on the table, then the ad's last frame (the packshot) held as a still
const ENDING = { s: END, e: D, l1: "Queres mais análises *assim?*", l2: "", clips: [["c-fim", 199.7, 1.6]], still: "assets/packshot.jpg" };
const ALL = [...BEATS, ENDING];

// --- words → spans (inline-block so they can move; spaces kept between them)
const words = (line, cls, id) =>
  line.split(/\s+/).filter(Boolean).map((w, j) => {
    const hl = /^\*.*\*$/.test(w) || /^\*/.test(w) || /\*$/.test(w);
    return `<span id="${id}_${j}" class="w${hl ? " hl" : ""}">${w.replace(/\*/g, "")}</span>`;
  }).join(" ");
const textHtml = ALL.map((b, i) => `<div id="tx${i}" class="clip tx" data-start="${b.s}" data-duration="${(b.e - b.s).toFixed(3)}" data-track-index="20"><div class="tx-in"><div class="l1">${words(b.l1, "l1", `a${i}`)}</div>${b.l2 ? `<div class="l2${b.big2 ? " big" : ""}">${words(b.l2, "l2", `b${i}`)}</div>` : ""}</div></div>`).join("\n");

// --- panel: the ad fragments, hard cuts, with a clock that runs with the original ad's time
const panelClips = [];
const stamps = [];
let k = 0, n = 0;
for (const b of ALL) {
  let t = b.s;
  for (const [file, src, len] of b.clips) {
    const d = Math.min(len, b.e - t);
    panelClips.push(`<video id="pv${k}" class="clip pv" data-start="${t.toFixed(3)}" data-duration="${d.toFixed(3)}" data-media-start="0" data-track-index="2" muted playsinline src="assets/clips/${file}.mp4"></video>`);
    // one stamp per second of the original ad (static text, so the clock is a pure function of time)
    if (b !== ENDING) {
      for (let sec = Math.floor(src); sec < src + d - 0.01; sec++) {
        const a = t + Math.max(0, sec - src), z = t + Math.min(d, sec + 1 - src);
        stamps.push(`<div id="ts${n++}" class="clip ts" data-start="${a.toFixed(3)}" data-duration="${(z - a).toFixed(3)}" data-track-index="4"><span class="ts-in">${fmt(sec)} / ${AD_LEN}</span></div>`);
      }
    }
    t += d;
    k++;
  }
  if (b.still && t < b.e - 0.01) {
    panelClips.push(`<div id="pst" class="clip pst" data-start="${t.toFixed(3)}" data-duration="${(b.e - t).toFixed(3)}" data-track-index="3"><img id="pst-img" src="${b.still}" alt=""></div>`);
    b.stillAt = t;
  }
}

// --- stickers on the right edge of the panel
const stickers = BEATS.filter((b) => b.stk).map((b, i) => {
  const [big, small, n] = b.stk;
  return `<div id="st${i}" class="clip stk" data-start="${b.s}" data-duration="${(b.e - b.s).toFixed(3)}" data-track-index="16"><div class="stk-in"><span class="stk-n${n.length > 1 ? " sm" : ""}">${n}</span><span class="stk-t"><b>${big}</b><small>${small}</small></span></div></div>`;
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
const armGroups = (fn) => Object.entries(ARMS).map(([key, a]) => `<g class="arm arm-${key}" opacity="${key === "point" ? 1 : 0}">${fn(...a)}</g>`).join("");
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

// mascot reacts to the beats (no voice, so the mouth only changes with the mood)
const bs = BEATS.map((b) => b.s);
const STATE = {
  arms: [[0, "point"], [bs[3], "think"], [bs[4], "point"], [END, "wave"]],
  eyes: [[0, "open"], [bs[3], "up"], [bs[4], "open"], [END + 0.3, "wink"]],
  mouth: [[0, "smile"], [bs[1] + 0.15, "talk"], [bs[1] + 1.6, "smile"], [bs[6] + 0.2, "grin"], [bs[6] + 2.2, "smile"], [bs[8] + 0.3, "grin"], [bs[8] + 2.0, "smile"], [END + 0.1, "grin"]],
  takes: [...bs.slice(1), END],
  blinks: [2.0, 7.4, 11.9, 20.6, 25.8, 30.9, 35.2, 38.6],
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
  #panel { position: absolute; left: 270px; top: 452px; width: 540px; height: 960px; }
  #panel-in { position: absolute; inset: 0; border-radius: 40px; overflow: hidden; background: #000; box-shadow: 0 0 0 8px #fff, 0 40px 90px rgba(0,0,0,.55); }
  .pv { position: absolute; left: 0; top: 0; width: 540px; height: 960px; object-fit: cover; }
  .pst { position: absolute; left: 0; top: 0; width: 540px; height: 960px; overflow: hidden; }
  .pst img { position: absolute; left: 0; top: 0; width: 540px; height: 960px; object-fit: cover; }
  .ts { position: absolute; right: 18px; bottom: 20px; z-index: 6; }
  .ts-in { display: inline-block; padding: 8px 16px; border-radius: 99px; background: rgba(0,0,0,.62); font-size: 28px; font-weight: 700; font-variant-numeric: tabular-nums; }
  #chip { position: absolute; left: 0; width: 1080px; top: 422px; text-align: center; z-index: 8; }
  #chip-in { display: inline-block; padding: 12px 28px; border-radius: 99px; background: linear-gradient(90deg, #e3166a, #d9530a); font-size: 32px; font-weight: 800; letter-spacing: .05em; box-shadow: 0 0 0 6px #fff; }
  .stk { position: absolute; left: 626px; top: 520px; z-index: 9; }
  .stk-in { display: flex; align-items: center; gap: 14px; padding: 14px 24px 14px 14px; border-radius: 28px; background: #fff; color: ${INK}; box-shadow: 0 18px 40px rgba(0,0,0,.45); }
  .stk-n { width: 70px; height: 70px; flex: none; border-radius: 50%; display: grid; place-items: center; background: linear-gradient(135deg, #e3166a, #d9530a); color: #fff; font-size: 40px; font-weight: 800; }
  .stk-n.sm { font-size: 28px; }
  .stk-t { display: grid; line-height: 1.05; }
  .stk-t b { font-size: 42px; font-weight: 800; letter-spacing: .01em; }
  .stk-t small { font-size: 28px; font-weight: 600; color: #4a4458; }
  /* the breakdown text (no voice): top band, white, one word in the brand gradient (never black) */
  .tx { position: absolute; left: 0; width: 1080px; top: 172px; height: 228px; z-index: 10; display: flex; align-items: flex-end; justify-content: center; }
  .tx-in { max-width: 960px; text-align: center; }
  .l1 { font-size: 60px; font-weight: 800; line-height: 1.06; letter-spacing: -.02em; text-shadow: 0 6px 24px rgba(0,0,0,.55); }
  .l2 { margin-top: 12px; font-size: 40px; font-weight: 600; line-height: 1.18; color: #fff; text-shadow: 0 4px 18px rgba(0,0,0,.55); }
  .l2.big { font-size: 60px; font-weight: 800; line-height: 1.06; letter-spacing: -.02em; }
  .w { display: inline-block; color: #fff; }
  .hl { color: transparent; background-image: linear-gradient(90deg, ${P}, ${O}); -webkit-background-clip: text; background-clip: text; }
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
${panelClips.join("\n")}
${stamps.join("\n")}
  </div></div>
  <div id="chip" class="clip" data-start="0" data-duration="${END}" data-track-index="8"><span id="chip-in">ANÁLISE · PENROSE SKIN</span></div>
${stickers}
${textHtml}
  <div id="mascot" data-layout-allow-overflow><div id="mascot-in">${mascot}</div></div>
  <div id="bubble" class="clip" data-start="${(END + 0.45).toFixed(3)}" data-duration="${(D - END - 0.45).toFixed(3)}" data-track-index="30"><div id="bubble-in"><small>Comenta</small><b>ANÁLISE</b></div></div>
  <div id="brand" class="clip" data-start="${(END + 0.8).toFixed(3)}" data-duration="${(D - END - 0.8).toFixed(3)}" data-track-index="31"><span id="brand-in" style="display:flex;align-items:center;gap:14px"><svg viewBox="0 0 32 32" width="52" height="52"><defs><linearGradient id="lg" x1="3" y1="3" x2="29" y2="29" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${P}"/><stop offset="1" stop-color="${O}"/></linearGradient></defs><rect x="2.5" y="2.5" width="27" height="27" rx="8" fill="url(#lg)"/><rect x="10" y="9" width="4.2" height="14" rx="2.1" fill="#fff"/><rect x="17.8" y="9" width="4.2" height="14" rx="2.1" fill="#fff"/></svg>Stopframe Media</span></div>
</div>
<script>
const tl = gsap.timeline({ paused: true });
const D = ${D}, END = ${END};
const TX = ${JSON.stringify(ALL.map((b) => [b.s, b.e]))};
// text: line 1 word by word, line 2 after it, highlighted word pops, whole block out before the next beat
TX.forEach(([s, e], i) => {
  const a = Array.from(document.querySelectorAll("#tx" + i + " .l1 .w"));
  const b = Array.from(document.querySelectorAll("#tx" + i + " .l2 .w"));
  const t0 = s + (i === 0 ? 0.12 : 0.06);
  a.forEach((w, j) => tl.fromTo(w, { y: 26, opacity: 0 }, { y: 0, opacity: 1, duration: 0.24, ease: "back.out(2)" }, t0 + j * 0.05));
  const t1 = t0 + a.length * 0.05 + 0.3;
  b.forEach((w, j) => tl.fromTo(w, { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.22, ease: "power2.out" }, t1 + j * 0.03));
  document.querySelectorAll("#tx" + i + " .hl").forEach((w) => {
    const inL2 = w.parentElement.classList.contains("l2");
    const at = (inL2 ? t1 + b.length * 0.03 : t0 + a.length * 0.05) + 0.25;
    tl.fromTo(w, { scale: 1 }, { scale: 1.12, duration: 0.12, ease: "power2.out", yoyo: true, repeat: 1 }, at);
  });
  if (e < D) tl.to("#tx" + i + " .tx-in", { opacity: 0, duration: 0.12, ease: "power2.in" }, e - 0.12);
});
// chip pops at the start
tl.fromTo("#chip-in", { scale: 0.4, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.35, ease: "back.out(2.2)" }, 0.05);
// stickers pop in on each beat, tilt, pop out before the next
${JSON.stringify(BEATS.filter((b) => b.stk).map((b) => [b.s, b.e]))}.forEach(([s, e], i) => {
  tl.fromTo("#st" + i + " .stk-in", { scale: 0.3, rotation: -12, opacity: 0 }, { scale: 1, rotation: [3, -4, 3, -3, 4, -3, 3, -4][i], opacity: 1, duration: 0.4, ease: "back.out(2)" }, s + 0.25);
  tl.to("#st" + i + " .stk-in", { scale: 0.6, opacity: 0, duration: 0.16, ease: "power2.in" }, e - 0.17);
});
// the panel bumps on every new beat
tl.set("#panel-in", { scale: 1 }, 0);
${JSON.stringify(BEATS.slice(1).map((b) => b.s))}.forEach((s) => tl.fromTo("#panel-in", { scale: 0.965 }, { scale: 1, duration: 0.3, ease: "back.out(2)" }, s));
// the held packshot drifts in slowly
tl.fromTo("#pst-img", { scale: 1 }, { scale: 1.08, duration: ${(D - (ENDING.stillAt ?? D)).toFixed(3)}, ease: "none", transformOrigin: "50% 55%" }, ${ENDING.stillAt ?? D});
// end card: the ad shrinks to the top, the mascot walks to the centre and waves
tl.fromTo("#panel", { scale: 1 }, { scale: 0.52, duration: 0.55, ease: "power3.inOut", transformOrigin: "50% 0%" }, END);
tl.fromTo("#mascot", { x: 0, y: 0, scale: 1 }, { x: 320, y: -300, scale: 1.12, duration: 0.6, ease: "power3.inOut", transformOrigin: "50% 100%" }, END + 0.05);
tl.fromTo("#bubble-in", { scale: 0.3, opacity: 0, rotation: -8 }, { scale: 1, opacity: 1, rotation: -3, duration: 0.45, ease: "back.out(2)", transformOrigin: "0% 100%" }, END + 0.45);
tl.fromTo("#brand-in", { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.3, ease: "power2.out" }, END + 0.8);
// mascot: squash on every beat, bobs, blinks, changes mood
const take = (s) => {
  tl.to("#mascot-in", { scaleY: 0.92, scaleX: 1.05, duration: 0.08, ease: "power2.out", transformOrigin: "50% 100%" }, s);
  tl.to("#mascot-in", { scaleY: 1.04, scaleX: 0.98, duration: 0.12, ease: "power2.out" }, s + 0.08);
  tl.to("#mascot-in", { scaleY: 1, scaleX: 1, duration: 0.14, ease: "power2.inOut" }, s + 0.2);
};
tl.fromTo("#mascot-in", { y: 260 }, { y: 0, duration: 0.5, ease: "back.out(1.6)" }, 0.1);
take(0.6);
${JSON.stringify(STATE.takes)}.forEach(take);
tl.set("#m-body", { y: 0 }, 0);
for (let s = 0.8; s < D - 0.8; s += 0.8) tl.to("#m-body", { y: -7, duration: 0.4, ease: "sine.inOut", yoyo: true, repeat: 1 }, s);
const set = (sel, on, s) => tl.set(sel, { opacity: on ? 1 : 0 }, s);
const ARMS = ["rest", "point", "wave", "think"];
${JSON.stringify(STATE.arms)}.forEach(([s, a]) => ARMS.forEach((k) => set(".arm-" + k, k === a, s)));
const EYES = ["open", "up", "wink"];
${JSON.stringify(STATE.eyes)}.forEach(([s, e]) => EYES.forEach((k) => set("#e-" + k, k === e, s)));
const MOUTHS = ["smile", "talk", "grin"];
${JSON.stringify(STATE.mouth)}.forEach(([s, m]) => MOUTHS.forEach((k) => set("#mo-" + k, k === m, s)));
tl.set("#e-open", { scaleY: 1, transformOrigin: "50% 50%" }, 0);
${JSON.stringify(STATE.blinks)}.forEach((b) => tl.to("#e-open", { scaleY: 0.12, duration: 0.06, yoyo: true, repeat: 1, ease: "power1.inOut" }, b));
// wave: the raised arm swings around the shoulder
for (let s = END + 0.2, k = 0; s < D - 0.4; s += 0.36, k++) tl.to(".arm-wave", { rotation: k % 2 ? 6 : -16, svgOrigin: "214 150", duration: 0.36, ease: "sine.inOut" }, s);
window.__timelines = window.__timelines || {};
window.__timelines["main"] = tl;
</script>
</body></html>`;
writeFileSync("index.html", html);
console.log(`index.html: ${D}s, ${BEATS.length} beats + end, ${panelClips.length} ad fragments, silent`);
