// Stopframe Media · reel GetHookd 02 «1 marca, 4 ganchos» (Sacred Roots: Meta 2112131829467209, 2073626333358861, 1445496297555865,
// 1156390716898956, all seen Active on 9 Dec 2026). Style of @thepostprotocol (instagram.com/reel/DgrhP8QNZrt): the ad plays full
// screen with its sound, then everything is cut-out stickers with a white border and white line icons that draw themselves on a dark
// brand-glow background, proof early, and the last frame is the first one again (loop). Tomás («luz» look) talks from a small cam
// window in the bottom-left corner (Gil, 9/12/2026).
// Voice: pt-BR «Lucas» (../guiao.json → ../scripts/gerar-voz.py → ../assets/voz.*); nos + cta reused from tomas-hook.
// Clips: bash ../scripts/cortar.sh.   Build: node build.mjs   then   sh ../../hf render --crf 12 -o out/x.mp4
import fs from "node:fs";
import { envelope, visemesAudio, wordsFrom } from "../../lib/lipsync.mjs";
import { tomasRig } from "../../lib/tomas-rig.mjs";

const HERE = new URL(".", import.meta.url).pathname;
const VJ = JSON.parse(fs.readFileSync(HERE + "../assets/voz.json", "utf8"));
fs.copyFileSync(HERE + "../assets/voz.wav", HERE + "assets/voz.wav");
const { head, torso, BG, DEFS, BASE_CSS, LOOK_CSS } = tomasRig();

const H = 5.6;                      // the ad's hook (GetHookd 28, 0-5.6 s, «Don't buy… here's why»)
const T = 5.45;                     // the ad shrinks into a sticker, Tomás's cam pops in
const VS = 5.65;                    // voice starts
const LOOP = 0.6;                   // last seconds: the first frame grows back to full screen
const D = +(VS + VJ.duracao + 1.15).toFixed(2);
const B = Object.fromEntries(VJ.blocos.map((b) => [b.id, { ...b, a: VS + b.start, b: VS + b.start + b.dur, words: wordsFrom(b.alignment, VS) }]));
const norm = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "");
function W(block, text, nth = 1) {
  const hits = B[block].words.filter((w) => norm(w.text) === norm(text));
  if (!hits[nth - 1]) throw new Error(`word «${text}» not in block ${block}`);
  return hits[nth - 1];
}
const r3 = (x) => +(+x).toFixed(3);

// ---------- lip sync ----------
const MOUTH_KEYS = [];
const ENV = envelope(fs.readFileSync(HERE + "../assets/voz.wav"));
const SHIFTS = [];
for (const b of VJ.blocos) { const k = visemesAudio(b.alignment, VS, ENV, { from: b.start - 0.05, to: b.start + b.dur + 0.05 }); SHIFTS.push(k.shift); MOUTH_KEYS.push(...k); }
MOUTH_KEYS.sort((x, y) => x[0] - y[0]);
MOUTH_KEYS.push([r3(B.cta.b + 0.1), "H"]);

// ---------- captions (top band), groups of up to 4 words / 20 letters ----------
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
  const end = Math.min(next ?? Infinity, g[g.length - 1].b + 0.45, D - LOOP);
  return [r3(a), r3(Math.max(end, a + 0.3))];
});
const capHtml = CAPS.map((g, i) => `<div id="cap${i}" class="clip cap" data-start="${capSpan[i][0]}" data-duration="${r3(capSpan[i][1] - capSpan[i][0])}" data-track-index="20"><div class="cap-in">${g.map((w, j) => `<span id="w${i}_${j}" class="w">${w.text}</span>`).join(" ")}</div></div>`).join("\n  ");

