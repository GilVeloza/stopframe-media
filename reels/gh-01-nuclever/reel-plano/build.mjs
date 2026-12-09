// Stopframe Media · reel GetHookd 01 «o esqueleto que bebe cerveja» (Nuclever Homme, Meta 1496992828949290), Tomás in the «luz» look.
// Same structure as reels/tomas-hook (Gil): the ad plays full screen with its sound and nothing on top, then shrinks into the phone
// Tomás holds while he explains the hook; the phone shows the ad's 4 phases on the words, the same skeleton trick from another brand
// (Sacred Roots, Meta 1156390716898956, active since 24 Oct 2026 = the proof card), the lesson, our own AI ads and the site.
// Voice: pt-BR «Lucas» (../guiao.json → scripts/gerar-voz.py → ../assets/voz.*); nos + cta blocks reused from tomas-hook.
// Clips: bash ../scripts/cortar.sh.   Build: LOOK=luz node build.mjs   then   sh ../../hf render --crf 12 -o out/x.mp4
import fs from "node:fs";
import { envelope, visemesAudio, wordsFrom } from "../../lib/lipsync.mjs";
import { tomasRig } from "../../lib/tomas-rig.mjs";

const HERE = new URL(".", import.meta.url).pathname;
const VJ = JSON.parse(fs.readFileSync(HERE + "../assets/voz.json", "utf8"));
fs.copyFileSync(HERE + "../assets/voz.wav", HERE + "assets/voz.wav");
const { head, torso, hands, BG, DEFS, BASE_CSS, LOOK_CSS } = tomasRig();
const LOOK = process.env.LOOK || "plano";
const LUZ = LOOK === "luz";

const T = 4.6;                      // Tomás appears, the ad becomes the phone
const VS = T + 0.05;                // voice starts
const D = +(VS + VJ.duracao + 1.7).toFixed(2);
const B = Object.fromEntries(VJ.blocos.map((b) => [b.id, { ...b, a: VS + b.start, b: VS + b.start + b.dur, words: wordsFrom(b.alignment, VS) }]));
const norm = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "");
function W(block, text, nth = 1) {
  const n = norm(text);
  const hits = B[block].words.filter((w) => norm(w.text) === n);
  if (!hits[nth - 1]) throw new Error(`word «${text}» not in block ${block}`);
  return hits[nth - 1];
}

// ---------- lip sync (all blocks), ends on a smile ----------
let MOUTH_KEYS = [];
// mouth: per video frame from the real audio (lag measured per block, loudness = how open), pt-BR letter rules
const ENV = envelope(fs.readFileSync(HERE + "../assets/voz.wav"));
const SHIFTS = [];
for (const b of VJ.blocos) { const k = visemesAudio(b.alignment, VS, ENV, { from: b.start - 0.05, to: b.start + b.dur + 0.05 }); SHIFTS.push(k.shift); MOUTH_KEYS.push(...k); }
MOUTH_KEYS.sort((x, y) => x[0] - y[0]);
MOUTH_KEYS.push([+(B.cta.b + 0.1).toFixed(3), "H"]);

// ---------- captions: groups of up to 4 words / 20 letters (22 wrapped to two lines at 72 px), broken at punctuation ----------
const CAPS = [];
for (const b of VJ.blocos) {
  let g = [];
  const flush = () => { if (g.length) CAPS.push(g); g = []; };
  for (const w of B[b.id].words) {
    const len = g.reduce((s, x) => s + x.text.length + 1, 0) + w.text.length;
    if (g.length && (g.length >= 4 || len > 20)) flush();
    g.push(w);
    if (/[.,?!…:]$/.test(w.text)) flush();
  }
  flush();
}
const capSpan = CAPS.map((g, i) => {
  const a = g[0].a - 0.06;
  const next = CAPS[i + 1]?.[0].a - 0.06;
  const end = Math.min(next ?? Infinity, g[g.length - 1].b + 0.45);
  return [+a.toFixed(3), +Math.max(end, a + 0.3).toFixed(3)];
});
const capHtml = CAPS.map((g, i) => `<div id="cap${i}" class="clip cap" data-start="${capSpan[i][0]}" data-duration="${+(capSpan[i][1] - capSpan[i][0]).toFixed(3)}" data-track-index="20"><div class="cap-in">${g.map((w, j) => `<span id="w${i}_${j}" class="w">${w.text}</span>`).join(" ")}</div></div>`).join("\n  ");

