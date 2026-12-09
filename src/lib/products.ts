// Stylised product illustrations for the concept ads (fictional brands).
export type ProductKind = 'serum' | 'sneaker' | 'coffee' | 'candle' | 'headphones' | 'bottle';

export interface ProductColors {
  p1: string; // main product colour
  p2: string; // secondary / detail colour
  label?: string; // label text
  sub?: string; // label sub text
}

export function productSvg(kind: ProductKind, uid: string, c: ProductColors): string {
  const g = `g-${uid}`;
  const label = c.label ?? '';
  const sub = c.sub ?? '';
  const open = `<svg viewBox="0 0 200 240" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">`;
  const close = `</svg>`;

  switch (kind) {
    case 'serum':
      return `${open}
  <defs><linearGradient id="${g}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c.p1}"/><stop offset="1" stop-color="${c.p2}"/></linearGradient></defs>
  <ellipse cx="100" cy="230" rx="56" ry="7" fill="#000" opacity=".22"/>
  <rect x="84" y="10" width="32" height="44" rx="16" fill="#1d1d22"/>
  <rect x="74" y="48" width="52" height="32" rx="7" fill="#2a2a31"/>
  <rect x="74" y="48" width="52" height="7" rx="3.5" fill="#44444f"/>
  <rect x="52" y="76" width="96" height="150" rx="24" fill="url(#${g})"/>
  <rect x="62" y="90" width="10" height="120" rx="5" fill="#fff" opacity=".38"/>
  <rect x="70" y="126" width="60" height="66" rx="6" fill="#fffaf5" opacity=".94"/>
  <text x="100" y="152" text-anchor="middle" font-family="Inter Tight Variable, sans-serif" font-size="12" font-weight="700" letter-spacing="2.4" fill="#1d1d22">${label}</text>
  <text x="100" y="172" text-anchor="middle" font-family="Inter Tight Variable, sans-serif" font-size="8.5" letter-spacing="1.6" fill="#1d1d22" opacity=".6">${sub}</text>
${close}`;

    case 'sneaker':
      return `${open}
  <defs><linearGradient id="${g}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${c.p1}"/><stop offset="1" stop-color="${c.p2}"/></linearGradient></defs>
  <ellipse cx="102" cy="200" rx="92" ry="8" fill="#000" opacity=".25"/>
  <path d="M20 168 C18 140 30 118 58 110 L92 100 C100 98 106 102 110 108 C120 124 138 134 162 140 C182 145 194 154 194 170 L20 170 Z" fill="url(#${g})"/>
  <path d="M20 170 C18 146 22 128 32 118 L42 115 C35 132 34 152 38 170 Z" fill="#000" opacity=".22"/>
  <path d="M150 139 C172 143 192 153 194 170 L152 170 Z" fill="#fff" opacity=".2"/>
  <path d="M46 158 C76 146 108 142 146 150" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".75"/>
  <circle cx="98" cy="112" r="3.2" fill="#fff" opacity=".85"/><circle cx="108" cy="121" r="3.2" fill="#fff" opacity=".85"/><circle cx="118" cy="129" r="3.2" fill="#fff" opacity=".85"/><circle cx="128" cy="135" r="3.2" fill="#fff" opacity=".85"/>
  <rect x="10" y="166" width="188" height="22" rx="11" fill="#f4f3ee"/>
  <rect x="10" y="182" width="188" height="7" rx="3.5" fill="#1d1d22" opacity=".85"/>
  <path d="M40 176 h22 M76 176 h22 M112 176 h22 M148 176 h22" stroke="#1d1d22" stroke-width="2" opacity=".15"/>
${close}`;

    case 'coffee':
      return `${open}
  <defs><linearGradient id="${g}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c.p1}"/><stop offset="1" stop-color="${c.p2}"/></linearGradient></defs>
  <ellipse cx="100" cy="232" rx="58" ry="6" fill="#000" opacity=".25"/>
  <path d="M54 36 h92 l12 186 a8 8 0 0 1 -8 8 H50 a8 8 0 0 1 -8 -8 Z" fill="url(#${g})"/>
  <path d="M54 36 h92 l1 16 H53 Z" fill="#000" opacity=".2"/>
  <path d="M58 44 h84" stroke="#fff" stroke-dasharray="3 4" opacity=".35"/>
  <circle cx="100" cy="76" r="6" fill="#000" opacity=".25"/>
  <path d="M60 64 L56 214" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".14"/>
  <circle cx="100" cy="146" r="38" fill="#f6efe4"/>
  <circle cx="100" cy="146" r="32" fill="none" stroke="#1d1d22" stroke-width="1" opacity=".25"/>
  <text x="100" y="144" text-anchor="middle" font-family="Inter Tight Variable, sans-serif" font-size="11.5" font-weight="700" letter-spacing="2" fill="#1d1d22">${label}</text>
  <text x="100" y="160" text-anchor="middle" font-family="Instrument Serif, serif" font-style="italic" font-size="13" fill="#1d1d22" opacity=".75">${sub}</text>
${close}`;

    case 'candle':
      return `${open}
  <defs><linearGradient id="${g}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c.p1}"/><stop offset="1" stop-color="${c.p2}"/></linearGradient>
  <radialGradient id="${g}-glow"><stop offset="0" stop-color="#ffd27a" stop-opacity=".55"/><stop offset="1" stop-color="#ffd27a" stop-opacity="0"/></radialGradient></defs>
  <circle cx="100" cy="72" r="58" fill="url(#${g}-glow)"/>
  <ellipse cx="100" cy="232" rx="56" ry="6" fill="#000" opacity=".25"/>
  <g class="flame"><path d="M100 40 C114 60 112 80 100 88 C88 80 86 60 100 40 Z" fill="#ffc35a"/><path d="M100 58 C107 70 106 80 100 84 C94 80 93 70 100 58 Z" fill="#fff4d6"/></g>
  <rect x="98.5" y="86" width="3" height="16" rx="1.5" fill="#2a2a31"/>
  <rect x="48" y="96" width="104" height="132" rx="18" fill="url(#${g})"/>
  <ellipse cx="100" cy="103" rx="46" ry="8" fill="#f8efe2"/>
  <rect x="57" y="110" width="8" height="104" rx="4" fill="#fff" opacity=".25"/>
  <rect x="66" y="144" width="68" height="48" rx="4" fill="#f6efe4"/>
  <text x="100" y="166" text-anchor="middle" font-family="Inter Tight Variable, sans-serif" font-size="11" font-weight="700" letter-spacing="2.4" fill="#1d1d22">${label}</text>
  <text x="100" y="181" text-anchor="middle" font-family="Instrument Serif, serif" font-style="italic" font-size="11" fill="#1d1d22" opacity=".7">${sub}</text>
${close}`;

    case 'headphones':
      return `${open}
  <ellipse cx="100" cy="226" rx="70" ry="7" fill="#000" opacity=".25"/>
  <g transform="translate(0 18)">
    <path d="M44 140 V112 C44 68 70 40 100 40 C130 40 156 68 156 112 V140" stroke="${c.p1}" stroke-width="13" fill="none" stroke-linecap="round"/>
    <path d="M70 52 C88 43 112 43 130 52" stroke="${c.p2}" stroke-width="9" stroke-linecap="round" fill="none"/>
    <rect x="26" y="118" width="42" height="76" rx="21" fill="${c.p1}"/>
    <rect x="132" y="118" width="42" height="76" rx="21" fill="${c.p1}"/>
    <rect x="52" y="128" width="16" height="56" rx="8" fill="${c.p2}"/>
    <rect x="132" y="128" width="16" height="56" rx="8" fill="${c.p2}"/>
    <rect x="34" y="130" width="6" height="48" rx="3" fill="#fff" opacity=".3"/>
    <rect x="160" y="130" width="6" height="48" rx="3" fill="#fff" opacity=".18"/>
  </g>
${close}`;

    case 'bottle':
    default:
      return `${open}
  <defs><linearGradient id="${g}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${c.p1}"/><stop offset="1" stop-color="${c.p2}"/></linearGradient></defs>
  <ellipse cx="100" cy="234" rx="52" ry="6" fill="#000" opacity=".25"/>
  <path d="M86 24 C86 6 114 6 114 24" stroke="#1d1d22" stroke-width="7" fill="none"/>
  <rect x="74" y="20" width="52" height="34" rx="11" fill="#1d1d22"/>
  <rect x="80" y="52" width="40" height="12" fill="#3a3a44"/>
  <path d="M80 64 H120 C138 70 148 84 148 100 V214 C148 224 140 230 130 230 H70 C60 230 52 224 52 214 V100 C52 84 62 70 80 64 Z" fill="url(#${g})"/>
  <rect x="62" y="96" width="9" height="120" rx="4.5" fill="#fff" opacity=".32"/>
  <text x="100" y="162" text-anchor="middle" font-family="Inter Tight Variable, sans-serif" font-size="14" font-weight="700" letter-spacing="4" fill="#fff" opacity=".92">${label}</text>
  <text x="100" y="178" text-anchor="middle" font-family="Inter Tight Variable, sans-serif" font-size="8" letter-spacing="1.6" fill="#fff" opacity=".7">${sub}</text>
${close}`;
  }
}
