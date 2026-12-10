// Tomás, the Stopframe Media presenter, as a live SVG for the website: the same rig and «luz» look as the reels
// (reels/lib/tomas-rig.mjs), drawn at build time. Every id is prefixed with `uid` and every style rule is scoped to
// the instance, so two Tomáses can share a page and the rig's short class names (.mo, .pose, .hi…) never touch the site.
// The page animates: #<uid>-head-idle (sway), #<uid>-head-bob (nods), #<uid>-eye-l/-r (blink), .irisg (looks),
// #<uid>-mo-<X A B C D E F G H S> (mouth: show one at a time).
// @ts-ignore untyped .mjs shared with the reels
import { tomasRig } from '../../reels/lib/tomas-rig.mjs';

const R = tomasRig() as { head: string; torso: string; BG: Record<string, string>; DEFS: string; BASE_CSS: string; LOOK_CSS: Record<string, string> };
const BODY = `<defs>${R.DEFS}</defs><g id="bgS">${R.BG.luz}</g><g id="char-all"><g id="char">${R.torso}${R.head}</g></g>`;
const CSS = R.BASE_CSS + R.LOOK_CSS.plano + R.LOOK_CSS.luz;
const IDS = new Set([...BODY.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]));

export const MOUTHS = ['X', 'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'S'] as const;

/** viewBox in the rig's 1080×1920 space, e.g. '190 170 700 900' (half body) or '300 210 480 560' (head). */
export function tomasSvg(uid: string, viewBox: string): string {
  const ns = (id: string) => (IDS.has(id) ? `${uid}-${id}` : id);
  const body = BODY.replace(/\bid="([^"]+)"/g, (_, id) => `id="${ns(id)}"`).replace(/url\(#([^)]+)\)/g, (_, id) => `url(#${ns(id)})`);
  const css = CSS.replace(/([^{}]+)\{([^{}]*)\}/g, (_, sel: string, decl: string) => {
    const scoped = sel
      .split(',')
      .map((s) => `.tomas-${uid} ${s.trim().replace(/#([\w-]+)/g, (m, id) => (IDS.has(id) ? `#${uid}-${id}` : m))}`)
      .join(',');
    return `${scoped}{${decl.replace(/url\(#([^)]+)\)/g, (_m, id) => `url(#${ns(id)})`)}}`;
  });
  return `<svg class="tomas tomas-${uid}" viewBox="${viewBox}" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false"><style>${css}</style>${body}</svg>`;
}
