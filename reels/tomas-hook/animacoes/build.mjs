// Stopframe Media · Tomás drawn and animated 100% in code (no paid tools), 4 looks from one rig (Gil, 08/12/2026).
// Same format as teste-junto-v2: the Penrose Skin ad plays full screen with its sound, then shrinks into a phone card that
// Tomás holds at chest height while he says the hook. Lip sync from the word timings of the voice (lib/lipsync.mjs),
// gestures anchored to words: points at the ad («Esta marca»), open palm («toda a gente»), finger to the eye («já tinha visto»).
//   node build.mjs plano|comic|papel|lapis   → writes index.html (then render with HyperFrames)
import fs from "node:fs";
import { visemes } from "../../lib/lipsync.mjs";

const STYLE = process.argv[2] || "plano";
const S = {
  plano: { fps: 30, label: "PLANO" },
  comic: { fps: 30, label: "CÓMIC" },
  papel: { fps: 12, label: "PAPEL · STOP-MOTION" },
  lapis: { fps: 12, label: "LÁPIZ" },
}[STYLE];
if (!S) throw new Error("style?");
const T = 4.6; // Tomás starts (the ad shrinks into the card)
const D = +(T + 3.95).toFixed(2);
// word timings of assets/voz.wav (Parakeet + silence detection)
const WORDS = [["Esta", 0.07, 0.4], ["marca", 0.4, 0.77], ["pegou", 0.84, 1.2], ["num", 1.2, 1.36], ["formato", 1.42, 1.92], ["que", 1.92, 2.02],
  ["toda", 2.14, 2.34], ["a", 2.4, 2.52], ["gente", 2.52, 2.8], ["já", 2.8, 2.96], ["tinha", 2.96, 3.28], ["visto…", 3.28, 3.68]];
const GROUPS = [[0, 2, 0.04, 0.8], [2, 5, 0.8, 1.94], [5, 9, 1.94, 2.8], [9, 12, 2.8, 3.95]]; // words [from, to), shown [a, b)

// ElevenLabs-style character alignment built from the word timings (letters spread evenly inside each word)
function alignment(words) {
  const c = [], s = [], e = [];
  words.forEach(([w, a, b], i) => {
    if (i) { c.push(" "); s.push(words[i - 1][2]); e.push(a); }
    const L = [...w], n = L.filter((ch) => /\p{L}/u.test(ch)).length, step = (b - a) / Math.max(1, n);
    let k = 0;
    for (const ch of L) {
      if (/\p{L}/u.test(ch)) { c.push(ch); s.push(a + k * step); e.push(a + (k + 1) * step); k++; } else { c.push(ch); s.push(b); e.push(b); }
    }
  });
  return { characters: c, character_start_times_seconds: s, character_end_times_seconds: e };
}
const q = (t) => (S.fps < 30 ? Math.round(t * S.fps) / S.fps : t);
let MOUTH_KEYS = visemes(alignment(WORDS), T).map(([t, m]) => [+q(t).toFixed(3), m]);
MOUTH_KEYS[MOUTH_KEYS.length - 1][1] = "S"; // ends on a knowing smirk
MOUTH_KEYS = MOUTH_KEYS.filter((k, i, a) => i === 0 || k[0] !== a[i - 1][0] || i === a.length - 1);

// seeded random (boil / stop-motion jitter must be the same every render)
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

// ---------- the rig (1080×1920 space) ----------
const mirror = (d) => d.replace(/(-?\d+\.?\d*)[ ,]+(-?\d+\.?\d*)/g, (m, x, y) => `${+(1080 - x).toFixed(1)} ${y}`);
const P = (cls, d, extra = "") => `<path class="${cls}" d="${d}" ${extra}/>`;
const both = (cls, d) => P(cls, d) + P(cls, mirror(d));

const MX = 540, MY = 732;
function openMouth(w, h, { teeth = 0, tongue = false, pad = 13 } = {}, id) {
  const inner = `M${MX - w / 2} ${MY} Q${MX} ${MY - h} ${MX + w / 2} ${MY} Q${MX} ${MY + h} ${MX - w / 2} ${MY} Z`;
  const outer = `M${MX - w / 2 - pad} ${MY} Q${MX} ${MY - h - pad * 2} ${MX + w / 2 + pad} ${MY} Q${MX} ${MY + h + pad * 2.3} ${MX - w / 2 - pad} ${MY} Z`;
  return `<clipPath id="cl-${id}"><path d="${inner}"/></clipPath>${P("lip o", outer)}${P("mouthIn", inner)}
<g clip-path="url(#cl-${id})">${teeth ? `<rect class="teeth" x="${MX - w / 2}" y="${MY - h / 2 - 2}" width="${w}" height="${teeth + 2}"/>` : ""}${tongue ? `<ellipse class="tongue" cx="${MX}" cy="${MY + h * 0.4}" rx="${w * 0.33}" ry="${h * 0.3}"/>` : ""}</g>
<ellipse class="hi" cx="${MX}" cy="${MY + h / 2 + pad * 0.7}" rx="${w * 0.22 + 6}" ry="3.5"/>`;
}
const MOUTH = {
  X: `${P("lip o", "M486 729 Q512 716 532 720 Q540 724 548 720 Q568 716 594 729 Q540 735 486 729 Z")}${P("lipL o", "M490 731 Q540 738 590 731 Q570 756 540 758 Q510 756 490 731 Z")}${P("lipLine", "M484 728 Q540 740 596 728")}<ellipse class="hi" cx="540" cy="747" rx="20" ry="3.5"/>`,
  A: `${P("lip o", "M486 731 Q540 721 594 731 Q540 736 486 731 Z")}${P("lipL o", "M486 732 Q540 737 594 732 Q540 750 486 732 Z")}${P("lipLine", "M482 731 Q540 737 598 731")}`,
  B: openMouth(74, 16, { teeth: 7 }, "B"),
  C: openMouth(80, 32, { teeth: 9, tongue: true }, "C"),
  D: openMouth(84, 54, { teeth: 10, tongue: true }, "D"),
  E: openMouth(56, 46, { teeth: 7, tongue: true }, "E"),
  F: openMouth(32, 26, { pad: 16 }, "F"),
  G: `${openMouth(78, 14, { teeth: 14 }, "G")}${P("lipL o", "M486 737 Q540 729 594 737 Q540 756 486 737 Z")}`,
  S: `${P("lip o", "M488 732 Q514 720 534 723 Q544 725 552 721 Q576 711 602 716 Q560 738 488 732 Z")}${P("lipL o", "M492 733 Q546 742 600 718 Q586 752 540 758 Q505 756 492 733 Z")}${P("lipLine", "M486 732 Q548 742 604 714")}`,
};
const mouths = Object.entries(MOUTH).map(([k, v]) => `<g id="mo-${k}" class="mo">${v}</g>`).join("\n");

