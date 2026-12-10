// Stopframe Media site on Cloudflare Workers (static assets in ./dist).
// - www.stopframe.media redirects to stopframe.media.
// - Videos answer byte-range requests (206). Safari and the Instagram in-app browser on iPhone (WebKit) need them to
//   play an <video>; without them the hero carousel loaded slowly or showed empty phones (Gil, 10/12/2026).
// - Cache headers: hashed build files (/_astro/) are kept for a year; media for a day, then refreshed in the background.
// - Security headers on every answer (security review, Gil 10/12/2026): no MIME sniffing, no framing by other sites,
//   a short referrer, no camera/microphone/location, and HTTPS only (HSTS, this domain only).
// - POST /api/call: the «book a free call» form (worker/call-form.js), sent with Resend.

import { handleCallForm } from './call-form.js';

const MEDIA = /\.(mp4|webm|mov|m4v|mp3|m4a)$/i;
const LONG = 'public, max-age=31536000, immutable';
const MEDIA_CACHE = 'public, max-age=86400, stale-while-revalidate=604800';
const SECURITY = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Content-Security-Policy': "frame-ancestors 'self'",
  'X-Frame-Options': 'SAMEORIGIN',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  'Strict-Transport-Security': 'max-age=15552000',
};

function withHeaders(res, extra) {
  const h = new Headers(res.headers);
  for (const [k, v] of Object.entries(extra)) h.set(k, v);
  return new Response(res.body, { status: res.status, statusText: res.statusText, headers: h });
}

/** Parses «bytes=a-b», «bytes=a-» and «bytes=-n» for a file of `size` bytes. Null if the range cannot be served. */
function parseRange(header, size) {
  const m = /^bytes=(\d*)-(\d*)$/.exec(header.trim());
  if (!m || (m[1] === '' && m[2] === '')) return null;
  let start;
  let end;
  if (m[1] === '') {
    const n = Number(m[2]);
    if (n === 0) return null;
    start = Math.max(size - n, 0);
    end = size - 1;
  } else {
    start = Number(m[1]);
    end = m[2] === '' ? size - 1 : Math.min(Number(m[2]), size - 1);
  }
  if (start > end || start >= size) return null;
  return { start, end };
}

async function serveMedia(request, env, url) {
  const range = request.headers.get('Range');
  // Ask the asset store for the whole file (it does not answer ranges itself), then cut the part asked for.
  const res = await env.ASSETS.fetch(new Request(url.toString(), { method: 'GET', headers: { Accept: request.headers.get('Accept') || '*/*' } }));
  if (res.status !== 200) return res;
  const base = { 'Accept-Ranges': 'bytes', 'Cache-Control': MEDIA_CACHE };
  if (!range) return withHeaders(res, base);

  const buf = await res.arrayBuffer();
  const size = buf.byteLength;
  const r = parseRange(range, size);
  const h = new Headers(res.headers);
  for (const [k, v] of Object.entries(base)) h.set(k, v);
  if (!r) {
    h.set('Content-Range', `bytes */${size}`);
    h.delete('Content-Length');
    return new Response(null, { status: 416, headers: h });
  }
  h.set('Content-Range', `bytes ${r.start}-${r.end}/${size}`);
  h.set('Content-Length', String(r.end - r.start + 1));
  return new Response(request.method === 'HEAD' ? null : buf.slice(r.start, r.end + 1), { status: 206, headers: h });
}

async function handle(request, env, ctx) {
  const url = new URL(request.url);
  if (url.hostname.startsWith('www.')) {
    url.hostname = url.hostname.slice(4);
    return Response.redirect(url.toString(), 301);
  }
  if (url.pathname === '/api/call') return handleCallForm(request, env, ctx);
  if ((request.method === 'GET' || request.method === 'HEAD') && MEDIA.test(url.pathname)) {
    return serveMedia(request, env, url);
  }
  const res = await env.ASSETS.fetch(request);
  if (url.pathname.startsWith('/_astro/') && res.status === 200) return withHeaders(res, { 'Cache-Control': LONG });
  return res;
}

export default {
  async fetch(request, env, ctx) {
    return withHeaders(await handle(request, env, ctx), SECURITY);
  },
};
