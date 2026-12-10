// Tomás standing, full body, for the bottom-left corner of every page. The head is the rig's own markup, unchanged
// (reels/lib/tomas-rig.mjs), so the page's sway, blinks, looks, nods and mouths (Tomas.astro, tomas-talk.ts) keep working;
// the body below it (hoodie with the hood down, arms, jeans, sneakers) is drawn here in the same space (1080 wide,
// head centred on x=540) with the rig's classes and the «luz» look. Transparent: no wall, just a soft shadow on the floor.
// Like src/lib/tomas.ts, every id is prefixed with `uid` and every style rule is scoped to the instance.
// The page can animate: #<uid>-arm-wave (his left arm, on the viewer's right: rotate it around TOMAS_FULL.armPivot,
// negative angles raise it outwards), #<uid>-arm-wave-fore (the forearm inside it, around TOMAS_FULL.forearmPivot),
// plus everything the head already has: #<uid>-head-idle, #<uid>-head-bob, #<uid>-eye-l/-r, .irisg, #<uid>-mo-<X A B C D E F G H S>.
// @ts-ignore untyped .mjs shared with the reels
import { tomasRig } from '../../reels/lib/tomas-rig.mjs';

const R = tomasRig() as { head: string; DEFS: string; BASE_CSS: string; LOOK_CSS: Record<string, string> };

const n = (v: number) => +v.toFixed(1);
const mirror = (d: string) => d.replace(/(-?\d+\.?\d*)[ ,]+(-?\d+\.?\d*)/g, (_m, x, y) => `${n(1080 - +x)} ${y}`);
const P = (cls: string, d: string) => `<path class="${cls}" d="${d}"/>`;
const both = (cls: string, d: string) => P(cls, d) + P(cls, mirror(d));
/** An ellipse as a path, so mirror() can flip it. */
const ell = (cx: number, cy: number, rx: number, ry: number) => {
  const k = 0.5523;
  return `M${n(cx - rx)} ${cy} C${n(cx - rx)} ${n(cy - ry * k)} ${n(cx - rx * k)} ${n(cy - ry)} ${cx} ${n(cy - ry)} C${n(cx + rx * k)} ${n(cy - ry)} ${n(cx + rx)} ${n(cy - ry * k)} ${n(cx + rx)} ${cy} C${n(cx + rx)} ${n(cy + ry * k)} ${n(cx + rx * k)} ${n(cy + ry)} ${cx} ${n(cy + ry)} C${n(cx - rx * k)} ${n(cy + ry)} ${n(cx - rx)} ${n(cy + ry * k)} ${n(cx - rx)} ${cy} Z`;
};

// ---------- joints (his left arm, on the viewer's right; the other arm is its mirror) ----------
const SHOULDER: [number, number] = [714, 1000];
const ELBOW: [number, number] = [738, 1196];

// ---------- an arm hanging relaxed: sleeve, ribbed cuff, hand. `f` flips it for the other side ----------
function arm(f: (d: string) => string, ids?: { arm: string; fore: string }) {
  const p = (cls: string, d: string) => P(cls, f(d));
  const upper = p('hood o', ell(SHOULDER[0], SHOULDER[1], 52, 52)) + p('hood o', 'M662 1006 C660 1070 674 1150 690 1202 L786 1190 C788 1120 778 1050 766 994 Z');
  const fore =
    p('hood o', ell(ELBOW[0], ELBOW[1], 48, 48)) +
    p('hood o', 'M691 1203 C696 1260 712 1320 724 1366 L800 1354 C802 1290 798 1230 785 1189 Z') +
    p('fold', 'M698 1180 Q714 1196 730 1196') +
    p('hoodS sh', 'M770 1214 C786 1260 796 1300 800 1330 L776 1334 C780 1290 780 1250 770 1214 Z') +
    // ribbed cuff
    p('hood o', 'M718 1338 C742 1344 780 1338 802 1324 L800 1370 C778 1382 746 1388 724 1382 Z') +
    p('hoodS sh', 'M718 1338 C742 1344 780 1338 802 1324 L800 1370 C778 1382 746 1388 724 1382 Z') +
    p('fold', 'M719 1340 C742 1346 780 1340 801 1326') +
    // open hand, fingers together: thumb first, so the palm covers its inner end
    p('skin o handO', 'M738 1396 C712 1398 700 1430 706 1456 C712 1476 734 1474 740 1452 Z') +
    p('skin o handO', 'M732 1372 C724 1410 720 1450 726 1482 C730 1506 738 1526 750 1528 C758 1536 770 1536 776 1528 C784 1534 796 1530 800 1520 C810 1514 812 1500 810 1484 C812 1446 806 1404 796 1368 Z') +
    p('skinS sh', 'M794 1396 C806 1430 808 1474 800 1506 C810 1490 812 1450 806 1410 Z') +
    p('skinL', ell(776, 1424, 10, 15)) +
    p('knuck', 'M757 1470 Q755 1500 757 1528') +
    p('knuck', 'M777 1468 Q777 1498 779 1526') +
    p('knuck', 'M795 1468 Q797 1494 798 1516');
  if (!ids) return `<g class="part limb">${upper}${fore}</g>`;
  return `<g id="${ids.arm}"><g class="part limb">${upper}<g id="${ids.fore}">${fore}</g></g></g>`;
}