// ---------- what the phone shows ----------
const tQuando = W("prova", "quarenta").a - 0.1;
const tOutra = W("prova", "outra").a - 0.1;
const nosA = B.nos.a - 0.05, nosStep = (B.cta.a - 0.05 - nosA) / 3;
const CARD = [ // [id, kind, src, start, end, mediaStart]
  ["c-ad-a", "video", "assets/ad-a.mp4", 0, B.formato.a - 0.05, 0],
  ["c-ad-b", "video", "assets/ad-b.mp4", B.formato.a - 0.05, B.prova.a - 0.05, 0],
  ["c-ad-c", "video", "assets/ad-c.mp4", B.prova.a - 0.05, tOutra, 0],
  ["c-ad-c2", "video", "assets/ad-c2.mp4", tOutra, tQuando, 0],
  ["c-proof", "proof", "", tQuando, B.licao.a - 0.05, 0],
  ["c-ad-d", "video", "assets/ad-d.mp4", B.licao.a - 0.05, nosA, 0],
  ["c-w1", "video", "assets/bakery.mp4", nosA, nosA + nosStep, 0],
  ["c-w2", "video", "assets/bruma-sip.mp4", nosA + nosStep, nosA + 2 * nosStep, 0],
  ["c-w3", "video", "assets/film-drift.mp4", nosA + 2 * nosStep, B.cta.a - 0.05, 0],
  ["c-site", "site", "", B.cta.a - 0.05, D, 0],
].map(([id, k, src, a, b, m]) => [id, k, src, +a.toFixed(3), +b.toFixed(3), m]);
const cardHtml = CARD.map(([id, k, src, a, b, m]) => {
  const t = `class="clip card-layer" data-start="${a}" data-duration="${+(b - a).toFixed(3)}" data-track-index="2"`;
  if (k === "video") return `<video id="${id}" ${t} data-media-start="${m}" muted playsinline src="${src}"></video>`;
  if (k === "proof") return `<div id="${id}" ${t}><div class="proof-h">BIBLIOTECA DE ANÚNCIOS DA META</div><div id="proof-img"><img src="assets/ad-library-zoom.jpg" alt=""/><div id="proof-ring"></div></div><div id="proof-full"><img src="assets/ad-library.jpg" alt=""/></div><div class="proof-big">ATIVO HÁ 46 DIAS</div></div>`;
  return `<div id="${id}" ${t}><img id="site-img" src="assets/site-topo.jpg" alt=""/></div>`;
}).join("\n    ");

// ---------- acting: cues anchored to words ----------
const ACT = []; // [time, js]
const POSES = []; // [time, pose]
const at = (t, js) => ACT.push([+t.toFixed(3), js]);
const pose = (t, p) => POSES.push([+t.toFixed(3), p]);
const glance = (t) => { at(t, `A(".irisg", { x: -3, y: 10, duration: 0.12 }, ${t});`); at(t + 0.45, `A(".irisg", { x: 0, y: 0, duration: 0.14 }, ${t + 0.45});`); };
const browsUp = (t, d = 0.5) => { at(t, `A("#brow-l, #brow-r", { y: -13, duration: 0.12, ease: "power2.out" }, ${t});`); at(t + d, `A("#brow-l, #brow-r", { y: 0, duration: 0.2 }, ${t + d});`); };
const knowing = (t, d = 0.8) => {
  at(t, `A("#brow-r", { y: -26, rotation: -8, svgOrigin: "615 515", duration: 0.16, ease: "power2.out" }, ${t}); A("#brow-l", { y: 4, rotation: 3, svgOrigin: "465 515", duration: 0.16, ease: "power2.out" }, ${t});`);
  at(t + d, `A("#brow-r", { y: 0, rotation: 0, svgOrigin: "615 515", duration: 0.25 }, ${t + d}); A("#brow-l", { y: 0, rotation: 0, svgOrigin: "465 515", duration: 0.25 }, ${t + d});`);
};
const shake = (t) => at(t, `A("#head-bob", { rotation: -4, svgOrigin: "540 840", duration: 0.09 }, ${t}); A("#head-bob", { rotation: 4, svgOrigin: "540 840", duration: 0.12 }, ${t + 0.09}); A("#head-bob", { rotation: 0, svgOrigin: "540 840", duration: 0.12 }, ${t + 0.21});`);
const nod = (t) => at(t, `A("#head-bob", { y: 11, duration: 0.12, ease: "power2.out" }, ${t}); A("#head-bob", { y: 0, duration: 0.2 }, ${t + 0.13});`);
const tilt = (t, r, x = 0) => at(t, `A("#head-act", { rotation: ${r}, x: ${x}, svgOrigin: "540 840", duration: 0.35 }, ${t});`);
const busy = []; // head-bob windows (shake/nod), so the automatic bobs keep out of them
const SH = (t) => { shake(t); busy.push([t - 0.1, t + 0.45]); };
const ND = (t) => { nod(t); busy.push([t - 0.1, t + 0.45]); };

