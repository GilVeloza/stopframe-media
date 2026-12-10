// The «book a free call» form (Gil, 10/12/2026). POST /api/call:
// 1. emails the details to info@stopframe.media, with «reply» going straight to the client;
// 2. emails the client a short confirmation in their language (pt or en);
// 3. saves the client's email in the Resend segment «Clientes (formulário do site)» (env.RESEND_SEGMENT).
//    Only clients who tick the «news» box are subscribed to broadcasts; everyone else is saved as unsubscribed.
// The Resend key is the Worker secret RESEND_API_KEY (also in the Mac Keychain as resend_api_key_stopframe).
//
// Abuse guards (security review, 10/12/2026):
// - same-origin POSTs only, JSON body up to 10 KB;
// - every field has a maximum length, and the selects accept only their own options;
// - a hidden «company» field that people never see: if a bot fills it in, we answer OK and send nothing;
// - at most 3 sends a minute per IP (rate limiting binding FORM_LIMIT in wrangler.jsonc);
// - the client's confirmation never repeats what they typed, except a first name made only of letters,
//   so the form cannot be used to send someone else a message of the sender's choosing.

const TO = 'info@stopframe.media';
const NOTIFY_FROM = 'Site Stopframe <site@stopframe.media>';
const CLIENT_FROM = 'Stopframe Media <info@stopframe.media>';
const MAX_BODY = 10_000;