// ---------- stage: stickers, chips and line icons, each pinned to words ----------
const EL = [], JS = [], SFX = [];
let track = 100;
function box(id, inner, g, cls = "stk") {
  const b = g.b ?? D - LOOP;
  EL.push(`<div id="${id}" class="${cls}" style="left:${g.x}px;top:${g.y}px;width:${g.w}px;${g.h ? `height:${g.h}px;` : ""}z-index:${g.z ?? 5}">${inner}</div>`);
  JS.push(`tl.set("#${id}", { scale: 0, opacity: 0, rotation: ${g.rot ?? 0} }, 0);`);
  JS.push(`tl.to("#${id}", { scale: 1, opacity: 1, duration: 0.3, ease: "back.out(1.7)" }, ${r3(g.a)});`);
  JS.push(`tl.to("#${id}", { scale: 0.7, opacity: 0, duration: 0.16, ease: "power2.in" }, ${r3(b - 0.16)});`);
  if (g.sfx !== false) SFX.push([g.sfx ?? "sfx-pop.wav", g.a - 0.02, 0.2, g.vol ?? 0.26]);
  return b;
}
const vid = (id, src, g, m = 0, extra = "") => { const b = g.b ?? D - LOOP; box(id, `<video id="${id}-v" class="clip" data-start="${r3(g.a)}" data-duration="${r3(b - g.a)}" data-media-start="${m}" data-track-index="${track++}" muted playsinline src="assets/${src}"></video>${extra}`, g); };
const img = (id, src, g, extra = "") => box(id, `<img src="assets/${src}" alt=""/>${extra}`, g);
const chip = (id, html, g, hot = false) => box(id, `<span class="chip-in${hot ? " hot" : ""}">${html}</span>`, { ...g, h: 0 }, "chip");
const num = (id, n, g) => box(id, `<span>${n}</span>`, { ...g, w: 150, h: 150 }, "num");
function icon(id, inner, g) { // white strokes that draw themselves at g.a
  EL.push(`<svg id="${id}" class="ico" style="left:${g.x}px;top:${g.y}px;width:${g.w}px;height:${g.h}px;z-index:${g.z ?? 6}" viewBox="${g.vb ?? `0 0 ${g.w} ${g.h}`}">${inner}</svg>`);
  JS.push(`tl.fromTo("#${id} .ln", { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: ${g.dur ?? 0.5}, ease: "power2.inOut", stagger: ${g.stagger ?? 0.08}, immediateRender: false }, ${r3(g.a)});`);
  JS.push(`tl.to("#${id}", { opacity: 0, duration: 0.15 }, ${r3((g.b ?? D - LOOP) - 0.15)});`);
  SFX.push(["sfx-swipe.wav", g.a, 0.4, 0.14]);
}
const ln = (d, cls = "ln") => `<path class="${cls}" pathLength="1" d="${d}"/>`;

// scene A · gancho: the ad becomes sticker 1, three more pop in on «quatro», the product on «mesmo produto»
const SLOT = [0, 1, 2, 3].map((i) => ({ x: 52 + i * 250, y: 470, w: 220, h: 391, rot: [-4, 3, -2, 4][i] }));
const aOut = B.prova.a - 0.05;
const tQuatro = W("gancho", "quatro").a;
[["s21.mp4", 0.2], ["s23.mp4", 0], ["s20.mp4", 0]].forEach(([src, m], i) => vid(`a${i + 1}`, src, { ...SLOT[i + 1], a: tQuatro + i * 0.12, b: aOut }, m));
const tMesmo = W("gancho", "mesmo").a - 0.1;
img("a-pouch", "pouch.jpg", { x: 440, y: 1150, w: 272, h: 340, rot: 3, a: tMesmo + 0.25, b: aOut });
icon("a-arrows", [162, 412, 662, 912].map((x) => ln(`M${x} 890 C ${x} 1010, 576 1010, 576 1130`)).join(""), { x: 0, y: 0, w: 1080, h: 1920, a: tMesmo - 0.1, b: aOut, dur: 0.4 });
chip("a-same", "MESMO<br/>PRODUTO", { x: 730, y: 1250, w: 300, a: W("gancho", "produto").a, b: aOut }, true);

// scene B · prova: the Ad Library entries (all 4 Active), the oldest and the newest with their days
const bA = aOut, bOut = B.formato.a - 0.05;
chip("b-chip", `<i class="dot"></i>4 ANÚNCIOS ATIVOS`, { x: 0, y: 392, w: 1080, a: bA + 0.05, b: bOut });
const RING = `<div class="ring"></div>`;
img("b-20", "lib-20.png", { x: 160, y: 490, w: 760, h: 314, rot: -2, a: W("prova", "antigo").a - 0.25, b: bOut }, RING);
chip("b-46", "46 DIAS", { x: 600, y: 742, w: 420, rot: -5, a: W("prova", "quarenta").a, b: bOut, vol: 0.4 }, true);
img("b-28", "lib-28.png", { x: 160, y: 836, w: 760, h: 314, rot: 2, a: W("prova", "novo", 2).a - 0.2, b: bOut }, RING);
chip("b-36", "36 DIAS", { x: 600, y: 1090, w: 420, rot: 4, a: W("prova", "trinta").a, b: bOut, vol: 0.4 }, true);
img("b-21", "lib-21.png", { x: 430, y: 1250, w: 280, h: 116, rot: -3, a: bA + 0.25, b: bOut, sfx: false });
img("b-23", "lib-23.png", { x: 730, y: 1290, w: 280, h: 116, rot: 3, a: bA + 0.35, b: bOut, sfx: false });
JS.push(`tl.fromTo("#b-20 .ring, #b-28 .ring", { scale: 1.3, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.3, ease: "back.out(2)", stagger: ${r3(W("prova", "trinta").a - W("prova", "quarenta").a)}, immediateRender: false }, ${r3(W("prova", "quarenta").a - 0.15)});`);