{ const w = W("gancho", "esqueleto"); pose(w.a - 0.15, "point"); glance(w.a); tilt(w.a, -3, 0); }
browsUp(W("gancho", "cerveja").a - 0.05, 0.7);
pose(W("gancho", "você").a - 0.12, "palm"); tilt(W("gancho", "você").a, 2.5, 2);
SH(W("gancho", "conseguiu").a);
knowing(W("gancho", "vídeo").a - 0.05, 0.75);
pose(W("formato", "corpo").a - 0.12, "point"); glance(W("formato", "corpo").a); tilt(W("formato", "corpo").a, -2.5, -4);
browsUp(W("formato", "cerveja").a - 0.05, 0.6);
pose(W("formato", "explica").a - 0.12, "palm"); tilt(W("formato", "explica").a, 0, 0);
ND(W("formato", "quatro").a);
pose(W("formato", "sono").a - 0.12, "point"); glance(W("formato", "sono").a); glance(W("formato", "barriga").a);
ND(W("formato", "energia").a); tilt(W("formato", "energia").a, 2, 2);
pose(W("prova", "isso").a - 0.15, "palm"); tilt(W("prova", "isso").a, 0, 0);
SH(W("prova", "nenhuma").a);
browsUp(W("prova", "truque").a - 0.05, 0.6);
pose(tOutra - 0.05, "point"); glance(tOutra + 0.05); tilt(tOutra, 3, 4);
knowing(W("prova", "mesmo").a - 0.05, 0.8);
glance(tQuando + 0.05); browsUp(W("prova", "quarenta").a, 0.8); ND(W("prova", "dias").a);
pose(W("licao", "lição").a - 0.2, "none"); browsUp(W("licao", "lição").a, 0.6); tilt(W("licao", "lição").a, -3, -4);
pose(W("licao", "ninguém").a - 0.15, "eye"); knowing(W("licao", "vê").a, 0.5); tilt(W("licao", "ninguém").a, 0, 0);
pose(W("licao", "problema").a - 0.12, "point"); glance(W("licao", "problema").a);
ND(W("licao", "corpo").a);
pose(W("licao", "coloca").a - 0.12, "palm"); tilt(W("licao", "câmera").a, 2.5, 2); browsUp(W("licao", "dentro", 2).a, 0.6);
pose(W("nos", "isso").a - 0.1, "point"); glance(W("nos", "isso").a); tilt(W("nos", "isso").a, 0, 0);
pose(W("nos", "stopframe").a - 0.12, "self"); browsUp(W("nos", "stopframe").a, 0.7);
pose(W("nos", "inteligência").a - 0.12, "palm");
ND(W("nos", "vendem").a); tilt(W("nos", "vendem").a, -2.5, -3);
pose(W("cta", "anúncio").a - 0.15, "point"); glance(W("cta", "anúncio").a); tilt(W("cta", "anúncio").a, 2, 2);
pose(W("cta", "link").a - 0.2, "up"); browsUp(W("cta", "link").a, 0.9); tilt(W("cta", "link").a, -2, 0);
tilt(B.cta.b + 0.1, 3, 0);