// ---------- the body ----------
const TORSO =
  'M540 902 C500 902 472 908 450 916 C424 926 394 940 366 946 C336 946 312 970 312 1000 C314 1052 352 1084 368 1140 C378 1210 378 1320 380 1400 L380 1446 ' +
  'C460 1462 620 1462 700 1446 L700 1400 C702 1320 702 1210 712 1140 C728 1084 766 1052 768 1000 C768 970 744 946 714 946 C686 940 656 926 630 916 C608 908 580 902 540 902 Z';
const LEGS =
  'M378 1410 L702 1410 C710 1480 712 1560 708 1640 C704 1800 696 1980 690 2160 L552 2164 C552 1990 550 1780 546 1620 Q540 1598 534 1620 ' +
  'C530 1780 528 1990 528 2164 L390 2160 C384 1980 376 1800 372 1640 C368 1560 370 1480 378 1410 Z';
const NECK = 'M482 760 L482 906 Q540 932 598 906 L598 760 Z';

// one sneaker (his right foot, viewer's left); the other is its mirror
const shoe = (f: (d: string) => string) => {
  const p = (cls: string, d: string) => P(cls, f(d));
  return `<g class="part">${p('shoe o', 'M396 2140 C394 2176 368 2198 346 2222 C330 2244 332 2266 358 2268 L526 2268 C544 2268 548 2250 544 2224 C538 2190 532 2166 532 2140 Z')}
   ${p('shoeD', 'M524 2154 C530 2186 540 2206 544 2228 C548 2250 544 2266 528 2268 L510 2268 C526 2246 530 2196 524 2154 Z')}
   ${p('sole o', 'M382 2246 C384 2218 418 2202 450 2202 C484 2202 512 2218 514 2246 Z')}
   ${p('lace', 'M432 2164 L486 2170')}${p('lace', 'M426 2186 L492 2192')}
   ${p('sole o', 'M322 2260 C322 2250 332 2244 346 2244 L540 2244 C554 2244 560 2250 560 2262 L560 2282 C560 2294 550 2302 536 2302 L346 2302 C332 2302 322 2294 322 2282 Z')}
   ${p('soleL', 'M328 2276 L554 2276')}</g>`;
};

const body = `
  ${shoe((d) => d)}${shoe(mirror)}
  <g class="part">${P('jean o', LEGS)}
   ${both('jeanD sh', 'M528 1660 C526 1840 524 2000 528 2160 L498 2160 C508 2000 516 1840 528 1660 Z')}
   ${both('jeanL', 'M410 1760 C404 1820 404 1880 412 1930 C420 1880 420 1820 410 1760 Z')}
   ${both('stitch', 'M388 1450 C380 1520 382 1580 386 1660 C392 1820 398 1980 402 2118')}
   ${P('stitch', 'M556 1452 L556 1556 Q556 1586 538 1596')}${P('stitch', 'M540 1452 L540 1592')}
   ${both('jeanL o', 'M386 2118 L530 2122 L530 2170 L388 2168 Z')}${both('jeanD', 'M387 2118 L530 2122 L530 2132 L387 2129 Z')}</g>
  <clipPath id="fb-legsC"><path d="${LEGS}"/></clipPath>
  <g class="lux" clip-path="url(#fb-legsC)"><rect x="360" y="1400" width="360" height="780" fill="url(#hoodG)"/><rect x="360" y="1400" width="360" height="780" filter="url(#fabric)" opacity=".22"/>
   <ellipse cx="540" cy="1460" rx="190" ry="30" fill="#070a14" opacity=".45" filter="url(#blur10)"/></g>
  <g class="part">${P('hood o', TORSO)}
   ${P('hoodS sh', 'M700 1014 C722 1080 712 1150 708 1220 C704 1300 700 1380 700 1446 L664 1451 C668 1350 676 1240 688 1160 C694 1110 700 1060 700 1014 Z')}
   ${both('fold', 'M398 1140 Q426 1184 418 1240')}
   ${P('fold', 'M454 1256 L626 1256')}${both('fold', 'M454 1256 C442 1300 422 1360 406 1402')}
   ${P('hoodS sh', 'M380 1404 C460 1420 620 1420 700 1404 L700 1446 C620 1462 460 1462 380 1446 Z')}${P('fold', 'M382 1404 C460 1420 620 1420 698 1404')}</g>
  <clipPath id="fb-torsoC"><path d="${TORSO}"/></clipPath>
  <g class="lux" clip-path="url(#fb-torsoC)"><rect x="300" y="890" width="480" height="580" fill="url(#hoodG)"/><rect x="300" y="890" width="480" height="580" filter="url(#fabric)" opacity=".28"/>
   <ellipse cx="540" cy="930" rx="170" ry="50" fill="#070a14" opacity=".5" filter="url(#blur18)"/></g>
  <g class="part">${P('hoodD o', 'M408 916 C426 852 476 826 540 826 C604 826 654 852 672 916 Z')}</g>
  <g class="part">${P('skin o', NECK)}${P('skinS sh', 'M482 786 Q540 868 598 786 L598 846 Q540 884 482 846 Z')}</g>
  <clipPath id="fb-neckC"><path d="${NECK}"/></clipPath>
  <g class="lux" clip-path="url(#fb-neckC)"><ellipse cx="540" cy="790" rx="100" ry="56" fill="#4a1a0c" opacity=".45" filter="url(#blur10)"/></g>
  <g class="part">${P('tee o', 'M466 876 Q540 930 614 876 L622 946 Q540 992 458 946 Z')}</g>
  <g class="part">${both('hoodL o', 'M390 968 C392 900 432 862 480 866 C500 906 520 960 540 1010 C482 1028 420 1014 390 968 Z')}</g>
  <g class="part">${P('cord', 'M512 1004 Q506 1090 504 1160')}${P('cord', 'M568 1004 Q574 1090 576 1160')}<rect class="aglet o" x="496" y="1154" width="16" height="32" rx="6"/><rect class="aglet o" x="568" y="1154" width="16" height="32" rx="6"/></g>
  ${arm(mirror)}
  ${arm((d) => d, { arm: 'arm-wave', fore: 'arm-wave-fore' })}`;