const eye = (id, alm, lid, cx, cy) => `<g id="${id}" class="eye"><clipPath id="${id}-c"><path d="${alm}"/></clipPath>
${P("eyeW o2", alm)}<g clip-path="url(#${id}-c)"><g id="${id}-i" class="irisg"><circle class="iris" cx="${cx}" cy="${cy}" r="17"/><circle class="pupil" cx="${cx}" cy="${cy}" r="8"/><circle class="glint" cx="${cx - 5}" cy="${cy - 5}" r="3.6"/></g></g>${P("lid", lid)}</g>`;
const ALM = "M426 570 Q466 532 510 566 Q470 598 426 570 Z", LID = "M422 571 Q466 528 514 564";

const CURLS = [[350, 448, 27], [334, 488, 25], [340, 528, 22], [358, 562, 17], [380, 436, 20], [374, 476, 17], [394, 474, 15]];
const curls = CURLS.flatMap(([x, y, r]) => [[x, y, r], [1080 - x, y, r]])
  .map(([x, y, r]) => `<circle class="hair o" cx="${x}" cy="${y}" r="${r}"/><path class="hairL" d="M${x - r * 0.45} ${y - r * 0.1} Q${x} ${y - r * 0.6} ${x + r * 0.45} ${y - r * 0.1}"/>`).join("");

const head = `
<g id="head-act"><g id="head-bob"><g id="head-idle">
 <g class="part">${both("hair o", "M352 430 C316 472 310 562 334 622 L382 614 C368 540 372 470 394 440 Z")}</g>
 <g class="part">${P("skin o", "M368 510 C336 492 318 530 326 572 C332 612 350 640 376 636 Z")}${P("skin o", mirror("M368 510 C336 492 318 530 326 572 C332 612 350 640 376 636 Z"))}
  ${both("skinS sh", "M360 528 C346 540 342 566 350 596 C356 612 364 618 370 616 Z")}</g>
 <g class="part">${P("skin o", "M540 360 C640 360 712 400 716 480 C722 560 714 640 690 700 C660 770 610 822 540 828 C470 822 420 770 390 700 C366 640 358 560 364 480 C368 400 440 360 540 360 Z")}
  ${P("skinS sh", "M650 400 C700 420 718 480 716 540 C714 620 700 680 680 720 C650 780 610 818 560 826 C620 790 662 720 676 640 C690 560 684 460 650 400 Z")}
  ${P("skinS sh", "M372 474 C450 466 630 466 708 474 L708 496 C630 482 450 482 372 496 Z")}
  ${P("stub", "M392 640 C400 700 440 790 540 828 C640 790 680 700 688 640 C650 690 606 700 580 692 Q540 680 500 692 C474 700 430 690 392 640 Z")}
  ${P("stub", "M484 714 Q540 690 596 714 Q540 704 484 714 Z")}
  ${[[432, 612], [450, 630], [418, 596], [642, 606], [656, 626], [602, 642]].map(([x, y]) => `<circle class="freckle" cx="${x}" cy="${y}" r="3.2"/>`).join("")}
  ${P("nose", "M524 584 Q516 614 512 640")}${P("nose", "M504 648 Q512 670 540 672 Q568 670 576 648")}
  <ellipse class="nostril" cx="524" cy="662" rx="7" ry="4"/><ellipse class="nostril" cx="556" cy="662" rx="7" ry="4"/><ellipse class="skinL" cx="542" cy="650" rx="10" ry="7"/>
 </g>
 ${eye("eye-l", ALM, LID, 468, 566)}${eye("eye-r", mirror(ALM), mirror(LID), 612, 566)}
 <g id="brow-l" class="part">${P("brow o", "M418 526 Q450 500 512 506 L510 522 Q456 516 420 534 Z")}</g>
 <g id="brow-r" class="part">${P("brow o", mirror("M418 526 Q450 500 512 506 L510 522 Q456 516 420 534 Z"))}</g>
 <g id="mouth">${mouths}</g>
 <g class="part">${curls}</g>
 <g class="part">${P("cap o", "M340 450 C330 310 420 242 540 238 C660 242 750 310 740 450 Z")}
  ${P("capL", "M366 430 C362 330 420 268 500 250 C446 292 412 350 406 430 Z")}
  ${P("capS", "M540 242 L540 420")}
  <circle class="capD o" cx="540" cy="242" r="10"/></g>
 <g class="part">${P("capD o", "M364 452 C420 404 660 404 716 452 C730 468 726 486 710 490 C660 454 420 454 370 490 C354 486 350 468 364 452 Z")}
  ${P("capU", "M368 468 C424 438 656 438 712 468 C722 478 718 488 708 490 C658 456 422 456 372 490 C362 488 358 478 368 468 Z")}</g>
</g></g></g>`;

