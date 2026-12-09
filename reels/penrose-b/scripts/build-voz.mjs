// Stopframe Media · reel «Análise de anúncio» #1, voiced: Penrose Skin «o ginásio» (1080×1920, HyperFrames, pt-PT).
// Voice: ElevenLabs eleven_v3 with the mascot's designed voice (scripts/gerar-voz.py → assets/voz.wav + assets/voz.json).
// The mascot's mouth follows the character timings (../../lib/lipsync.mjs); its gestures are anchored to the words they
// illustrate (a hop on «TRÊS», hand to face on the insult, droop on «vergonha», lean in on the whisper…).
// Ad cuts land on the words too («Dia um / quatro / nove», «trezentos dólares», «custa trinta e cinco»).
// No music yet (Gil, 01/12/2026). The silent version is scripts/build.mjs.
//   node scripts/build-voz.mjs   → cuts the ad fragments it needs (assets/clips/v-*.mp4) and writes index.html
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { visemes, wordsFrom, tagsFrom } from "../../lib/lipsync.mjs";
import { mascotSvg, P, O, INK } from "../../lib/mascote.mjs";

const OFF = 0.25; // the voice starts 0.25 s in
const AD = "fonte/penrose-gimnasio.mp4", AD_END = 206.2, AD_LEN = "3:26";
const V = JSON.parse(readFileSync("assets/voz.json", "utf8"));
const order = V.blocos.map((b) => b.id);
const blocks = Object.fromEntries(V.blocos.map((b) => [b.id, { ...b, s: +(b.start + OFF).toFixed(3), e: +(b.start + b.dur + OFF).toFixed(3) }]));
const D = +(blocks.fim.e + 2.2).toFixed(3);
const END = blocks.fim.s;

// --- words, tags and mouth keys on the video timeline
const words = [], tags = [];
let mouth = [];
for (const id of order) {
  const b = blocks[id];
  b.words = wordsFrom(b.alignment, OFF).map((w) => ({ ...w, block: id }));
  words.push(...b.words);
  tags.push(...tagsFrom(b.alignment, OFF, b.e).map((t) => ({ ...t, block: id })));
  mouth.push(...visemes(b.alignment, OFF).slice(1));
}
const W = (id, re, n = 1) => {
  let k = 0;
  const w = blocks[id].words.find((x) => re.test(x.text) && ++k === n);
  if (!w) throw new Error(`word ${id} ${re} #${n}`);
  return w;
};
const TAG = (id, name) => {
  const t = tags.find((x) => x.block === id && x.tag === name);
  if (!t) throw new Error(`tag ${id} ${name}`);
  return t;
};
const beatS = (id) => (id === "hook" ? 0 : blocks[id].s);
const beatE = (id) => { const i = order.indexOf(id); return i + 1 < order.length ? blocks[order[i + 1]].s : D; };

// mouth: non-speech sounds and the whisper
const laugh = (a, b) => { const k = []; for (let t = a, i = 0; t < b - 0.05; t += 0.1, i++) k.push([+t.toFixed(3), i % 2 ? "C" : "D"]); k.push([+b.toFixed(3), "X"]); return k; };
for (const t of tags) {
  if (t.tag === "laughs") { mouth = mouth.filter(([x]) => x < t.a || x >= t.b); mouth.push(...laugh(t.a, t.b)); }
  if (t.tag === "gasps") { mouth = mouth.filter(([x]) => x < t.a || x >= t.b); mouth.push([t.a, "E"], [+(t.b - 0.04).toFixed(3), "X"]); }
}
const wh = TAG("segredo", "whispers");
mouth = mouth.map(([x, s]) => (x >= wh.a && x < blocks.segredo.e ? [x, { D: "C", C: "B", E: "F" }[s] ?? s] : [x, s]));
mouth.push([+(blocks.fim.e + 0.05).toFixed(3), "grin"]);
mouth.sort((a, b) => a[0] - b[0]);
mouth = [[0, "X"], ...mouth].filter((k, i, arr) => i === 0 || k[1] !== arr[i - 1][1]);