// scene C · formato: three ads as strips (beginning | middle | end); the middles match, the beginnings change
const cA = bOut, cOut = B.ganchos.a - 0.05;
const ROWS = [["28", 430], ["23", 640], ["20", 850]];
const tTres = W("formato", "três").a, tMesma = W("formato", "mesma").a, tComeco = W("formato", "começo").a;
chip("c-h1", "COMEÇO", { x: 46, y: 374, w: 240, a: tTres, b: cOut, sfx: false }, false);
chip("c-h2", "MEIO", { x: 420, y: 374, w: 240, a: tTres + 0.1, b: cOut, sfx: false }, false);
chip("c-h3", "FIM", { x: 830, y: 374, w: 200, a: tTres + 0.2, b: cOut, sfx: false }, false);
ROWS.forEach(([n, y], i) => {
  const a = tTres + 0.15 + i * 0.12;
  icon(`c-strip${i}`, `<rect class="ln" pathLength="1" x="286" y="${y + 18}" width="714" height="150" rx="26"/>${ln(`M850 ${y + 18} V ${y + 168}`)}`, { x: 0, y: 0, w: 1080, h: 1920, a, b: cOut, dur: 0.45 });
  img(`c-f${n}`, `f${n}.jpg`, { x: 80, y, w: 186, h: 186, rot: [-3, 2, -2][i], a, b: cOut }, `<div class="ring2"></div>`);
  img(`c-m${n}`, `m${n}.jpg`, { x: 478, y: y + 6, w: 174, h: 174, rot: [2, -2, 3][i], a: a + 0.08, b: cOut, sfx: false });
});
chip("c-same", "MEIO ≈ IGUAL", { x: 420, y: 1190, w: 600, a: tMesma, b: cOut });
chip("c-diff", "O COMEÇO MUDA", { x: 420, y: 1300, w: 600, a: tComeco, b: cOut, vol: 0.4 }, true);
JS.push(`tl.to("#c-m28, #c-m23, #c-m20", { opacity: 0.35, duration: 0.25 }, ${r3(tComeco)});`);
JS.push(`tl.fromTo(".ring2", { scale: 1.3, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.3, ease: "back.out(2)", stagger: 0.08, immediateRender: false }, ${r3(tComeco)});`);