const torso = `
<g id="torso">
 <g class="part">${P("hood o", "M-40 1940 L-40 1120 C-20 1010 120 960 300 930 C380 916 430 890 470 880 L610 880 C650 890 700 916 780 930 C960 960 1100 1010 1120 1120 L1120 1940 Z")}
  ${P("hoodS sh", "M780 930 C960 960 1100 1010 1120 1120 L1120 1940 L900 1940 C930 1600 900 1250 780 930 Z")}
  ${P("fold", "M230 1210 Q300 1320 276 1470")}${P("fold", "M866 1190 Q824 1310 856 1470")}${P("fold", "M150 1560 Q210 1640 190 1760")}
  <text class="piet" x="784" y="1236">PIET</text></g>
 <g class="part">${P("hoodD o", "M398 904 C418 842 470 820 540 820 C610 820 662 842 682 904 Z")}</g>
 <g class="part">${P("skin o", "M470 760 L470 902 Q540 934 610 902 L610 760 Z")}${P("skinS sh", "M470 786 Q540 868 610 786 L610 846 Q540 884 470 846 Z")}</g>
 <g class="part">${P("tee o", "M462 874 Q540 932 618 874 L628 944 Q540 994 452 944 Z")}</g>
 <g class="part">${P("hoodL o", "M352 962 C356 890 404 852 464 858 C486 900 512 960 540 1012 C470 1032 390 1012 352 962 Z")}${P("hoodL o", mirror("M352 962 C356 890 404 852 464 858 C486 900 512 960 540 1012 C470 1032 390 1012 352 962 Z"))}</g>
 <g class="part">${P("cord", "M505 1000 Q496 1160 494 1330")}${P("cord", "M575 1000 Q584 1160 586 1330")}<rect class="aglet o" x="486" y="1322" width="16" height="34" rx="6"/><rect class="aglet o" x="578" y="1322" width="16" height="34" rx="6"/></g>
</g>`;

// hands (above the ad card)
const finger = (x1, y1, x2, y2, w = 28) => `<path class="fingerO" d="M${x1} ${y1} L${x2} ${y2}" style="stroke-width:${w + 13}px"/><path class="finger" d="M${x1} ${y1} L${x2} ${y2}" style="stroke-width:${w}px"/>`;
const sleeve = (d, w = 118) => `<path class="sleeveO" d="${d}" style="stroke-width:${w + 14}px"/><path class="sleeve" d="${d}" style="stroke-width:${w}px"/>`;
const hands = `
<g id="hold"><g class="part">${P("hood o", "M-90 1980 C20 1866 160 1806 300 1774 L338 1872 C222 1892 122 1932 40 2030 Z")}
 ${P("hoodD o", "M288 1772 L334 1760 L356 1868 L310 1880 Z")}
 ${P("skin o", "M332 1772 C352 1746 432 1744 480 1764 C492 1792 480 1834 448 1846 C406 1858 354 1846 334 1814 Z")}
 ${[[412, 1756, 16], [442, 1754, 15], [468, 1758, 13]].map(([x, y, r]) => `<ellipse class="skin o" cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.72}"/>`).join("")}
 ${P("skin o", "M342 1778 C336 1728 350 1696 372 1688 C390 1684 398 1700 392 1716 C386 1738 380 1762 378 1782 Z")}<ellipse class="skinL" cx="380" cy="1702" rx="7" ry="9"/></g></g>
<g id="fh-point" class="pose"><g class="part">${sleeve("M1170 1990 Q1010 1710 884 1496")}${sleeve("M904 1532 L872 1478", 124).replace(/class="sleeve"/, 'class="sleeve cuff"')}
 ${finger(800, 1440, 716, 1404)}${finger(818, 1420, 778, 1406, 24)}
 <ellipse class="skin o" cx="830" cy="1458" rx="54" ry="44" transform="rotate(-28 830 1458)"/>${P("skinS sh", "M806 1478 Q836 1496 866 1478 Q850 1500 818 1494 Z")}
 ${P("knuck", "M796 1468 Q806 1474 816 1468")}${P("knuck", "M808 1486 Q818 1492 828 1486")}</g></g>
<g id="fh-palm" class="pose"><g class="part">${sleeve("M1170 1990 Q1030 1650 906 1420")}${sleeve("M924 1452 L892 1400", 124).replace(/class="sleeve"/, 'class="sleeve cuff"')}
 ${finger(822, 1322, 772, 1262, 25)}${finger(846, 1312, 814, 1240, 26)}${finger(874, 1310, 862, 1234, 26)}${finger(898, 1320, 906, 1254, 24)}${finger(818, 1374, 760, 1352, 26)}
 <ellipse class="skin o" cx="862" cy="1362" rx="62" ry="52" transform="rotate(-20 862 1362)"/>${P("knuck", "M830 1360 Q860 1380 890 1352")}${P("knuck", "M842 1388 Q866 1396 884 1384")}</g></g>