const SPEND = { none: 'Ainda não anuncia', '<1k': '< US$ 1.000', '1k-5k': 'US$ 1.000 – 5.000', '5k-20k': 'US$ 5.000 – 20.000', '20k+': '> US$ 20.000' };
const TIME = { morning: 'Manhã', afternoon: 'Tarde', evening: 'Noite' };
const PLAN = { 'not-sure': 'Ainda não sabe', 'launch-pack': 'Launch Pack', starter: 'Starter', growth: 'Growth', scale: 'Scale' };
const EMAIL = /^[^\s@<>()[\]",;:\\]{1,64}@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/i;
const CONTROL = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

const json = (status, body) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

class Invalid extends Error {}

/** Checks every field. Throws Invalid with the field name when one is missing, too long or not an allowed option. */
export function readForm(d) {
  const text = (key, max, required, multiline = false) => {
    let v = typeof d[key] === 'string' ? d[key].replace(CONTROL, '') : '';
    v = multiline ? v.trim() : v.replace(/\s+/g, ' ').trim();
    if ((required && !v) || v.length > max) throw new Invalid(key);
    return v;
  };
  const pick = (key, options, fallback) => {
    const v = typeof d[key] === 'string' && d[key] ? d[key] : fallback;
    if (!Object.hasOwn(options, v)) throw new Invalid(key);
    return v;
  };
  const f = {
    name: text('name', 80, true),
    email: text('email', 254, true),
    website: text('website', 200, true),
    phone: text('phone', 40, false),
    spend: pick('spend', SPEND),
    time: pick('time', TIME),
    plan: pick('plan', PLAN, 'not-sure'),
    message: text('message', 3000, false, true),
    timezone: text('timezone', 60, false),
    language: d.language === 'pt' ? 'pt' : 'en',
    news: d.news === 'on' || d.news === true,
  };
  if (!EMAIL.test(f.email)) throw new Invalid('email');
  if (f.phone && !/^[0-9+()./\s-]+$/.test(f.phone)) throw new Invalid('phone');
  if (!/^[A-Za-z0-9_/+-]*$/.test(f.timezone)) f.timezone = '';
  return f;
}

/** First name for the greeting, only if it is made of letters (else no name at all). */
export function firstName(name) {
  const first = name.split(' ')[0];
  return /^[\p{L}\p{M}'’-]{1,30}$/u.test(first) ? first : '';
}

async function resend(env, method, path, body) {
  let res;
  for (let i = 0; i < 3; i++) {
    res = await fetch(`https://api.resend.com${path}`, {
      method,
      headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: body ? JSON.stringify(body) : undefined,
    });
    if (res.status !== 429) break;
    await new Promise((r) => setTimeout(r, 700 * (i + 1)));
  }
  return res;
}

function notifyEmail(f) {
  const rows = [
    ['Nome', f.name],
    ['E-mail', f.email],
    ['Site / loja / Instagram', f.website],
    ['Telefone', f.phone || '-'],
    ['Investimento mensal', SPEND[f.spend]],
    ['Melhor horário', `${TIME[f.time]}${f.timezone ? ` (${f.timezone})` : ''}`],
    ['Interesse', PLAN[f.plan]],
    ['Idioma', f.language === 'pt' ? 'Português' : 'Inglês'],
    ['Quer novidades por e-mail', f.news ? 'Sim' : 'Não'],
  ];
  const text = [...rows.map(([k, v]) => `${k}: ${v}`), '', 'Mensagem:', f.message || '-'].join('\n');
  const html =
    `<table cellpadding="6" style="border-collapse:collapse;font:15px/1.5 -apple-system,Segoe UI,Roboto,Arial,sans-serif">` +
    rows.map(([k, v]) => `<tr><td style="vertical-align:top"><b>${esc(k)}</b></td><td>${esc(v)}</td></tr>`).join('') +
    `</table><p style="font:15px/1.5 -apple-system,Segoe UI,Roboto,Arial,sans-serif"><b>Mensagem</b><br>${esc(f.message || '-').replace(/\n/g, '<br>')}</p>`;
  return {
    from: NOTIFY_FROM,
    to: [TO],
    reply_to: f.email,
    subject: `Novo pedido de call: ${f.name}`,
    text,
    html,
  };
}

function clientEmail(f) {
  const n = firstName(f.name);
  const pt = f.language === 'pt';
  const lines = pt
    ? [
        n ? `Olá, ${n}!` : 'Olá!',
        'Recebemos o seu pedido de call grátis com a Stopframe Media. Respondemos por e-mail em até 48 horas para confirmar o horário.',
        'Se quiser acrescentar alguma coisa, é só responder a este e-mail.',
        'Equipe Stopframe Media',
      ]
    : [
        n ? `Hi ${n},` : 'Hi there,',
        'Thanks for requesting a free call with Stopframe Media. We’ll email you within 48 hours to confirm a time.',
        'If you’d like to add anything, just reply to this email.',
        'The Stopframe Media team',
      ];
  const site = pt ? 'https://stopframe.media/pt/' : 'https://stopframe.media/';
  // No colours set anywhere: the email client's own light or dark theme decides, so it reads in both.
  const html =
    lines.map((l) => `<p style="font:16px/1.55 -apple-system,Segoe UI,Roboto,Arial,sans-serif;margin:0 0 14px">${esc(l)}</p>`).join('') +
    `<p style="font:16px/1.55 -apple-system,Segoe UI,Roboto,Arial,sans-serif;margin:0"><a href="${site}">stopframe.media</a></p>`;
  return {
    from: CLIENT_FROM,
    to: [f.email],
    reply_to: TO,
    subject: pt ? 'Recebemos o seu pedido de call grátis' : 'We got your free call request',
    text: [...lines, site].join('\n\n'),
    html,
  };
}

/** Saves the email in the segment. An existing contact is added to the segment and only ever upgraded to subscribed. */
async function saveContact(env, f) {
  const res = await resend(env, 'POST', '/contacts', {
    email: f.email,
    first_name: firstName(f.name) || undefined,
    unsubscribed: !f.news,
    segments: [{ id: env.RESEND_SEGMENT }],
  });
  if (res.ok) return;
  const key = encodeURIComponent(f.email);
  const add = await resend(env, 'POST', `/contacts/${key}/segments/${env.RESEND_SEGMENT}`);
  if (!add.ok) console.log('call-form: contact not saved', res.status, add.status);
  if (f.news) await resend(env, 'PATCH', `/contacts/${key}`, { unsubscribed: false });
}

export async function handleCallForm(request, env, ctx) {
  const url = new URL(request.url);
  if (request.method !== 'POST') return json(405, { ok: false });
  if (request.headers.get('Origin') !== url.origin) return json(403, { ok: false });
  if (!(request.headers.get('Content-Type') || '').includes('application/json')) return json(415, { ok: false });
  if (Number(request.headers.get('Content-Length') || 0) > MAX_BODY) return json(413, { ok: false });

  const ip = request.headers.get('CF-Connecting-IP') || 'local';
  if (env.FORM_LIMIT) {
    const { success } = await env.FORM_LIMIT.limit({ key: ip });
    if (!success) return json(429, { ok: false, error: 'rate' });
  }

  const raw = await request.text();
  if (raw.length > MAX_BODY) return json(413, { ok: false });
  let data;
  try {
    data = JSON.parse(raw);
  } catch {
    return json(400, { ok: false });
  }
  if (!data || typeof data !== 'object' || Array.isArray(data)) return json(400, { ok: false });
  if (typeof data.company === 'string' && data.company.trim()) return json(200, { ok: true }); // honeypot

  let f;
  try {
    f = readForm(data);
  } catch (e) {
    if (e instanceof Invalid) return json(400, { ok: false, field: e.message });
    throw e;
  }
  if (!env.RESEND_API_KEY) return json(503, { ok: false });

  const sent = await resend(env, 'POST', '/emails', notifyEmail(f));
  if (!sent.ok) {
    console.log('call-form: notification failed', sent.status);
    return json(502, { ok: false });
  }
  ctx.waitUntil(
    (async () => {
      const confirm = await resend(env, 'POST', '/emails', clientEmail(f));
      if (!confirm.ok) console.log('call-form: confirmation failed', confirm.status);
      if (env.RESEND_SEGMENT) await saveContact(env, f);
    })().catch((e) => console.log('call-form: after-send error', String(e))),
  );
  return json(200, { ok: true });
}
