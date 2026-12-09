// Generates public/og.png (1200×630) and public/apple-touch-icon.png (180×180) for the active brand.
// Run after changing ACTIVE in src/brand.mjs:  npm run og
import sharp from 'sharp';
import { BRAND } from '../src/brand.mjs';

const mark = (size, id) =>
  BRAND.mark({ ink: '#f4f3ee', accent: BRAND.accent, id })
    .replace('<svg ', `<svg width="${size}" height="${size}" `)
    .trim();

const font = "Helvetica Neue, Helvetica, Arial, sans-serif";

const og = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <radialGradient id="glow" cx="0.05" cy="0.0" r="0.9">
      <stop offset="0" stop-color="${BRAND.accent}" stop-opacity=".22"/>
      <stop offset="1" stop-color="${BRAND.accent}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="bar" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ff2e7e"/><stop offset="1" stop-color="#ff7a1a"/></linearGradient>
    <radialGradient id="glow2" cx="1" cy="1" r="0.9"><stop offset="0" stop-color="#ff7a1a" stop-opacity=".24"/><stop offset="1" stop-color="#ff7a1a" stop-opacity="0"/></radialGradient>
  </defs>
  <rect width="1200" height="630" fill="#0e0e10"/>
  <rect width="1200" height="14" fill="url(#bar)"/>
  <rect width="1200" height="630" fill="url(#glow)"/>
  <rect width="1200" height="630" fill="url(#glow2)"/>
  <g transform="translate(80 78)">${mark(56, 'og')}</g>
  <text x="152" y="118" font-family="${font}" font-weight="800" font-size="${BRAND.caps ? 38 : 44}" letter-spacing="${BRAND.caps ? -1 : -2}" fill="#f4f3ee">${BRAND.caps ? BRAND.wordmark.toUpperCase() : BRAND.wordmark}</text>
  <text x="80" y="340" font-family="${font}" font-weight="700" font-size="80" letter-spacing="-3.5" fill="#f4f3ee">Video that <tspan fill="url(#bar)">stops</tspan> the scroll.</text>
  <text x="80" y="430" font-family="${font}" font-size="30" fill="#a6a5ae">AI video ads and daily content for Meta, Instagram &amp; YouTube</text>
  <rect x="80" y="530" width="1040" height="1" fill="#ffffff" fill-opacity=".12"/>
  <text x="80" y="574" font-family="${font}" font-size="24" fill="#6f6e78">${BRAND.domain}</text>
</svg>`;

const icon = `<svg xmlns="http://www.w3.org/2000/svg" width="180" height="180" viewBox="0 0 180 180">
  <rect width="180" height="180" fill="#0a0a0c"/>
  <g transform="translate(34 34)">${mark(112, 'ic')}</g>
</svg>`;

await sharp(Buffer.from(og)).png().toFile(new URL('../public/og.png', import.meta.url).pathname);
await sharp(Buffer.from(icon)).png().toFile(new URL('../public/apple-touch-icon.png', import.meta.url).pathname);
console.log('og.png + apple-touch-icon.png written for', BRAND.name);