// --- caption groups: up to 5 words / 26 letters (two lines at most), break after punctuation
const groups = [];
let g = [];
for (const [i, w] of words.entries()) {
  g.push(w);
  const nx = words[i + 1];
  const len = g.map((x) => x.text).join(" ").length + (nx ? nx.text.length + 1 : 0);
  if (g.length === 5 || len > 26 || /[.,!?:…»]$/.test(w.text) || (nx && nx.block !== w.block)) { groups.push(g); g = []; }
}
if (g.length) groups.push(g);
const capHtml = groups.map((g, i) => {
  const s = +(g[0].a - 0.04).toFixed(3);
  const next = groups[i + 1];
  const e = +Math.min(next ? next[0].a - 0.04 : D, g[g.length - 1].b + 0.4).toFixed(3);
  g.s = s; g.e = e;
  return `<div id="cap${i}" class="clip cap" data-start="${s}" data-duration="${(e - s).toFixed(3)}" data-track-index="20"><div class="cap-in">${g.map((w, j) => `<span id="w${i}_${j}" class="w">${w.text}</span>`).join(" ")}</div></div>`;
}).join("\n");

// --- the ad in the panel: segments [source second, start on the video], cut on the words
const montage = (srcs, a, b) => srcs.map((src, i) => [src, +(a + ((b - a) * i) / srcs.length).toFixed(3)]);
const PANEL = {
  hook: [[0.0, 0], ...montage([30.0, 63.0, 96.2, 120.0, 141.0, 162.0], W("hook", /^Foi$/).a - 0.05, W("hook", /^Porquê/).a - 0.05), [84.3, W("hook", /^Porquê/).a - 0.05]],
  gancho: [[2.2, beatS("gancho")]],
  dor: [[28.6, beatS("dor")], [47.0, W("dor", /^expulsam/).a - 0.05], [38.4, TAG("dor", "sad").a]],
  segredo: [[80.3, beatS("segredo")]],
  mecanismo: [[94.8, beatS("mecanismo")], [96.5, W("mecanismo", /^álcool/).a - 0.05], [97.6, W("mecanismo", /^evapora/).a - 0.05]],
  prova: [[116.5, beatS("prova")], [119.9, W("prova", /^Dia$/, 1).a - 0.05], [122.9, W("prova", /^Dia$/, 2).a - 0.05], [125.9, W("prova", /^Dia$/, 3).a - 0.05]],
  volta: [[158.6, beatS("volta")]],
  preco: [[186.0, beatS("preco")], [193.6, W("preco", /^Ao$/).a - 0.05], [197.1, W("preco", /^custa$/).a - 0.05]],
  licao: [[182.3, beatS("licao")]],
  fim: [], // the end card shows our website instead of the ad
};
const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
const cuts = [], panelClips = [], stamps = [];
let n = 0;
for (const id of order) {
  const segs = PANEL[id];
  segs.forEach(([src, t], i) => {
    let z = i + 1 < segs.length ? segs[i + 1][1] : beatE(id);
    const d = +(z - t).toFixed(3);
    const len = +Math.min(d + 0.05, AD_END - src).toFixed(2);
    const f = `v-${src.toFixed(2)}-${len.toFixed(2)}.mp4`;
    cuts.push({ f, src, len });
    panelClips.push(`<video id="pv${n}" class="clip pv" data-start="${t.toFixed(3)}" data-duration="${d.toFixed(3)}" data-media-start="0" data-track-index="2" muted playsinline src="assets/clips/${f}"></video>`);
    if (id !== "fim") {
      for (let sec = Math.floor(src); sec < src + d - 0.01; sec++) {
        const a = t + Math.max(0, sec - src), b = t + Math.min(d, sec + 1 - src);
        stamps.push(`<div id="ts${stamps.length}" class="clip ts" data-start="${a.toFixed(3)}" data-duration="${(b - a).toFixed(3)}" data-track-index="4"><span class="ts-in">${fmt(sec)} / ${AD_LEN}</span></div>`);
      }
    }
    n++;
  });
}
// end card: our website (local capture of the homepage at phone width, scripts in the scratchpad) scrolls inside the phone
panelClips.push(`<div id="site" class="clip pst" data-start="${END.toFixed(3)}" data-duration="${(D - END).toFixed(3)}" data-track-index="3"><img id="site-img" src="assets/site-topo.jpg" alt=""></div>`);
mkdirSync("assets/clips", { recursive: true });
for (const c of cuts) {
  if (existsSync(`assets/clips/${c.f}`)) continue;
  execFileSync("ffmpeg", ["-nostdin", "-v", "error", "-y", "-ss", String(c.src), "-i", AD, "-t", String(c.len), "-an", "-vf", "scale=720:1280,fps=30",
    "-c:v", "libx264", "-crf", "17", "-preset", "slow", "-g", "15", "-pix_fmt", "yuv420p", "-movflags", "+faststart", `assets/clips/${c.f}`]);
}

