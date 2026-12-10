// Browser helpers to make a live Tomás (src/components/Tomas.astro) talk and nod.
const MOUTHS = ['X', 'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'S'];

/** Returns set(shape): shows that mouth and hides the others. */
export function mouthSetter(root: ParentNode, uid: string) {
  const els = MOUTHS.map((k) => [k, root.querySelector<SVGGElement>(`#${uid}-mo-${k}`)] as const);
  return (shape: string) => {
    for (const [k, el] of els) if (el) el.style.opacity = k === shape ? '1' : '0';
  };
}

/** A small nod (the head dips and comes back). */
export function nod(root: ParentNode, uid: string, depth = 5) {
  root.querySelector(`#${uid}-head-bob`)?.animate([{ transform: 'translateY(0)' }, { transform: `translateY(${depth}px)` }, { transform: 'translateY(0)' }], { duration: 260, easing: 'ease-out' });
}

/** Mouth flaps for `ms` without sound (the dock says hello). */
export function chatter(set: (s: string) => void, ms = 1300) {
  const seq = ['B', 'C', 'A', 'E', 'B', 'D', 'X', 'C', 'F', 'B', 'A', 'C', 'X'];
  let i = 0;
  const id = setInterval(() => set(seq[i++ % seq.length]), 95);
  setTimeout(() => {
    clearInterval(id);
    set('X');
  }, ms);
}