const FLOOR = `<g id="fb-floor"><ellipse class="ground" cx="540" cy="2296" rx="246" ry="30" filter="url(#blur10)"/>${both('ground', ell(442, 2300, 118, 14))}</g>`;
const MARKUP = `<defs>${R.DEFS}</defs>${FLOOR}<g id="char-all"><g id="char">${body}${R.head}</g></g>`;

const EXTRA_CSS = `
  .jean{fill:#5878a6}.jeanD{fill:#3f5c86;opacity:.7}.jeanL{fill:#7d9bc6;opacity:.3}.jeanL.o{opacity:1}
  .stitch{fill:none;stroke:#e0a35e;stroke-width:3;stroke-dasharray:9 7;stroke-linecap:round;opacity:.6}
  .shoe{fill:#ff7a1a}.shoeD{fill:#c9500b;opacity:.55}.sole{fill:#f4f2ee}.soleL{fill:none;stroke:#c9ccd4;stroke-width:4}.lace{fill:none;stroke:#f4f2ee;stroke-width:7;stroke-linecap:round}
  .handO{stroke:#9c5f42;stroke-width:4;stroke-linejoin:round}.ground{fill:#1c1724;opacity:.32}
  #char .part:has(> .shoe),#char .limb{filter:url(#volS)}#char-all{filter:none}`;
const CSS = R.BASE_CSS + R.LOOK_CSS.plano + R.LOOK_CSS.luz + EXTRA_CSS;
const IDS = new Set([...MARKUP.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]));

/** Viewbox (rig space, tight around him and his shadow) and the pivots of the waving arm, in viewBox units. */
export const TOMAS_FULL = {
  viewBox: '262 226 556 2120',
  armPivot: SHOULDER,
  forearmPivot: ELBOW,
} as const;

/** Full-body standing Tomás as an inline SVG string; `uid` namespaces ids and styles (use a different one per instance). */
export function tomasFullSvg(uid: string): string {
  const ns = (id: string) => (IDS.has(id) ? `${uid}-${id}` : id);
  const markup = MARKUP.replace(/\bid="([^"]+)"/g, (_, id) => `id="${ns(id)}"`).replace(/url\(#([^)]+)\)/g, (_, id) => `url(#${ns(id)})`);
  const css = CSS.replace(/([^{}]+)\{([^{}]*)\}/g, (_, sel: string, decl: string) => {
    const scoped = sel
      .split(',')
      .map((s) => `.tomas-${uid} ${s.trim().replace(/#([\w-]+)/g, (m, id) => (IDS.has(id) ? `#${uid}-${id}` : m))}`)
      .join(',');
    return `${scoped}{${decl.replace(/url\(#([^)]+)\)/g, (_m, id) => `url(#${ns(id)})`)}}`;
  });
  return `<svg class="tomas tomas-${uid}" viewBox="${TOMAS_FULL.viewBox}" preserveAspectRatio="xMidYMax meet" overflow="visible" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false"><style>${css}</style>${markup}</svg>`;
}
