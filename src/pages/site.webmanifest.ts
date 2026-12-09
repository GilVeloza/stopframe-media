import type { APIRoute } from 'astro';
import { BRAND } from '../brand.mjs';

export const GET: APIRoute = () =>
  new Response(
    JSON.stringify({
      name: BRAND.name,
      short_name: BRAND.name,
      icons: [
        { src: '/favicon.svg', type: 'image/svg+xml', sizes: 'any' },
        { src: '/apple-touch-icon.png', type: 'image/png', sizes: '180x180' },
      ],
      theme_color: '#0a0a0c',
      background_color: '#0a0a0c',
      display: 'standalone',
    }),
    { headers: { 'Content-Type': 'application/manifest+json' } }
  );