<g id="fh-eye" class="pose"><g class="part">${sleeve("M1130 1990 Q1010 1250 886 712", 108)}${sleeve("M894 744 L876 682", 116).replace(/class="sleeve"/, 'class="sleeve cuff"')}
 ${finger(806, 606, 734, 580, 24)}${finger(822, 646, 786, 660, 21)}
 <ellipse class="skin o" cx="838" cy="628" rx="48" ry="41" transform="rotate(-60 838 628)"/>${P("knuck", "M820 602 Q828 610 836 606")}${P("knuck", "M828 624 Q836 632 844 628")}</g></g>`;

// ---------- backgrounds and looks ----------
const speed = Array.from({ length: 36 }, (_, i) => {
  const a0 = (i / 36) * Math.PI * 2, a1 = a0 + Math.PI / 72, R = 2400;
  return `<path d="M540 560 L${(540 + Math.cos(a0) * R).toFixed(0)} ${(560 + Math.sin(a0) * R).toFixed(0)} L${(540 + Math.cos(a1) * R).toFixed(0)} ${(560 + Math.sin(a1) * R).toFixed(0)} Z" fill="#fff" opacity=".32"/>`;
}).join("");
const leaves = (cls) => [[930, 760, -30], [980, 820, 20], [900, 860, -60], [1000, 700, 40], [950, 900, 10], [880, 720, -10]]
  .map(([x, y, r]) => `<path class="stem" d="M955 1010 Q${(x + 955) / 2 + 10} ${(y + 1010) / 2 + 30} ${x} ${y}"/><ellipse class="${cls}" cx="${x}" cy="${y}" rx="34" ry="86" transform="rotate(${r} ${x} ${y})"/>`).join("");
const BG = {
  plano: `<rect width="1080" height="1920" fill="url(#wall)"/><rect width="300" height="1400" fill="url(#win)"/><rect x="822" width="258" height="1920" fill="#e4e7eb"/>
<line x1="822" y1="0" x2="822" y2="1920" stroke="#cdd2d8" stroke-width="4"/><g>${leaves("leaf")}</g>`,
  comic: `<rect width="1080" height="1920" fill="url(#pop)"/><g id="speed">${speed}</g><rect width="1080" height="1920" fill="url(#dotsP)" opacity=".55"/>`,
  papel: `<rect width="1080" height="1920" fill="#c49b69"/><rect width="1080" height="1920" filter="url(#grain)" opacity=".5"/>
<g class="part"><path d="M70 130 L1010 110 L1024 1500 L56 1520 Z" fill="#efe4d0"/></g>
<g class="part"><path d="M110 300 L330 292 L336 840 L104 846 Z" fill="#b9d4e3"/><path d="M216 296 L222 842 M108 566 L334 562" stroke="#f7f2e8" stroke-width="16"/></g>
<g class="part">${leaves("leaf")}</g>`,
  lapis: `<rect width="1080" height="1920" fill="#f6f1e6"/><rect width="1080" height="1920" filter="url(#grain)" opacity=".35"/>
<g class="sketch"><path d="M822 0 L826 1920"/><path d="M110 300 L332 296 L336 842 L106 846 Z"/><path d="M220 298 L222 842 M108 568 L334 566"/>${leaves("leafS")}
${Array.from({ length: 14 }, (_, i) => `<path d="M${120 + i * 15} 310 L${110 + i * 15} 830"/>`).join("")}</g>`,
};
const DEFS = `
<linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3f4f6"/><stop offset="1" stop-color="#d6dbe1"/></linearGradient>
<radialGradient id="win" cx=".2" cy=".4" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
<radialGradient id="pop" cx=".5" cy=".3" r=".9"><stop offset="0" stop-color="#ffe45c"/><stop offset=".55" stop-color="#ff9a2e"/><stop offset="1" stop-color="#ff2e7e"/></radialGradient>
<pattern id="dots" width="13" height="13" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><circle cx="6.5" cy="6.5" r="3.4" fill="#15111c" opacity=".5"/></pattern>
<pattern id="dotsS" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><circle cx="4.5" cy="4.5" r="2" fill="#2a1a12" opacity=".55"/></pattern>
<pattern id="dotsP" width="22" height="22" patternUnits="userSpaceOnUse" patternTransform="rotate(20)"><circle cx="11" cy="11" r="4.5" fill="#ff2e7e" opacity=".35"/></pattern>
<pattern id="hatch" width="11" height="11" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="11" stroke="#3a3a42" stroke-width="2.2" opacity=".55"/></pattern>
<pattern id="hatchS" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(-35)"><line x1="0" y1="0" x2="0" y2="8" stroke="#3a3a42" stroke-width="1.6" opacity=".5"/></pattern>
<filter id="soft" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="6"/></filter>
<filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 .2  0 0 0 0 .15  0 0 0 0 .1  0 0 0 .55 0"/></filter>
<filter id="paperF" x="-8%" y="-8%" width="120%" height="120%"><feTurbulence id="pt" type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="1" result="n"/>
 <feDisplacementMap in="SourceGraphic" in2="n" scale="6" xChannelSelector="R" yChannelSelector="G" result="d"/>
 <feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="1" seed="9" result="g"/><feColorMatrix in="g" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.1 .62" result="ga"/>
 <feComposite in="ga" in2="d" operator="in" result="gr"/><feMerge result="m"><feMergeNode in="d"/><feMergeNode in="gr"/></feMerge>
 <feDropShadow in="m" dx="5" dy="8" stdDeviation="5" flood-color="#2b1a08" flood-opacity=".38"/></filter>