// scene D · ganchos: one hook at a time, number + label + a line icon; «não compre» stamped over the first two
const d1 = W("ganchos", "um").a - 0.12, d2 = W("ganchos", "dois").a - 0.12, dN = W("ganchos", "os").a - 0.12;
const d3 = W("ganchos", "três").a - 0.12, d4 = W("ganchos", "quatro").a - 0.12, dOut = B.licao.a - 0.05;
const BIG = { x: 70, y: 420, w: 380, h: 676 };
vid("d-28", "s28.mp4", { ...BIG, rot: -3, a: d1, b: d2 }, 0.2);
num("d-n1", "1", { x: 540, y: 440, a: d1 + 0.1, b: d2 });
chip("d-l1", "A PRENSA", { x: 480, y: 626, w: 560, a: d1 + 0.25, b: d2, sfx: false });
icon("d-i1", [ln("M600 760 H 920"), ln("M620 760 V 800 H 900 V 760"), ln("M760 800 V 880"), ln("M700 900 H 820 V 1000 H 700 Z"), ln("M600 1040 H 920"), ln("M690 860 l 20 30 l 20 -30"), ln("M790 860 l 20 30 l 20 -30")].join(""), { x: 0, y: 0, w: 1080, h: 1920, a: d1 + 0.3, b: d2 });
vid("d-21", "s21.mp4", { ...BIG, rot: 3, a: d2, b: dN }, 0.2);
num("d-n2", "2", { x: 540, y: 440, a: d2 + 0.1, b: dN });
chip("d-l2", "O HOMEM", { x: 480, y: 626, w: 560, a: d2 + 0.25, b: dN, sfx: false });
icon("d-i2", [ln("M610 760 H 910 Q 950 760 950 800 V 930 Q 950 970 910 970 H 720 L 650 1030 V 970 H 610 Q 570 970 570 930 V 800 Q 570 760 610 760 Z"), ln("M650 840 H 870"), ln("M650 895 H 810")].join(""), { x: 0, y: 0, w: 1080, h: 1920, a: d2 + 0.3, b: dN });
vid("d-28b", "s28.mp4", { x: 110, y: 430, w: 360, h: 640, rot: -5, a: dN, b: d3 }, 0.2);
vid("d-21b", "s21.mp4", { x: 610, y: 440, w: 360, h: 640, rot: 4, a: dN + 0.08, b: d3, sfx: false }, 0.2);
chip("d-stamp", "NÃO COMPRE", { x: 0, y: 690, w: 1080, rot: -7, a: W("ganchos", "não").a - 0.05, b: d3, vol: 0.5, z: 8 }, true);
vid("d-23", "s23.mp4", { ...BIG, rot: -3, a: d3, b: d4 }, 0);
num("d-n3", "3", { x: 540, y: 440, a: d3 + 0.1, b: d4 });
chip("d-l3", "O DESENHO", { x: 480, y: 626, w: 560, a: d3 + 0.25, b: d4, sfx: false });
chip("d-wife", `<b class="ok">✓</b> A ESPOSA`, { x: 480, y: 800, w: 560, a: W("ganchos", "esposa").a - 0.05, b: d4 });
chip("d-sick", `<b class="no">✗</b> O DOENTE`, { x: 480, y: 930, w: 560, a: W("ganchos", "doente").a - 0.1, b: d4 });
vid("d-20", "s20.mp4", { ...BIG, rot: 3, a: d4, b: dOut }, 0, `<div class="scan"></div>`);
num("d-n4", "4", { x: 540, y: 440, a: d4 + 0.1, b: dOut });
chip("d-l4", "O ESQUELETO", { x: 480, y: 626, w: 560, a: d4 + 0.25, b: dOut, sfx: false });
icon("d-i4", [ln("M600 800 V 760 H 640"), ln("M880 760 H 920 V 800"), ln("M920 980 V 1020 H 880"), ln("M640 1020 H 600 V 980"), ln("M760 790 V 990"), ln("M760 830 Q 700 830 688 870"), ln("M760 830 Q 820 830 832 870"), ln("M760 880 Q 704 880 694 920"), ln("M760 880 Q 816 880 826 920"), ln("M760 930 Q 712 930 704 966"), ln("M760 930 Q 808 930 816 966")].join(""), { x: 0, y: 0, w: 1080, h: 1920, a: d4 + 0.3, b: dOut });
JS.push(`tl.fromTo("#d-20 .scan", { y: 0 }, { y: 640, duration: 1.1, ease: "sine.inOut", yoyo: true, repeat: 1, immediateRender: false }, ${r3(d4 + 0.3)});`);

// scene E · lição: the perfect ad gets crossed out; four beginnings; the audience picks
const eA = dOut, eOut = B.nos.a - 0.05, tConta = W("licao", "conta").a - 0.1;
chip("e-h", "A LIÇÃO", { x: 0, y: 392, w: 1080, a: eA + 0.05, b: tConta + 0.1 }, true);
icon("e-star", ln("M540 520 L 588 640 L 716 646 L 616 726 L 650 850 L 540 780 L 430 850 L 464 726 L 364 646 L 492 640 Z"), { x: 0, y: 0, w: 1080, h: 1920, a: W("licao", "procura").a - 0.1, b: tConta, dur: 0.6 });
icon("e-x", ln("M380 880 L 700 500", "ln hotln"), { x: 0, y: 0, w: 1080, h: 1920, a: W("licao", "perfeito").a + 0.1, b: tConta, dur: 0.25 });
[["s28.mp4", 0.2], ["s21.mp4", 0.2], ["s23.mp4", 0], ["s20.mp4", 0]].forEach(([src, m], i) => vid(`e${i}`, src, { ...SLOT[i], a: tConta + 0.05 + i * 0.1, b: eOut }, m));
const tPub = W("licao", "público").a - 0.15;
icon("e-people", [380, 540, 700].map((x) => `<circle class="ln" pathLength="1" cx="${x}" cy="950" r="34"/>${ln(`M${x - 62} 1060 Q ${x - 62} 1000 ${x} 1000 Q ${x + 62} 1000 ${x + 62} 1060`)}`).join(""), { x: 0, y: 0, w: 1080, h: 1920, a: tPub, b: eOut, dur: 0.45 });
chip("e-pick", "O PÚBLICO ESCOLHE", { x: 420, y: 1250, w: 600, a: W("licao", "escolher").a - 0.1, b: eOut }, true);