// --- stickers: the ad's length on the hook, then one per point, from its number word
const NUM = [["gancho", "Um:", "GANCHO", "segundo 1"], ["dor", "Dois:", "A DOR", "vergonha em público"], ["segredo", "Três:", "MISTÉRIO", "sem rótulo"],
  ["mecanismo", "Quatro:", "MECANISMO", "porque é que funciona"], ["prova", "Cinco:", "PROVA", "dia a dia"], ["volta", "Seis:", "A VOLTA", "o fim responde ao início"],
  ["preco", "Sete:", "PREÇO", "só no fim"]];
const STK = [{ s: 0.35, e: beatE("hook"), n: "IA", big: "3:26", small: "duração do anúncio" },
  ...NUM.map(([id, word, big, small], i) => ({ s: W(id, new RegExp("^" + word + "$")).a, e: beatE(id), n: String(i + 1), big, small }))];
const stickers = STK.map((k, i) => `<div id="st${i}" class="clip stk" data-start="${k.s.toFixed(3)}" data-duration="${(k.e - k.s).toFixed(3)}" data-track-index="16"><div class="stk-in"><span class="stk-n${k.n.length > 1 ? " sm" : ""}">${k.n}</span><span class="stk-t"><b>${k.big}</b><small>${k.small}</small></span></div></div>`).join("\n");