<filter id="pencilF" x="-3%" y="-3%" width="106%" height="106%"><feTurbulence id="lt" type="fractalNoise" baseFrequency=".03" numOctaves="2" seed="1" result="n"/>
 <feDisplacementMap in="SourceGraphic" in2="n" scale="7" xChannelSelector="R" yChannelSelector="G"/></filter>`;

const BASE_CSS = `
.skin{fill:#c98b66}.skinS{fill:#a4684a;opacity:.5}.skinL{fill:#e4ad89;opacity:.8}.hair{fill:#1d1511}.hairL{fill:none;stroke:#47342a;stroke-width:4;stroke-linecap:round}
.brow{fill:#1d1410}.cap{fill:#2b3652}.capD{fill:#1f2841}.capU{fill:#141b2c}.capL{fill:#3c4a6c;opacity:.55}.capS{fill:none;stroke:#1a2236;stroke-width:4}
.hood{fill:#36435e}.hoodD{fill:#232d42}.hoodL{fill:#3f4d6b}.hoodS{fill:#232c40;opacity:.45}.fold{fill:none;stroke:#2a3448;stroke-width:6;stroke-linecap:round}
.tee{fill:#f1f0ec}.eyeW{fill:#f7f3ee}.iris{fill:#7a5c33}.pupil{fill:#1a1210}.glint{fill:#fff}.lid{fill:none;stroke:#24160f;stroke-width:6;stroke-linecap:round}
.lip{fill:#a95f52}.lipL{fill:#bd7465}.lipLine{fill:none;stroke:#6e3a31;stroke-width:4;stroke-linecap:round}.mouthIn{fill:#3a1418}.teeth{fill:#f6f2ea}.tongue{fill:#c75b5d}.hi{fill:#fff;opacity:.16}
.nose{fill:none;stroke:#9a6146;stroke-width:5;stroke-linecap:round}.nostril{fill:#7d4a36}.stub{fill:#3b2a20;opacity:.26}.freckle{fill:#8a553c;opacity:.65}
.cord{fill:none;stroke:#c9ccd4;stroke-width:8;stroke-linecap:round}.aglet{fill:#dfe1e6}.piet{fill:#eceae4;font:700 30px "Plus Jakarta Sans";letter-spacing:4px}
.sleeve{fill:none;stroke:#36435e;stroke-linecap:round}.cuff{stroke:#2a3550;stroke-linecap:butt}.finger{fill:none;stroke:#c98b66;stroke-linecap:round}
.sleeveO,.fingerO{display:none;fill:none;stroke-linecap:round}.knuck{fill:none;stroke:#9a6146;stroke-width:3.5;stroke-linecap:round}
.leaf{fill:#5c8a4f}.stem{fill:none;stroke:#3f6a38;stroke-width:8;stroke-linecap:round}.mo{opacity:0}#mo-X{opacity:1}.pose{opacity:0}`;
const LOOK_CSS = {
  plano: `.leaf:nth-child(4n){fill:#467140}.stub{opacity:.2;filter:url(#soft)}#handswrap .skin{stroke:#9c5f42;stroke-width:4}.fingerO{display:inline;stroke:#9c5f42}`,
  comic: `.o{stroke:#15111c;stroke-width:7;stroke-linejoin:round}.sleeveO,.fingerO{display:inline;stroke:#15111c}
.sh{fill:url(#dots)!important;opacity:1!important}.stub{fill:url(#dotsS);opacity:1}.lid{stroke:#15111c;stroke-width:8}.lipLine{stroke:#15111c}
.skin{fill:#dc9563}.finger{stroke:#dc9563}.hood,.sleeve{fill:#2e3f72;stroke:#2e3f72}.hood{stroke:#15111c}.hoodL{fill:#3a4d86}.hoodD,.cuff{fill:#24305a;stroke:#24305a}
.cap{fill:#26346b}.capD{fill:#1c2754}.nose{stroke:#15111c;stroke-width:5}.knuck{stroke:#15111c}.fold{stroke:#15111c;stroke-width:5}`,
  papel: `.part{filter:url(#paperF)}.skin{fill:#d39a74}.finger{stroke:#d39a74}.hood,.sleeve{fill:#3d4b6b;stroke:#3d4b6b}.hoodL{fill:#4a5a7d}.cap{fill:#33415f}
.lid{stroke-width:7}.hi,.glint{opacity:.9}.leaf{fill:#6a9a56}`,
  lapis: `.o{stroke:#2e2e34;stroke-width:4.5;stroke-linejoin:round}.sleeveO,.fingerO{display:inline;stroke:#2e2e34}
.skin{fill:#f4e5d8}.finger{stroke:#f4e5d8}.skinS,.hoodS{fill:url(#hatch);opacity:1}.skinL{fill:#fff6ee}.hair{fill:#56565e}.hairL{stroke:#9a9aa2}.brow{fill:#3a3a40}
.cap{fill:#ffd9c2}.capD{fill:#ffc4a3}.capU{fill:#f0a982}.capL{fill:#fff;opacity:.5}.capS{stroke:#2e2e34;stroke-width:3}
.hood,.sleeve{fill:#ffdbe7;stroke:#ffdbe7}.hood{stroke:#2e2e34}.hoodL{fill:#ffe8f0}.hoodD,.cuff{fill:#ffc2d6;stroke:#ffc2d6}.fold{stroke:#8d8d95;stroke-width:3.5}
.tee{fill:#fffdf9}.iris{fill:#8a7350}.lip{fill:#e3b1a2}.lipL{fill:#ecc3b6}.lipLine{stroke:#2e2e34;stroke-width:3.5}.mouthIn{fill:#4a3a3c}
.nose{stroke:#3e3e44;stroke-width:4}.nostril{fill:#6a5a55}.stub{fill:url(#hatchS);opacity:1}.freckle{fill:#6a5a55}.lid{stroke:#2e2e34}
.cord{stroke:#8d8d95}.aglet{fill:#fff}.piet{fill:#3e3e44}.knuck{stroke:#3e3e44}
.sketch path{fill:none;stroke:#8a8a92;stroke-width:3;stroke-linecap:round}.leafS{fill:none;stroke:#7f9a76;stroke-width:3.5}
#char,#bgS{filter:url(#pencilF)}`,
};

// ---------- timeline ----------
const W = GROUPS.map(([i0, i1]) => WORDS.slice(i0, i1));
const capHtml = GROUPS.map(([i0, i1, a, b], g) =>
  `<div id="cap${g}" class="clip cap" data-start="${(T + a).toFixed(2)}" data-duration="${(b - a).toFixed(2)}" data-track-index="20"><div class="cap-in">${W[g].map((w, j) => `<span id="w${g}_${j}" class="w">${w[0]}</span>`).join(" ")}</div></div>`).join("\n  ");

const jit = []; // stop-motion: the puppet is re-placed a little on every drawing
if (S.fps < 30) for (let t = T - 0.1; t < D; t += 1 / S.fps) jit.push([+t.toFixed(3), +((rnd() - 0.5) * 3).toFixed(2), +((rnd() - 0.5) * 3).toFixed(2), +((rnd() - 0.5) * 0.5).toFixed(2), Math.floor(rnd() * 900) + 1]);

const html = `<!doctype html>
<html lang="pt-PT" data-resolution="portrait">
<head><meta charset="UTF-8" /><meta name="viewport" content="width=1080, height=1920" />
<!-- Stopframe Media · Tomás drawn in code, look «${S.label}». Generated by build.mjs: edit there, not here. -->
<script src="https://cdn.jsdelivr.net/npm/gsap@3.14.2/dist/gsap.min.js"></script>
<style>
  @font-face { font-family: "Plus Jakarta Sans"; src: url("assets/fonts/plus-jakarta-sans.woff2") format("woff2"); font-weight: 200 800; }
  * { margin: 0; padding: 0; box-sizing: border-box; }
  html, body { width: 1080px; height: 1920px; overflow: hidden; background: #000; }
  #root { position: absolute; inset: 0; width: 1080px; height: 1920px; overflow: hidden; font-family: "Plus Jakarta Sans", sans-serif; color: #fff; }
  .layer { position: absolute; left: 0; top: 0; width: 1080px; height: 1920px; }
  #charwrap { z-index: 1; } #handswrap { z-index: 6; }
  #ad { position: absolute; left: 0; top: 0; width: 1080px; height: 1920px; overflow: hidden; z-index: 5; }
  #ad-v { position: absolute; left: 0; top: 0; width: 1080px; height: 1920px; object-fit: cover; }
  #badge { position: absolute; left: 0; width: 1080px; top: 1004px; text-align: center; z-index: 8; }
  #badge-in { display: inline-flex; align-items: center; gap: 12px; padding: 10px 22px; border-radius: 99px; background: rgba(28,21,48,.86); font-size: 32px; font-weight: 800; letter-spacing: .02em; box-shadow: 0 10px 30px rgba(0,0,0,.35); }
  #badge-in i { width: 16px; height: 16px; border-radius: 50%; background: #FF2E7E; box-shadow: 0 0 12px #FF2E7E; }
  .cap { position: absolute; left: 0; width: 1080px; top: 872px; text-align: center; z-index: 10; }
  .cap-in { display: inline-block; max-width: 980px; padding: 4px 26px 12px; border-radius: 30px; background: rgba(28,21,48,.86); font-size: 72px; font-weight: 800; line-height: 1.05; letter-spacing: -.02em; }
  .w { display: inline-block; margin: 0 .08em; color: #fff; background-image: linear-gradient(90deg, #FF2E7E, #FF7A1A); -webkit-background-clip: text; background-clip: text; }
  #tag { position: absolute; left: 40px; top: 70px; z-index: 12; padding: 8px 18px; border-radius: 99px; background: rgba(28,21,48,.7); font-size: 24px; font-weight: 800; letter-spacing: .08em; }
  ${BASE_CSS}
  ${LOOK_CSS[STYLE]}
</style>
</head>
<body>
<div id="root" data-composition-id="main" data-start="0" data-duration="${D}" data-width="1080" data-height="1920">
  <div id="charwrap" class="clip layer" data-start="${T - 0.1}" data-duration="${+(D - T + 0.1).toFixed(2)}" data-track-index="1">
   <svg class="layer" viewBox="0 0 1080 1920" xmlns="http://www.w3.org/2000/svg"><defs>${DEFS}</defs>
    <g id="bgS">${BG[STYLE]}</g>
    <g id="char-all"><g id="char">${torso}${head}</g></g>
   </svg>
  </div>
  <div id="ad"><video id="ad-v" class="clip" data-start="0" data-duration="${D}" data-media-start="0" data-track-index="2" muted playsinline src="assets/penrose.mp4"></video></div>
  <audio id="ad-audio" class="clip" data-start="0" data-duration="4.7" data-volume="0.9" data-track-index="30" src="assets/penrose-audio.wav"></audio>
  <audio id="voz" class="clip" data-start="${T}" data-duration="3.76" data-volume="1" data-track-index="31" src="assets/voz.wav"></audio>
  <div id="handswrap" class="clip layer" data-start="${T - 0.02}" data-duration="${+(D - T + 0.02).toFixed(2)}" data-track-index="3">
   <svg class="layer" viewBox="0 0 1080 1920" xmlns="http://www.w3.org/2000/svg"><defs>${STYLE === "lapis" ? `<filter id="pencilH" x="-3%" y="-3%" width="106%" height="106%"><feTurbulence id="lt2" type="fractalNoise" baseFrequency=".03" numOctaves="2" seed="1" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="7" xChannelSelector="R" yChannelSelector="G"/></filter>` : ""}</defs>
    <g ${STYLE === "lapis" ? 'filter="url(#pencilH)"' : ""}>${hands}</g>
   </svg>
  </div>
  <div id="badge" class="clip" data-start="4.95" data-duration="${+(D - 4.95).toFixed(2)}" data-track-index="8"><span id="badge-in"><i></i>48 DIAS NO AR</span></div>
  ${capHtml}
</div>
<script>
const tl = gsap.timeline({ paused: true });
const T = ${T}, Q = ${S.fps < 30 ? S.fps : 0};
// stop-motion looks: every move is held on drawings (Q per second), keeping its ease
function E(name, d) { const base = gsap.parseEase(name); if (!Q) return base; const n = Math.max(1, Math.round(d * Q)); return (p) => base(Math.floor(p * n) / n); }
const qt = (t) => (Q ? Math.round(t * Q) / Q : t);
function A(target, vars, at) { const d = vars.duration ?? 0.3; vars.ease = E(vars.ease || "sine.inOut", d); return tl.to(target, vars, qt(at)); }
function F(target, from, vars, at) { const d = vars.duration ?? 0.3; vars.ease = E(vars.ease || "sine.inOut", d); return tl.fromTo(target, from, vars, qt(at)); }

// captions: the spoken word lights up in the brand gradient
const W = ${JSON.stringify(W.map((g) => g.map((w) => [w[1], w[2]])))};
const G = ${JSON.stringify(GROUPS.map((g) => [g[2], g[3]]))};
G.forEach(([s, e], i) => {
  tl.fromTo("#cap" + i + " .cap-in", { opacity: 0, y: 16, scale: 0.94 }, { opacity: 1, y: 0, scale: 1, duration: 0.12, ease: "back.out(2)" }, T + s);
  W[i].forEach(([a, b], j) => {
    const w = "#w" + i + "_" + j;
    tl.set(w, { color: "rgba(255,255,255,0)" }, T + a);
    const off = j + 1 < W[i].length ? W[i][j + 1][0] : e;
    tl.set(w, { color: "#fff" }, T + Math.min(off, e - 0.01));
  });
  if (i < G.length - 1) tl.to("#cap" + i + " .cap-in", { opacity: 0, duration: 0.08 }, T + e - 0.08);
});

// the ad: full screen, then it shrinks into the card Tomás holds at chest height
tl.set("#ad", { x: 0, y: 0, scale: 1, borderRadius: 0, boxShadow: "0 0 0 0px #fff, 0 0 0 rgba(0,0,0,0)", transformOrigin: "0% 0%" }, 0);
tl.to("#ad", { x: 346, y: 1068, scale: 0.36, borderRadius: 84, boxShadow: "0 0 0 14px #fff, 0 70px 160px rgba(0,0,0,.5)", duration: 0.5, ease: "power3.inOut" }, T - 0.02);
tl.to("#ad", { rotation: -1.5, y: 1076, duration: 1.6, ease: "sine.inOut", yoyo: true, repeat: 1 }, T + 0.5);
tl.fromTo("#badge-in", { scale: 0.4, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.3, ease: "back.out(2.2)" }, 4.95);
// the hand holding it comes up with the card and sways with it
F("#hold", { y: 560 }, { y: 0, duration: 0.5, ease: "power3.inOut" }, T - 0.02);
A("#hold", { rotation: -1.5, y: 8, svgOrigin: "346 1068", duration: 1.6, yoyo: true, repeat: 1 }, T + 0.5);

// camera / entrance per look
${{
  plano: `F("#char-all", { scale: 1.05 }, { scale: 1, svgOrigin: "540 700", duration: 3.95, ease: "none" }, T - 0.1);`,
  comic: `F("#char-all", { scale: 1.14 }, { scale: 1, svgOrigin: "540 700", duration: 0.32, ease: "back.out(1.7)" }, T + 0.02);
A("#char-all", { scale: 1.06, svgOrigin: "540 600", duration: 0.14, ease: "power3.out" }, T + 3.26);
A("#speed", { rotation: 9, svgOrigin: "540 560", duration: 3.95, ease: "none" }, T - 0.1);`,
  papel: `F("#char-all", { y: 170 }, { y: 0, duration: 0.5, ease: "back.out(1.4)" }, T - 0.02);`,
  lapis: `F("#char-all", { scale: 1.05 }, { scale: 1, svgOrigin: "540 700", duration: 3.95, ease: "none" }, T - 0.1);`,
}[STYLE]}

// alive: breathing and a small head sway under everything
A("#torso", { scaleY: 1.008, svgOrigin: "540 1920", duration: 1.3, yoyo: true, repeat: 2 }, T - 0.1);
A("#head-idle", { rotation: 0.9, svgOrigin: "540 840", duration: 0.9, yoyo: true, repeat: 4 }, T - 0.1);

// acting, anchored to the words
// «Esta marca»: glances down at the ad he is pointing at, then back to camera
A(".irisg", { x: -3, y: 10, duration: 0.12 }, T + 0.0);
A("#head-act", { rotation: -3, y: 6, svgOrigin: "540 840", duration: 0.3 }, T + 0.0);
A(".irisg", { x: 0, y: 0, duration: 0.14 }, T + 0.42);
A("#head-act", { rotation: 0, y: 0, svgOrigin: "540 840", duration: 0.35 }, T + 0.45);
A("#head-bob", { y: 4, duration: 0.1, ease: "power2.out" }, T + 0.45); A("#head-bob", { y: 0, duration: 0.14 }, T + 0.56);
// «pegou»: nod; the pointing finger taps the card
A("#head-bob", { y: 11, duration: 0.12, ease: "power2.out" }, T + 0.84); A("#head-bob", { y: 0, duration: 0.2 }, T + 0.98);
// «formato»: brows up, head tilts
A("#brow-l, #brow-r", { y: -13, duration: 0.12, ease: "power2.out" }, T + 1.42);
A("#head-act", { rotation: 2.5, svgOrigin: "540 840", duration: 0.35 }, T + 1.42);
A("#head-bob", { y: 4, duration: 0.1, ease: "power2.out" }, T + 1.56); A("#head-bob", { y: 0, duration: 0.14 }, T + 1.67);
A("#brow-l, #brow-r", { y: 0, duration: 0.2 }, T + 1.88);
// «toda a gente»: leans to the other side, brows half up, open palm
A("#head-act", { rotation: -3.5, x: -6, svgOrigin: "540 840", duration: 0.35 }, T + 2.06);
A("#brow-l, #brow-r", { y: -7, duration: 0.15 }, T + 2.14);
A("#head-bob", { y: 4, duration: 0.1, ease: "power2.out" }, T + 2.56); A("#head-bob", { y: 0, duration: 0.14 }, T + 2.67);
// «já tinha visto»: the knowing look — one brow up, the other down, chin a bit down, then a smirk
A("#head-act", { rotation: 1.5, x: 0, y: 5, svgOrigin: "540 840", duration: 0.3 }, T + 2.8);
A("#brow-r", { y: -28, rotation: -8, svgOrigin: "615 515", duration: 0.16, ease: "power2.out" }, T + 2.84);
A("#brow-l", { y: 4, rotation: 3, svgOrigin: "465 515", duration: 0.16, ease: "power2.out" }, T + 2.84);
A("#head-bob", { y: 5, duration: 0.1, ease: "power2.out" }, T + 3.3); A("#head-bob", { y: 0, duration: 0.16 }, T + 3.42);
A("#head-act", { rotation: 3.5, y: 2, svgOrigin: "540 840", duration: 0.4 }, T + 3.68);
// blinks
[0.5, 1.98, 3.82].forEach((b) => {
  A("#eye-l", { scaleY: 0.08, svgOrigin: "468 566", duration: 0.05 }, T + b); A("#eye-l", { scaleY: 1, svgOrigin: "468 566", duration: 0.07 }, T + b + 0.08);
  A("#eye-r", { scaleY: 0.08, svgOrigin: "612 566", duration: 0.05 }, T + b); A("#eye-r", { scaleY: 1, svgOrigin: "612 566", duration: 0.07 }, T + b + 0.08);
});

// free hand: point at the ad → open palm → finger to the eye
F("#fh-point", { opacity: 0, x: 120, y: 260, rotation: 14, svgOrigin: "1080 1920" }, { opacity: 1, x: 0, y: 0, rotation: 0, svgOrigin: "1080 1920", duration: 0.28, ease: "back.out(1.5)" }, T + 0.28);
A("#fh-point", { x: -12, y: -6, duration: 0.08, ease: "power2.out" }, T + 0.84); A("#fh-point", { x: 0, y: 0, duration: 0.14 }, T + 0.93);
A("#fh-point", { opacity: 0, y: 90, duration: 0.12 }, T + 1.8);
F("#fh-palm", { opacity: 0, x: 60, y: 200, rotation: 10, svgOrigin: "1080 1920" }, { opacity: 1, x: 0, y: 0, rotation: 0, svgOrigin: "1080 1920", duration: 0.24, ease: "back.out(1.6)" }, T + 1.84);
A("#fh-palm", { y: -16, duration: 0.12, ease: "power2.out" }, T + 2.52); A("#fh-palm", { y: 0, duration: 0.18 }, T + 2.64);
A("#fh-palm", { opacity: 0, y: 120, duration: 0.12 }, T + 2.78);
F("#fh-eye", { opacity: 0, x: 120, y: 420, rotation: -8, svgOrigin: "1080 1920" }, { opacity: 1, x: 0, y: 0, rotation: 0, svgOrigin: "1080 1920", duration: 0.26, ease: "back.out(1.3)" }, T + 2.8);
A("#fh-eye", { x: -7, y: -7, duration: 0.08, ease: "power2.out" }, T + 3.28); A("#fh-eye", { x: 0, y: 0, duration: 0.14 }, T + 3.37);

// lip sync
(() => { const K = ${JSON.stringify(MOUTH_KEYS)}; let cur = "X";
  for (const [t, s] of K) { if (s === cur) continue; tl.set("#mo-" + cur, { opacity: 0 }, t); tl.set("#mo-" + s, { opacity: 1 }, t); cur = s; } })();

// stop-motion: re-place the puppet and re-cut the paper edges on every drawing
${jit.length ? `(() => { const J = ${JSON.stringify(jit)};
  for (const [t, x, y, r, sd] of J) {
    tl.set("#char", { x, y, rotation: r, svgOrigin: "540 1200" }, t);
    ${STYLE === "papel" ? `tl.set("#pt", { attr: { seed: sd } }, t);` : `tl.set("#lt", { attr: { seed: sd } }, t); tl.set("#lt2", { attr: { seed: sd } }, t);`}
  } })();` : ""}
tl.set({}, {}, ${D});
window.__timelines = window.__timelines || {};
window.__timelines["main"] = tl;
</script>
</body></html>
`;
fs.writeFileSync(new URL("./index.html", import.meta.url), html);
console.log(STYLE, "ok · mouth keys", MOUTH_KEYS.length, "· D", D);