// scene F · nós: our own AI ads; scene G · cta: the site, «link na bio»
const fA = eOut, fOut = B.cta.a - 0.05;
[["bakery.mp4", { x: 60, y: 460, rot: -4 }], ["bruma-sip.mp4", { x: 390, y: 430, rot: 2 }], ["film-drift.mp4", { x: 720, y: 470, rot: -3 }]].forEach(([src, g], i) => vid(`f${i}`, src, { ...g, w: 300, h: 533, a: fA + 0.05 + i * 0.14, b: fOut }, 0));
chip("f-own", `<i class="dot"></i>FEITO POR NÓS`, { x: 420, y: 1190, w: 600, a: fA + 0.3, b: fOut });
chip("f-brand", "Stopframe Media", { x: 420, y: 1300, w: 600, a: W("nos", "stopframe").a - 0.05, b: fOut }, true);
img("g-site", "site-topo.jpg", { x: 250, y: 420, w: 580, h: 700, rot: 2, a: fOut, b: D - LOOP });
chip("g-bio", "↑ LINK NA BIO", { x: 400, y: 1200, w: 640, a: W("cta", "link").a - 0.1, b: D - LOOP, vol: 0.45 }, true);
chip("g-brand", "Stopframe Media", { x: 400, y: 1330, w: 640, a: B.cta.b - 0.05, b: D - LOOP });
JS.push(`tl.fromTo("#g-site img", { y: 0 }, { y: -1100, duration: ${r3(D - LOOP - fOut)}, ease: "sine.inOut", immediateRender: false }, ${r3(fOut)});`);

// ---------- Tomás in the cam window: acting anchored to words (head only) ----------
const ACT = [];
const at = (t, js) => ACT.push([r3(t), js]);
const look = (t, x = 7, y = -6, d = 0.55) => { at(t, `A(".irisg", { x: ${x}, y: ${y}, duration: 0.12 }, ${r3(t)});`); at(t + d, `A(".irisg", { x: 0, y: 0, duration: 0.14 }, ${r3(t + d)});`); };
const browsUp = (t, d = 0.5) => { at(t, `A("#brow-l, #brow-r", { y: -13, duration: 0.12, ease: "power2.out" }, ${r3(t)});`); at(t + d, `A("#brow-l, #brow-r", { y: 0, duration: 0.2 }, ${r3(t + d)});`); };
const knowing = (t, d = 0.8) => {
  at(t, `A("#brow-r", { y: -26, rotation: -8, svgOrigin: "615 515", duration: 0.16, ease: "power2.out" }, ${r3(t)}); A("#brow-l", { y: 4, rotation: 3, svgOrigin: "465 515", duration: 0.16, ease: "power2.out" }, ${r3(t)});`);
  at(t + d, `A("#brow-r", { y: 0, rotation: 0, svgOrigin: "615 515", duration: 0.25 }, ${r3(t + d)}); A("#brow-l", { y: 0, rotation: 0, svgOrigin: "465 515", duration: 0.25 }, ${r3(t + d)});`);
};
const tilt = (t, r, x = 0) => at(t, `A("#head-act", { rotation: ${r}, x: ${x}, svgOrigin: "540 840", duration: 0.35 }, ${r3(t)});`);
const busy = [];
const SH = (t) => { at(t, `A("#head-bob", { rotation: -4, svgOrigin: "540 840", duration: 0.09 }, ${r3(t)}); A("#head-bob", { rotation: 4, svgOrigin: "540 840", duration: 0.12 }, ${r3(t + 0.09)}); A("#head-bob", { rotation: 0, svgOrigin: "540 840", duration: 0.12 }, ${r3(t + 0.21)});`); busy.push([t - 0.1, t + 0.45]); };
const ND = (t) => { at(t, `A("#head-bob", { y: 11, duration: 0.12, ease: "power2.out" }, ${r3(t)}); A("#head-bob", { y: 0, duration: 0.2 }, ${r3(t + 0.13)});`); busy.push([t - 0.1, t + 0.45]); };