// automatic small bobs on long words; blinks every ~3 s
const bobs = [];
let lastBob = -9;
for (const b of VJ.blocos) for (const w of B[b.id].words) {
  if (norm(w.text).length < 5 || w.a - lastBob < 0.55 || busy.some(([x, y]) => w.a > x && w.a < y)) continue;
  bobs.push(w.a); lastBob = w.a;
}
for (const t of bobs) at(t, `A("#head-bob", { y: 4, duration: 0.1, ease: "power2.out" }, ${t}); A("#head-bob", { y: 0, duration: 0.14 }, ${t + 0.11});`);
let seed = 11; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
for (let t = T + 0.9; t < D - 0.3; t += 2.4 + rnd() * 1.4) {
  at(t, `A("#eye-l", { scaleY: 0.08, svgOrigin: "468 566", duration: 0.05 }, ${t}); A("#eye-l", { scaleY: 1, svgOrigin: "468 566", duration: 0.07 }, ${t + 0.08});
A("#eye-r", { scaleY: 0.08, svgOrigin: "612 566", duration: 0.05 }, ${t}); A("#eye-r", { scaleY: 1, svgOrigin: "612 566", duration: 0.07 }, ${t + 0.08});`);
}
// free hand: one pose at a time
POSES.sort((x, y) => x[0] - y[0]);
const FROM = { point: "x: 120, y: 260, rotation: 14", palm: "x: 60, y: 200, rotation: 10", eye: "x: 120, y: 420, rotation: -8", self: "x: 140, y: 300, rotation: 10", up: "x: 120, y: 380, rotation: 8" };
let cur = "none";
for (const [t, p] of POSES) {
  if (p === cur) continue;
  if (cur !== "none") at(t, `A("#fh-${cur}", { opacity: 0, y: 110, duration: 0.12 }, ${t});`);
  if (p !== "none") at(t + 0.03, `F("#fh-${p}", { opacity: 0, ${FROM[p]}, svgOrigin: "1080 1920" }, { opacity: 1, x: 0, y: 0, rotation: 0, svgOrigin: "1080 1920", duration: 0.26, ease: "back.out(1.5)", immediateRender: false }, ${t + 0.03});`);
  cur = p;
}

const sway = Math.ceil((D - T) / 1.6);
// sound effects from earshot's free bank: whoosh as the ad becomes the phone, a swipe on every new thing in it, pops on the chips
const SFX = [["sfx-whoosh.wav", T - 0.05, 0.7, 0.5],
  ...CARD.slice(1).map(([, , , a]) => ["sfx-swipe.wav", a - 0.1, 0.45, 0.32]),
  ["sfx-pop.wav", tQuando + 0.45, 0.18, 0.45],
  ["sfx-pop.wav", W("cta", "link").a - 0.1, 0.18, 0.45], ["sfx-pop.wav", B.cta.b + 0.2, 0.18, 0.45]];
