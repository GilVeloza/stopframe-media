import type { APIRoute } from 'astro';
import { BRAND } from '../brand.mjs';

export const GET: APIRoute = () =>
  new Response(BRAND.mark({ ink: '#f4f3ee', accent: BRAND.accent, id: 'fav' }).trim(), {
    headers: { 'Content-Type': 'image/svg+xml' },
  });