browsUp(W("gancho", "achei").a - 0.05, 0.6); look(tQuatro); tilt(tQuatro, -3, -3); knowing(W("gancho", "mesmo").a - 0.05, 0.8);
SH(W("prova", "nenhum").a); look(W("prova", "antigo").a); browsUp(W("prova", "quarenta").a, 0.7); ND(W("prova", "dias").a);
look(W("prova", "novo", 2).a); tilt(W("prova", "novo", 2).a, 2.5, 2); ND(W("prova", "trinta").a);
tilt(tTres, -2, -2); look(tTres + 0.1); knowing(tMesma - 0.05, 0.7); browsUp(tComeco - 0.05, 0.6); ND(tComeco + 0.1);
look(d1 + 0.1); look(d2 + 0.1); tilt(d2, 2.5, 2); SH(W("ganchos", "compre").a); look(d3 + 0.1); tilt(d3, -2.5, -2);
knowing(W("ganchos", "esposa").a - 0.05, 0.6); SH(W("ganchos", "doente").a); look(d4 + 0.1); browsUp(W("ganchos", "esqueleto").a, 0.7);
tilt(W("licao", "lição").a, -3, -4); browsUp(W("licao", "lição").a, 0.6); SH(W("licao", "perfeito").a); look(tConta + 0.2); tilt(tConta, 0, 0);
ND(W("licao", "quatro").a); look(tPub + 0.1); knowing(W("licao", "escolher").a - 0.05, 0.7);
browsUp(W("nos", "stopframe").a, 0.7); ND(W("nos", "vendem").a); tilt(W("nos", "vendem").a, -2.5, -3);
look(W("cta", "anúncio").a); tilt(W("cta", "anúncio").a, 2, 2); browsUp(W("cta", "link").a, 0.9); tilt(B.cta.b + 0.1, 3, 0);
let lastBob = -9;
for (const b of VJ.blocos) for (const w of B[b.id].words) {
  if (norm(w.text).length < 5 || w.a - lastBob < 0.55 || busy.some(([x, y]) => w.a > x && w.a < y)) continue;
  at(w.a, `A("#head-bob", { y: 4, duration: 0.1, ease: "power2.out" }, ${r3(w.a)}); A("#head-bob", { y: 0, duration: 0.14 }, ${r3(w.a + 0.11)});`); lastBob = w.a;
}
let seed = 11; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
for (let t = T + 0.9; t < D - 0.3; t += 2.4 + rnd() * 1.4) {
  at(t, `A("#eye-l", { scaleY: 0.08, svgOrigin: "468 566", duration: 0.05 }, ${r3(t)}); A("#eye-l", { scaleY: 1, svgOrigin: "468 566", duration: 0.07 }, ${r3(t + 0.08)});
A("#eye-r", { scaleY: 0.08, svgOrigin: "612 566", duration: 0.05 }, ${r3(t)}); A("#eye-r", { scaleY: 1, svgOrigin: "612 566", duration: 0.07 }, ${r3(t + 0.08)});`);
}

// ---------- sound: whoosh as the ad becomes a sticker, a swipe on each scene, pops on stickers and chips ----------
for (const t of [bA, cA, d1, d2, dN, d3, d4, eA, fA, fOut]) SFX.push(["sfx-swipe.wav", t - 0.08, 0.45, 0.3]);
SFX.push(["sfx-whoosh.wav", T - 0.05, 0.7, 0.5], ["sfx-whoosh.wav", D - LOOP - 0.05, 0.6, 0.35]);
SFX.sort((x, y) => x[1] - y[1]);
const sfxHtml = SFX.map(([f, a, d, v], i) => `<audio id="sfx${i}" class="clip" data-start="${r3(Math.max(0, a))}" data-duration="${d}" data-volume="${v}" data-track-index="${40 + i}" src="assets/${f}"></audio>`).join("\n  ");