const sfxHtml = SFX.map(([f, a, d, v], i) => `<audio id="sfx${i}" class="clip" data-start="${a.toFixed(3)}" data-duration="${d}" data-volume="${v}" data-track-index="${40 + i}" src="assets/${f}"></audio>`).join("\n  ");
const html = `<!doctype html>
<html lang="pt-PT" data-resolution="portrait">
<head><meta charset="UTF-8" /><meta name="viewport" content="width=1080, height=1920" />
<!-- Stopframe Media · GetHookd 01 esqueleto. Generated by build.mjs from ../guiao.json + ../assets/voz.json: edit there, not here. -->
<script src="https://cdn.jsdelivr.net/npm/gsap@3.14.2/dist/gsap.min.js"></script>
<style>
  @font-face { font-family: "Plus Jakarta Sans"; src: url("assets/fonts/plus-jakarta-sans.woff2") format("woff2"); font-weight: 200 800; }
  * { margin: 0; padding: 0; box-sizing: border-box; }
  html, body { width: 1080px; height: 1920px; overflow: hidden; background: #000; }
  #root { position: absolute; inset: 0; width: 1080px; height: 1920px; overflow: hidden; font-family: "Plus Jakarta Sans", sans-serif; color: #fff; }
  .layer { position: absolute; left: 0; top: 0; width: 1080px; height: 1920px; }
  #charwrap { z-index: 1; } #handswrap { z-index: 6; }
  #ad { position: absolute; left: 0; top: 0; width: 1080px; height: 1920px; overflow: hidden; z-index: 5; background: #000; }
  #ad-in { position: absolute; inset: 0; }
  .card-layer { position: absolute; left: 0; top: 0; width: 1080px; height: 1920px; object-fit: cover; overflow: hidden; }
  #c-proof { background: #141026; }
  .proof-h { position: absolute; left: 0; width: 1080px; top: 250px; text-align: center; font-size: 56px; font-weight: 800; letter-spacing: .03em; color: #fff; }
  #proof-img { position: absolute; left: 40px; top: 380px; z-index: 2; background: #fff; width: 1000px; border-radius: 36px; overflow: hidden; box-shadow: 0 30px 80px rgba(0,0,0,.5); }
  #proof-img img { display: block; width: 1000px; }
  #proof-ring { position: absolute; left: 8px; top: 176px; width: 984px; height: 120px; border: 10px solid #FF2E7E; border-radius: 28px; box-shadow: 0 0 40px rgba(255,46,126,.6); }
  #proof-full { position: absolute; left: 220px; top: 800px; width: 640px; border-radius: 28px; overflow: hidden; opacity: .55; }
  #proof-full img { display: block; width: 640px; }
  .proof-big { position: absolute; left: 0; width: 1080px; top: 1540px; text-align: center; font-size: 104px; font-weight: 800; letter-spacing: -.02em; color: #fff; background-image: linear-gradient(90deg, #FF2E7E, #FF7A1A); -webkit-background-clip: text; background-clip: text; -webkit-text-fill-color: transparent; }
  #c-site { background: #fff; }
  #site-img { position: absolute; left: 0; top: 0; width: 1080px; }
  #own { position: absolute; left: 0; width: 1080px; top: 1004px; text-align: center; z-index: 8; }
  #own-in { display: inline-flex; align-items: center; gap: 12px; padding: 10px 24px; border-radius: 99px; background: rgba(28,21,48,.88); font-size: 32px; font-weight: 800; letter-spacing: .02em; box-shadow: 0 10px 30px rgba(0,0,0,.35); }
  #own-in i { width: 16px; height: 16px; border-radius: 50%; background: #FF2E7E; box-shadow: 0 0 12px #FF2E7E; }
  #own-in i { background: #2EE59D; box-shadow: 0 0 12px #2EE59D; }
  #brand { position: absolute; left: 0; width: 1080px; top: 976px; text-align: center; z-index: 9; }
  #brand-in { display: inline-block; padding: 12px 30px; border-radius: 99px; background: linear-gradient(90deg, #e3166a, #d9530a); font-size: 38px; font-weight: 800; letter-spacing: -.01em; box-shadow: 0 0 0 5px #fff, 0 14px 40px rgba(0,0,0,.3); }
  #bio { position: absolute; left: 0; width: 1080px; top: 96px; text-align: center; z-index: 12; }
  #bio-in { display: inline-flex; align-items: center; gap: 16px; padding: 18px 40px; border-radius: 99px; background: linear-gradient(90deg, #e3166a, #d9530a); font-size: 60px; font-weight: 800; box-shadow: 0 0 0 6px #fff, 0 20px 50px rgba(0,0,0,.3); }
  .cap { position: absolute; left: 0; width: 1080px; top: 872px; text-align: center; z-index: 10; }
  .cap-in { display: inline-block; max-width: 980px; padding: 4px 26px 12px; border-radius: 30px; background: rgba(28,21,48,.86); font-size: 72px; font-weight: 800; line-height: 1.05; letter-spacing: -.02em; }
  .w { display: inline-block; margin: 0 .08em; color: #fff; background-image: linear-gradient(90deg, #FF2E7E, #FF7A1A); -webkit-background-clip: text; background-clip: text; }
  ${BASE_CSS}
  ${LOOK_CSS.plano}
  ${LUZ ? LOOK_CSS.luz : ""}
  #vig { z-index: 7; background: radial-gradient(ellipse 80% 62% at 50% 44%, rgba(10,6,18,0) 58%, rgba(10,6,18,.42) 100%); }
  #glare { position: absolute; inset: 0; z-index: 3; background: linear-gradient(118deg, rgba(255,255,255,.2) 0%, rgba(255,255,255,.07) 28%, rgba(255,255,255,0) 42%); opacity: 0; }
</style>
</head>
<body>
<div id="root" data-composition-id="main" data-start="0" data-duration="${D}" data-width="1080" data-height="1920">
  <div id="charwrap" class="clip layer" data-start="${T - 0.1}" data-duration="${+(D - T + 0.1).toFixed(2)}" data-track-index="1">
   <svg class="layer" viewBox="0 0 1080 1920" xmlns="http://www.w3.org/2000/svg"><defs>${DEFS}</defs>
    <g id="bgS">${BG[LOOK] ?? BG.plano}</g>
    <g id="char-all"><g id="char">${torso}${head}</g></g>
   </svg>
  </div>
  <div id="ad"><div id="ad-in">
    ${cardHtml}
  </div>${LUZ ? `<div id="glare"></div>` : ""}</div>
  <audio id="ad-audio" class="clip" data-start="0" data-duration="4.7" data-volume="0.9" data-track-index="30" src="assets/ad-audio.wav"></audio>
  <audio id="voz" class="clip" data-start="${VS}" data-duration="${VJ.duracao}" data-volume="1" data-track-index="31" src="assets/voz.wav"></audio>
  ${sfxHtml}
  <div id="handswrap" class="clip layer" data-start="${T - 0.02}" data-duration="${+(D - T + 0.02).toFixed(2)}" data-track-index="3">
   <svg class="layer" viewBox="0 0 1080 1920" xmlns="http://www.w3.org/2000/svg"><g>${hands}</g></svg>
  </div>
  ${LUZ ? `<div id="vig" class="clip layer" data-start="${T - 0.1}" data-duration="${+(D - T + 0.1).toFixed(2)}" data-track-index="4"></div>` : ""}
  <div id="own" class="clip" data-start="${+nosA.toFixed(2)}" data-duration="${+(B.cta.a - 0.05 - nosA).toFixed(2)}" data-track-index="10"><span id="own-in"><i></i>FEITO POR NÓS</span></div>
  <div id="brand" class="clip" data-start="${+(B.cta.b + 0.2).toFixed(2)}" data-duration="${+(D - B.cta.b - 0.2).toFixed(2)}" data-track-index="9"><span id="brand-in">Stopframe Media</span></div>
  <div id="bio" class="clip" data-start="${+(W("cta", "link").a - 0.1).toFixed(2)}" data-duration="${+(D - W("cta", "link").a + 0.1).toFixed(2)}" data-track-index="11"><span id="bio-in">↑ LINK NA BIO</span></div>
  ${capHtml}
</div>
<script>
const tl = gsap.timeline({ paused: true });
const T = ${T};
const A = (target, vars, at) => { vars.ease = vars.ease || "sine.inOut"; return tl.to(target, vars, at); };
const F = (target, from, vars, at) => { vars.ease = vars.ease || "sine.inOut"; return tl.fromTo(target, from, vars, at); };

// captions: the spoken word lights up in the brand gradient
const CW = ${JSON.stringify(CAPS.map((g) => g.map((w) => [w.a, w.b])))};
const CS = ${JSON.stringify(capSpan)};
CS.forEach(([s, e], i) => {
  tl.fromTo("#cap" + i + " .cap-in", { opacity: 0, y: 16, scale: 0.94 }, { opacity: 1, y: 0, scale: 1, duration: 0.12, ease: "back.out(2)" }, s);
  CW[i].forEach(([a, b], j) => {
    const w = "#w" + i + "_" + j;
    tl.set(w, { color: "rgba(255,255,255,0)" }, a);
    const off = j + 1 < CW[i].length ? CW[i][j + 1][0] : Math.min(b + 0.25, e);
    tl.set(w, { color: "#fff" }, Math.min(off, e - 0.01));
  });
});

// hook: the ad full screen with its sound, nothing on top; then the ad becomes the phone Tomás holds
tl.set("#ad", { x: 0, y: 0, scale: 1, borderRadius: 0, boxShadow: "0 0 0 0px #fff, 0 0 0 rgba(0,0,0,0)", transformOrigin: "0% 0%" }, 0);
tl.to("#ad", { x: 346, y: 1068, scale: 0.36, borderRadius: 84, boxShadow: "0 0 0 14px #fff, 0 70px 160px rgba(0,0,0,.5)", duration: 0.5, ease: "power3.inOut" }, T - 0.02);
tl.to("#ad", { rotation: -1.5, y: 1076, duration: 1.6, ease: "sine.inOut", yoyo: true, repeat: ${sway} }, T + 0.5);
${LUZ ? `F("#glare", { opacity: 0 }, { opacity: 1, duration: 0.5 }, T + 0.1);` : ""}
F("#hold", { y: 560 }, { y: 0, duration: 0.5, ease: "power3.inOut" }, T - 0.02);
A("#hold", { rotation: -1.5, y: 8, svgOrigin: "346 1068", duration: 1.6, yoyo: true, repeat: ${sway} }, T + 0.5);
// no label over the Penrose ad (Gil); our own work gets «FEITO POR NÓS»
F("#own-in", { scale: 0.4, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.3, ease: "back.out(2.2)" }, ${nosA});
A("#own-in", { scale: 0.6, opacity: 0, duration: 0.2, ease: "power2.in" }, ${B.cta.a - 0.27});
// each new thing on the phone pops in
${CARD.slice(1).map(([id, , , a]) => `F("#ad-in", { scale: 1.06 }, { scale: 1, duration: 0.3, ease: "power2.out", immediateRender: false }, ${a});`).join("\n")}
// proof: the Ad Library entry, the «Active / Started running on 21 Oct 2026» lines ringed
F("#proof-img", { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: 0.35, ease: "power3.out" }, ${tQuando});
F("#proof-ring", { scale: 1.25, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.3, ease: "back.out(2)" }, ${tQuando + 0.45});
// website: scrolls slowly while Tomás asks; then the brand chip and «link na bio»
F("#site-img", { y: 0 }, { y: -1500, duration: ${(D - B.cta.a).toFixed(2)}, ease: "sine.inOut" }, ${B.cta.a});
F("#bio-in", { scale: 0.3, opacity: 0, y: 40 }, { scale: 1, opacity: 1, y: 0, duration: 0.35, ease: "back.out(2)" }, ${W("cta", "link").a - 0.1});
A("#bio-in", { y: -14, duration: 0.45, yoyo: true, repeat: 3 }, ${W("cta", "link").a + 0.3});
F("#brand-in", { scale: 0.4, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.32, ease: "back.out(2.2)" }, ${B.cta.b + 0.2});

// Tomás: slow push-in, breathing and a small head sway under the acting
F("#char-all", { scale: 1.05 }, { scale: 1, svgOrigin: "540 700", duration: 4, ease: "power1.out" }, T - 0.1);
A("#torso", { scaleY: 1.008, svgOrigin: "540 1920", duration: 1.3, yoyo: true, repeat: ${Math.ceil((D - T) / 1.3)} }, T - 0.1);
A("#head-idle", { rotation: 0.9, svgOrigin: "540 840", duration: 0.9, yoyo: true, repeat: ${Math.ceil((D - T) / 0.9)} }, T - 0.1);
${ACT.sort((x, y) => x[0] - y[0]).map(([, js]) => js).join("\n")}

// lip sync
(() => { const K = ${JSON.stringify(MOUTH_KEYS)}; let cur = "X";
  for (const [t, s] of K) { if (s === cur) continue; tl.set("#mo-" + cur, { opacity: 0 }, t); tl.set("#mo-" + s, { opacity: 1 }, t); cur = s; } })();
tl.set({}, {}, ${D});
window.__timelines = window.__timelines || {};
window.__timelines["main"] = tl;
</script>
</body></html>
`;
fs.writeFileSync(HERE + "index.html", html);
console.log("ok · look", LOOK, "· D", D, "· captions", CAPS.length, "· mouth keys", MOUTH_KEYS.length, "· lag", SHIFTS.join("/"), "· poses", POSES.length);