// --- gestures, anchored to what is said. Layers: #m-pose (lean/tilt/scale), #m-hop (y, flip), #m-shake (wobble), #mascot-in (squash)
const G = [];
const arm = (t, s) => G.push(["arm", +t.toFixed(3), s]);
const eyes = (t, s) => G.push(["eyes", +t.toFixed(3), s]);
const act = (type, t, o = {}) => G.push([type, +t.toFixed(3), o]);
const w = (id, re, k) => W(id, re, k);
// hook: «Este anúncio dura TRÊS minutos. [gasps] Foi feito com inteligência artificial! E a marca continua a pagar… [curious] Porquê?»
arm(0, "point"); eyes(0, "open");
eyes(w("hook", /^TRÊS/).a, "wide"); act("hop", w("hook", /^TRÊS/).a, { h: 34 }); eyes(w("hook", /^minutos/).b, "open");
const gasp = TAG("hook", "gasps");
eyes(gasp.a, "wide"); arm(gasp.a, "wave"); act("pose", gasp.a, { x: -16, rotation: -8, hold: w("hook", /^artificial/).b - gasp.a - 0.25 });
act("hop", w("hook", /^artificial/).a, { h: 22 });
eyes(w("hook", /^marca$/).a, "open"); arm(w("hook", /^marca$/).a, "point");
const cur = TAG("hook", "curious");
arm(cur.a, "think"); eyes(cur.a, "up"); act("pose", cur.a, { rotation: -9, hold: beatE("hook") - cur.a - 0.35 });
// gancho: «Um: abre com um insulto. [disgusted] «Desculpa, mas cheiras mal.» [laughs] Ninguém faz scroll depois disto!»
arm(w("gancho", /^Um:/).a, "point"); eyes(w("gancho", /^Um:/).a, "open");
eyes(w("gancho", /^insulto/).a, "squint");
const dis = TAG("gancho", "disgusted"), lg1 = TAG("gancho", "laughs");
arm(dis.a, "think"); act("pose", dis.a, { x: -20, rotation: -11, hold: lg1.a - dis.a - 0.25 });
eyes(lg1.a, "happy"); arm(lg1.a, "wave"); act("shake", lg1.a, { dur: lg1.b - lg1.a, amp: 6 });
eyes(w("gancho", /^Ninguém/).a, "open"); arm(w("gancho", /^Ninguém/).a, "point"); act("hop", w("gancho", /^disto/).a, { h: 20 });
// dor: «Dois: a dor. Gozam com ele e expulsam-no do ginásio. [sad] Não vende um cheiro… vende fugir da vergonha.»
eyes(w("dor", /^Gozam/).a, "squint");
act("pose", w("dor", /^expulsam/).a, { x: -14, rotation: -6, hold: 0.35 });
const sad = TAG("dor", "sad");
eyes(sad.a, "sad"); arm(sad.a, "rest"); act("droop", sad.a, { hold: w("dor", /^vergonha/).b - sad.a - 0.1 });
// segredo: «Três: mistério. [whispers] O produto só aparece ao minuto um e vinte e um. Sem rótulo. Como um segredo roubado.»
arm(w("segredo", /^Três:/).a, "point"); eyes(w("segredo", /^Três:/).a, "open");
eyes(w("segredo", /^mistério/).a, "squint"); arm(w("segredo", /^mistério/).a, "think");
act("pose", wh.a, { x: 22, rotation: 5, scale: 1.08, hold: w("segredo", /^roubado/).b - wh.a - 0.3 });
act("shake", w("segredo", /^Sem$/).a, { dur: 0.5, amp: 7 });
eyes(w("segredo", /^roubado/).a, "wink"); eyes(w("segredo", /^roubado/).b + 0.15, "open");
// mecanismo: «Quatro: o mecanismo. Explica porque é que o perfume falha: é quase tudo álcool, e evapora!»
arm(w("mecanismo", /^Quatro:/).a, "point");
eyes(w("mecanismo", /^falha/).a, "wide"); eyes(w("mecanismo", /^álcool/).a, "open");
arm(w("mecanismo", /^evapora/).a, "wave"); eyes(w("mecanismo", /^evapora/).a, "up"); act("float", w("mecanismo", /^evapora/).a, { hold: 0.55 });
// prova: «Cinco: prova. Dia um. Dia quatro. Dia nove. [excited] Não diz que funciona: mostra!»
arm(w("prova", /^Cinco:/).a, "point"); eyes(w("prova", /^Cinco:/).a, "open");
for (let k = 1; k <= 3; k++) act("hop", w("prova", /^Dia$/, k).a, { h: 18 + k * 6 });
eyes(w("prova", /^mostra/).a, "wide"); arm(w("prova", /^mostra/).a, "wave"); act("hop", w("prova", /^mostra/).a, { h: 30 });
// volta: «Seis: a volta. A rapariga do insulto volta… com a mesma frase! [laughs]»
arm(w("volta", /^Seis:/).a, "point"); eyes(w("volta", /^Seis:/).a, "open");
act("turn", w("volta", /^volta/, 2).a);
eyes(w("volta", /^frase/).a, "wide");
const lg2 = TAG("volta", "laughs");
eyes(lg2.a, "happy"); arm(lg2.a, "wave"); act("shake", lg2.a, { dur: lg2.b - lg2.a, amp: 6 });
// preco: «Sete: o preço, só no fim. Ao lado de perfumes de trezentos dólares, custa trinta e cinco.»
arm(w("preco", /^Sete:/).a, "point"); eyes(w("preco", /^Sete:/).a, "open");
eyes(w("preco", /^trezentos/).a, "wide"); act("pose", w("preco", /^trezentos/).a, { x: -12, rotation: -6, hold: 0.5 });
eyes(w("preco", /^custa/).a, "open"); act("hop", w("preco", /^cinco/).a, { h: 30 }); eyes(w("preco", /^cinco/).a, "happy"); eyes(w("preco", /^cinco/).b + 0.3, "open");
// licao: «[serious] A inteligência artificial fez as imagens. Mas a história é que vende.»
arm(beatS("licao"), "rest"); eyes(beatS("licao"), "open");
arm(w("licao", /^história/).a, "point"); act("pose", w("licao", /^história/).a, { x: 12, rotation: 5, hold: w("licao", /^vende/).b - w("licao", /^história/).a - 0.2 });
act("nod", w("licao", /^vende/).a);
// fim: end card, «Queres um anúncio assim para a tua marca? Nós fazemos, com inteligência artificial! Link na bio.»
arm(END, "point"); eyes(END, "open");
act("hop", w("fim", /^fazemos/).a, { h: 26 });
const LINK = w("fim", /^Link$/).a;
arm(LINK, "wave"); eyes(LINK, "happy"); act("hop", LINK, { h: 30 });
eyes(w("fim", /^bio/).b + 0.15, "wink");
const takes = [...NUM.map(([id, word]) => W(id, new RegExp("^" + word + "$")).a), END];
// blinks: every ~3 s while the eyes are open
const blinks = [];
for (let t = 1.7; t < D - 0.5; t += 2.9) blinks.push(+t.toFixed(2));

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
  #panel { position: absolute; left: 270px; top: 452px; width: 540px; height: 960px; }
  #panel-in { position: absolute; inset: 0; border-radius: 40px; overflow: hidden; background: #000; box-shadow: 0 0 0 8px #fff, 0 40px 90px rgba(0,0,0,.55); }
  .pv { position: absolute; left: 0; top: 0; width: 540px; height: 960px; object-fit: cover; }
  .pst { position: absolute; left: 0; top: 0; width: 540px; height: 960px; overflow: hidden; }
  .pst img { position: absolute; left: 0; top: 0; width: 540px; height: 960px; object-fit: cover; }
  #site-img { height: auto; object-fit: fill; }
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
  /* captions: top band, white, the spoken word in the brand gradient (never black) */
  .cap { position: absolute; left: 0; width: 1080px; top: 180px; height: 222px; z-index: 10; display: flex; align-items: center; justify-content: center; }
  .cap-in { max-width: 960px; text-align: center; font-size: 74px; font-weight: 800; line-height: 1.06; letter-spacing: -.02em; text-shadow: 0 6px 24px rgba(0,0,0,.55); }
  .w { display: inline-block; margin: 0 .1em; color: #fff; background-image: linear-gradient(90deg, ${P}, ${O}); -webkit-background-clip: text; background-clip: text; }
  #mascot { position: absolute; left: -24px; top: 1250px; width: 440px; height: 361px; z-index: 12; }
  #m-pose, #m-hop, #m-shake, #mascot-in { position: absolute; inset: 0; }
  #bubble { position: absolute; left: 560px; top: 1162px; z-index: 13; }
  #bubble-in { padding: 22px 34px; border-radius: 34px 34px 34px 8px; background: #fff; color: ${INK}; box-shadow: 0 0 0 6px ${INK}, 10px 10px 0 6px ${INK}; text-align: left; }
  #bubble-in small { display: block; font-size: 34px; font-weight: 700; }
  #bubble-in b { display: block; font-size: 62px; font-weight: 800; letter-spacing: .01em; line-height: 1; background: linear-gradient(90deg, ${P}, ${O}); -webkit-background-clip: text; background-clip: text; color: transparent; }
  #brand { position: absolute; left: 574px; top: 1340px; z-index: 13; display: flex; align-items: center; gap: 14px; font-size: 38px; font-weight: 700; letter-spacing: -.02em; }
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
${capHtml}
  <div id="mascot" data-layout-allow-overflow><div id="m-pose"><div id="m-hop"><div id="m-shake"><div id="mascot-in">${mascotSvg("m", 440)}</div></div></div></div></div>
  <div id="bubble" class="clip" data-start="${(LINK - 0.1).toFixed(3)}" data-duration="${(D - LINK + 0.1).toFixed(3)}" data-track-index="30"><div id="bubble-in"><small>Anúncios com IA</small><b>LINK NA BIO</b></div></div>
  <div id="brand" class="clip" data-start="${(END + 0.8).toFixed(3)}" data-duration="${(D - END - 0.8).toFixed(3)}" data-track-index="31"><span id="brand-in" style="display:flex;align-items:center;gap:14px"><svg viewBox="0 0 32 32" width="52" height="52"><defs><linearGradient id="lg" x1="3" y1="3" x2="29" y2="29" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${P}"/><stop offset="1" stop-color="${O}"/></linearGradient></defs><rect x="2.5" y="2.5" width="27" height="27" rx="8" fill="url(#lg)"/><rect x="10" y="9" width="4.2" height="14" rx="2.1" fill="#fff"/><rect x="17.8" y="9" width="4.2" height="14" rx="2.1" fill="#fff"/></svg>Stopframe Media</span></div>
  <audio id="voz" class="clip" data-start="${OFF}" data-duration="${V.duracao}" data-track-index="36" data-volume="1" src="assets/voz.wav"></audio>
</div>
<script>
const tl = gsap.timeline({ paused: true });
const D = ${D}, END = ${END};
const WT = ${JSON.stringify(groups.map((g) => g.map((x) => [x.a, x.b])))};
const GT = ${JSON.stringify(groups.map((g) => [g.s, g.e]))};
// captions: group in, the spoken word in the gradient with a small pop, out before the next
GT.forEach(([s, e], i) => {
  const el = "#cap" + i + " .cap-in";
  tl.fromTo(el, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.12, ease: "power2.out" }, s);
  WT[i].forEach(([a, b], j) => {
    const w = "#w" + i + "_" + j;
    tl.set(w, { color: "rgba(255,255,255,0)" }, a);
    tl.fromTo(w, { scale: 1 }, { scale: 1.08, duration: 0.08, ease: "power2.out" }, a);
    const off = j + 1 < WT[i].length ? WT[i][j + 1][0] : e;
    tl.set(w, { color: "#fff", scale: 1 }, Math.min(off, e - 0.01));
  });
  tl.to(el, { opacity: 0, duration: 0.1, ease: "power2.in" }, e - 0.1);
});
tl.fromTo("#chip-in", { scale: 0.4, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.35, ease: "back.out(2.2)" }, 0.05);
${JSON.stringify(STK.map((k) => [k.s, k.e]))}.forEach(([s, e], i) => {
  tl.fromTo("#st" + i + " .stk-in", { scale: 0.3, rotation: -12, opacity: 0 }, { scale: 1, rotation: [3, -4, 3, -3, 4, -3, 3, -4][i], opacity: 1, duration: 0.4, ease: "back.out(2)" }, s);
  tl.to("#st" + i + " .stk-in", { scale: 0.6, opacity: 0, duration: 0.16, ease: "power2.in" }, e - 0.17);
});
tl.set("#panel-in", { scale: 1 }, 0);
${JSON.stringify(takes)}.forEach((s) => tl.fromTo("#panel-in", { scale: 0.965 }, { scale: 1, duration: 0.3, ease: "back.out(2)" }, s));
// the website scrolls: hero (ads carousel) → the three steps → back up to the hero and its button for «Link na bio»
tl.set("#site-img", { y: 0 }, END);
tl.to("#site-img", { y: -900, duration: 1.6, ease: "power2.inOut" }, END + 1.2);
tl.to("#site-img", { y: 0, duration: 1.1, ease: "power2.inOut" }, ${(LINK - 1.2).toFixed(3)});
// end card: the ad shrinks to the top, the mascot walks to the centre and waves
tl.fromTo("#panel", { scale: 1 }, { scale: 0.72, duration: 0.55, ease: "power3.inOut", transformOrigin: "50% 0%" }, END);
tl.fromTo("#mascot", { x: 0, y: 0, scale: 1 }, { x: 174, y: -108, scale: 1.12, duration: 0.6, ease: "power3.inOut", transformOrigin: "50% 100%" }, END + 0.05);
tl.fromTo("#bubble-in", { scale: 0.3, opacity: 0, rotation: -8 }, { scale: 1, opacity: 1, rotation: -3, duration: 0.45, ease: "back.out(2)", transformOrigin: "0% 100%" }, ${(LINK - 0.1).toFixed(3)});
tl.fromTo("#brand-in", { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.3, ease: "power2.out" }, END + 0.8);
// mascot: enters, bobs, squashes on every new point
tl.fromTo("#mascot-in", { y: 260 }, { y: 0, duration: 0.45, ease: "back.out(1.6)" }, 0.05);
const take = (s) => {
  tl.to("#mascot-in", { scaleY: 0.92, scaleX: 1.05, duration: 0.08, ease: "power2.out", transformOrigin: "50% 100%" }, s);
  tl.to("#mascot-in", { scaleY: 1.04, scaleX: 0.98, duration: 0.12, ease: "power2.out" }, s + 0.08);
  tl.to("#mascot-in", { scaleY: 1, scaleX: 1, duration: 0.14, ease: "power2.inOut" }, s + 0.2);
};
${JSON.stringify(takes)}.forEach(take);
tl.set("#m-body", { y: 0 }, 0);
for (let s = 0.6; s < D - 0.8; s += 0.8) tl.to("#m-body", { y: -6, duration: 0.4, ease: "sine.inOut", yoyo: true, repeat: 1 }, s);
// gestures
tl.set(["#m-pose", "#m-hop", "#m-shake"], { x: 0, y: 0, rotation: 0, scale: 1, scaleX: 1, transformOrigin: "50% 100%" }, 0);
const ARMS = ["rest", "point", "wave", "think"], EYES = ["open", "up", "wink", "wide", "happy", "squint", "sad"];
let armNow = "point", eyeNow = "open";
const G = ${JSON.stringify(G.sort((a, b) => a[1] - b[1]))};
for (const [type, t, o] of G) {
  if (type === "arm") { if (o !== armNow) { tl.set(".arm-" + armNow, { opacity: 0 }, t); tl.set(".arm-" + o, { opacity: 1 }, t); armNow = o; } continue; }
  if (type === "eyes") { if (o !== eyeNow) { tl.set("#m-e-" + eyeNow, { opacity: 0 }, t); tl.set("#m-e-" + o, { opacity: 1 }, t); eyeNow = o; } continue; }
  if (type === "hop") { tl.to("#m-hop", { y: -o.h, duration: 0.14, ease: "power2.out" }, t); tl.to("#m-hop", { y: 0, duration: 0.2, ease: "bounce.out" }, t + 0.14); }
  if (type === "float") { tl.to("#m-hop", { y: -40, duration: 0.3, ease: "sine.out" }, t); tl.to("#m-hop", { y: 0, duration: 0.35, ease: "sine.in" }, t + 0.3 + o.hold); }
  if (type === "turn") { tl.to("#m-hop", { scaleX: -1, duration: 0.14, ease: "power2.in" }, t); tl.to("#m-hop", { scaleX: 1, duration: 0.16, ease: "power2.out" }, t + 0.14); }
  if (type === "pose") {
    const to = { x: o.x ?? 0, rotation: o.rotation ?? 0, scale: o.scale ?? 1 };
    tl.to("#m-pose", { ...to, duration: 0.22, ease: "back.out(2)" }, t);
    tl.to("#m-pose", { x: 0, rotation: 0, scale: 1, duration: 0.25, ease: "power2.inOut" }, t + 0.22 + Math.max(0, o.hold));
  }
  if (type === "droop") {
    tl.to("#m-pose", { scaleY: 0.93, y: 12, rotation: -3, duration: 0.35, ease: "sine.out" }, t);
    tl.to("#m-pose", { scaleY: 1, y: 0, rotation: 0, duration: 0.3, ease: "sine.inOut" }, t + 0.35 + Math.max(0, o.hold));
  }
  if (type === "shake") { const k = Math.max(2, Math.round(o.dur / 0.09)); for (let i = 0; i < k; i++) tl.to("#m-shake", { rotation: i % 2 ? -o.amp : o.amp, duration: 0.09, ease: "sine.inOut" }, t + i * 0.09); tl.to("#m-shake", { rotation: 0, duration: 0.1 }, t + k * 0.09); }
  if (type === "nod") { tl.to("#m-shake", { rotation: 4, y: 8, duration: 0.12, ease: "power2.out" }, t); tl.to("#m-shake", { rotation: 0, y: 0, duration: 0.18, ease: "power2.inOut" }, t + 0.12); }
}
// blinks (only show while the open eyes are on)
tl.set("#m-e-open", { scaleY: 1, transformOrigin: "50% 50%" }, 0);
${JSON.stringify(blinks)}.forEach((b) => tl.to("#m-e-open", { scaleY: 0.12, duration: 0.06, yoyo: true, repeat: 1, ease: "power1.inOut" }, b));
// wave: the raised arm swings around the shoulder whenever it is up
const WAVES = ${JSON.stringify(G.filter((x) => x[0] === "arm").map((x, i, arr) => [x[1], x[2], arr[i + 1]?.[1] ?? D]).filter((x) => x[1] === "wave").map((x) => [x[0], x[2]]))};
for (const [a, b] of WAVES) for (let s = a + 0.05, k = 0; s < b - 0.3; s += 0.3, k++) tl.to(".arm-wave", { rotation: k % 2 ? 6 : -16, svgOrigin: "214 150", duration: 0.3, ease: "sine.inOut" }, s);
// lip sync
const MO = ${JSON.stringify(mouth)};
let mo = "X";
for (const [t, s] of MO) { if (s === mo) continue; tl.set("#m-mo-" + mo, { opacity: 0 }, t); tl.set("#m-mo-" + s, { opacity: 1 }, t); mo = s; }
window.__timelines = window.__timelines || {};
window.__timelines["main"] = tl;
</script>
</body></html>`;
writeFileSync("index.html", html);
console.log(`index.html: ${D}s, voice ${V.duracao}s, ${words.length} words, ${groups.length} caption groups, ${mouth.length} mouth keys, ${G.length} gestures, ${cuts.length} ad cuts`);