const html = `<!doctype html>
<html lang="pt-BR" data-resolution="portrait">
<head><meta charset="UTF-8" /><meta name="viewport" content="width=1080, height=1920" />
<!-- Stopframe Media · GetHookd 02 «1 marca, 4 ganchos». Generated by build.mjs from ../guiao.json + ../assets/voz.json: edit there, not here. -->
<script src="https://cdn.jsdelivr.net/npm/gsap@3.14.2/dist/gsap.min.js"></script>
<style>
  @font-face { font-family: "Plus Jakarta Sans"; src: url("assets/fonts/plus-jakarta-sans.woff2") format("woff2"); font-weight: 200 800; }
  * { margin: 0; padding: 0; box-sizing: border-box; }
  html, body { width: 1080px; height: 1920px; overflow: hidden; background: #0d0a1a; }
  #root { position: absolute; inset: 0; width: 1080px; height: 1920px; overflow: hidden; font-family: "Plus Jakarta Sans", sans-serif; color: #fff; }
  #bg { position: absolute; inset: 0; background:
    radial-gradient(ellipse 95% 38% at 50% 104%, rgba(255,46,126,.62) 0%, rgba(255,122,26,.22) 45%, rgba(13,10,26,0) 75%),
    radial-gradient(ellipse 70% 30% at 50% -6%, rgba(120,70,255,.28) 0%, rgba(13,10,26,0) 70%),
    linear-gradient(180deg, #120d24 0%, #0d0a1a 55%, #1a0c22 100%); }
  .stk { position: absolute; border: 10px solid #fff; border-radius: 26px; overflow: hidden; background: #111; box-shadow: 0 26px 60px rgba(0,0,0,.55); }
  .stk video, .stk img { position: absolute; left: 0; top: 0; width: 100%; height: 100%; object-fit: cover; display: block; }
  #g-site img { height: auto; object-fit: initial; }
  .chip { position: absolute; text-align: center; }
  .chip-in { display: inline-flex; align-items: center; gap: 14px; padding: 14px 32px; border-radius: 99px; background: rgba(28,21,48,.94); border: 4px solid #fff; font-size: 46px; font-weight: 800; line-height: 1.08; letter-spacing: -.01em; color: #fff; box-shadow: 0 16px 40px rgba(0,0,0,.45); }
  .chip-in.hot { background: linear-gradient(90deg, #e3166a, #d9530a); }
  #a-same .chip-in { font-size: 40px; border-radius: 34px; }
  #b-46 .chip-in, #b-36 .chip-in { font-size: 64px; padding: 12px 36px; }
  #d-stamp .chip-in { font-size: 120px; padding: 14px 54px; border-width: 8px; border-radius: 40px; letter-spacing: -.02em; }
  #c-h1 .chip-in, #c-h2 .chip-in, #c-h3 .chip-in { font-size: 30px; padding: 6px 20px; border-width: 3px; background: rgba(28,21,48,.7); }
  #g-bio .chip-in { font-size: 60px; padding: 18px 40px; border-width: 6px; }
  .dot { display: inline-block; width: 22px; height: 22px; border-radius: 50%; background: #2EE59D; box-shadow: 0 0 14px #2EE59D; }
  .ok { color: #2EE59D; } .no { color: #FF4D6D; }
  .num { position: absolute; border-radius: 50%; background: linear-gradient(135deg, #FF2E7E, #FF7A1A); border: 6px solid #fff; display: flex; align-items: center; justify-content: center; font-size: 92px; font-weight: 800; box-shadow: 0 20px 50px rgba(0,0,0,.45); }
  .ico { position: absolute; overflow: visible; pointer-events: none; }
  .ln { fill: none; stroke: #fff; stroke-width: 9; stroke-linecap: round; stroke-linejoin: round; stroke-dasharray: 1; stroke-dashoffset: 1; }
  .hotln { stroke: #FF2E7E; stroke-width: 16; filter: drop-shadow(0 0 12px rgba(255,46,126,.8)); }
  .ring { position: absolute; left: 12px; top: 150px; width: 520px; height: 64px; border: 7px solid #FF2E7E; border-radius: 18px; box-shadow: 0 0 26px rgba(255,46,126,.7); opacity: 0; }
  .ring2 { position: absolute; inset: 0; border: 9px solid #FF2E7E; border-radius: 16px; box-shadow: inset 0 0 24px rgba(255,46,126,.8); opacity: 0; }
  .scan { position: absolute; left: 0; top: 0; width: 100%; height: 10px; background: #fff; box-shadow: 0 0 30px 10px rgba(255,46,126,.75); }
  #ad { position: absolute; left: 0; top: 0; width: 1080px; height: 1920px; overflow: hidden; z-index: 12; background: #000; }
  #ad video { position: absolute; left: 0; top: 0; width: 100%; height: 100%; object-fit: cover; }
  #loopw { position: absolute; left: 0; top: 0; width: 1080px; height: 1920px; overflow: hidden; z-index: 60; opacity: 0; }
  #loopw img { width: 100%; height: 100%; display: block; }
  #cam { position: absolute; left: 56px; top: 1150px; width: 300px; height: 410px; border: 10px solid #fff; border-radius: 40px; overflow: hidden; z-index: 25; background: #e9e4dc; box-shadow: 0 26px 60px rgba(0,0,0,.55); }
  #charwrap { position: absolute; inset: 0; }
  #charwrap svg { width: 100%; height: 100%; display: block; }
  #cam text.piet { display: none; }
  .cap { position: absolute; left: 0; width: 1080px; top: 238px; text-align: center; z-index: 30; }
  .cap-in { display: inline-block; max-width: 980px; padding: 4px 26px 12px; border-radius: 30px; background: rgba(28,21,48,.86); font-size: 72px; font-weight: 800; line-height: 1.05; letter-spacing: -.02em; }
  .w { display: inline-block; margin: 0 .08em; color: #fff; background-image: linear-gradient(90deg, #FF2E7E, #FF7A1A); -webkit-background-clip: text; background-clip: text; }
  ${BASE_CSS}
  ${LOOK_CSS.plano}
  ${LOOK_CSS.luz}
</style>
</head>
<body>
<div id="root" data-composition-id="main" data-start="0" data-duration="${D}" data-width="1080" data-height="1920">
  <div id="bg"></div>
  ${EL.join("\n  ")}
  <div id="ad">
    <video id="hookv" class="clip" data-start="0" data-duration="${H}" data-track-index="2" muted playsinline src="assets/hook.mp4"></video>
    <video id="ad28" class="clip" data-start="${H}" data-duration="${r3(aOut - H)}" data-media-start="0.3" data-track-index="3" muted playsinline src="assets/s28.mp4"></video>
  </div>
  <div id="cam"><div id="charwrap" class="clip" data-start="${r3(T - 0.1)}" data-duration="${r3(D - T + 0.1)}" data-track-index="1">
   <svg viewBox="245 175 590 806" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg"><defs>${DEFS}</defs>
    <g id="bgS">${BG.luz}</g>
    <g id="char-all"><g id="char">${torso}${head}</g></g>
   </svg>
  </div></div>
  <div id="loopw"><img src="assets/loop.jpg" alt=""/></div>
  <audio id="ad-audio" class="clip" data-start="0" data-duration="5.75" data-volume="0.9" data-track-index="30" src="assets/hook-audio.wav"></audio>
  <audio id="voz" class="clip" data-start="${VS}" data-duration="${VJ.duracao}" data-volume="1" data-track-index="31" src="assets/voz.wav"></audio>
  ${sfxHtml}
  ${capHtml}
</div>
<script>
const tl = gsap.timeline({ paused: true });
const A = (target, vars, at) => { vars.ease = vars.ease || "sine.inOut"; return tl.to(target, vars, at); };

// captions: the spoken word lights up in the brand gradient
const CW = ${JSON.stringify(CAPS.map((g) => g.map((w) => [r3(w.a), r3(w.b)])))};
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

// hook: the ad full screen with its sound, nothing on top; then it shrinks into sticker 1 of 4
tl.set("#ad", { x: 0, y: 0, scale: 1, rotation: 0, borderRadius: 0, boxShadow: "0 0 0 0px #fff, 0 0 0 rgba(0,0,0,0)", transformOrigin: "0% 0%", opacity: 1 }, 0);
tl.to("#ad", { x: ${SLOT[0].x}, y: ${SLOT[0].y}, scale: ${r3(SLOT[0].w / 1080)}, rotation: ${SLOT[0].rot}, borderRadius: 128, boxShadow: "0 0 0 49px #fff, 0 120px 300px rgba(0,0,0,.55)", duration: 0.5, ease: "power3.inOut" }, ${T});
tl.to("#ad", { opacity: 0, duration: 0.16, ease: "power2.in" }, ${r3(aOut - 0.16)});
// Tomás's cam pops in, slow push-in, breathing, small head sway
tl.set("#cam", { scale: 0, opacity: 0, rotation: -3 }, 0);
tl.to("#cam", { scale: 1, opacity: 1, duration: 0.35, ease: "back.out(1.7)" }, ${r3(T + 0.15)});
tl.to("#cam", { opacity: 0, duration: 0.2 }, ${r3(D - LOOP + 0.05)});
tl.fromTo("#char-all", { scale: 1.05 }, { scale: 1, svgOrigin: "540 700", duration: 4, ease: "power1.out", immediateRender: false }, ${T});
A("#torso", { scaleY: 1.008, svgOrigin: "540 1920", duration: 1.3, yoyo: true, repeat: ${Math.ceil((D - T) / 1.3)} }, ${T});
A("#head-idle", { rotation: 0.9, svgOrigin: "540 840", duration: 0.9, yoyo: true, repeat: ${Math.ceil((D - T) / 0.9)} }, ${T});

// stage
${JS.join("\n")}

// loop: the first frame of the ad grows back to full screen, so the reel restarts without a cut
tl.set("#loopw", { x: 430, y: 700, scale: 0.2, rotation: 3, borderRadius: 128, boxShadow: "0 0 0 49px #fff", transformOrigin: "0% 0%", opacity: 0 }, 0);
tl.to("#loopw", { opacity: 1, duration: 0.08 }, ${r3(D - LOOP)});
tl.to("#loopw", { x: 0, y: 0, scale: 1, rotation: 0, borderRadius: 0, boxShadow: "0 0 0 0px #fff", duration: 0.42, ease: "power3.inOut" }, ${r3(D - LOOP + 0.02)});

// Tomás acting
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
console.log("ok · D", D, "· começo", r3(tComeco), "· perfeito", r3(W("licao", "perfeito").a), "· não", r3(W("ganchos", "não").a), "· captions", CAPS.length, "· stage elements", EL.length, "· sfx", SFX.length, "· mouth keys", MOUTH_KEYS.length, "· lag", SHIFTS.join("/"));
