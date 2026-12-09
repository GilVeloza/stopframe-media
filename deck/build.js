// Builds the Stopframe Lab concept deck (Apple-style) with pptxgenjs.
const pptxgen = require('pptxgenjs');
const sharp = require('sharp');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const Fi = require('react-icons/fi');
const { applyTheme } = require(process.env.SKILL + '/scripts/apply_theme.js');

const OUT = process.argv[2] || 'Stopframe-Lab-Concept.pptx';
const IMG = __dirname + '/img/';

const THEME = {
  name: 'Stopframe Lab',
  headFontFace: 'Arial',
  bodyFontFace: 'Arial',
  colors: {
    dk1: '000000', lt1: 'FFFFFF', dk2: '1D1D1F', lt2: 'F5F5F7',
    accent1: 'FF2E7E', accent2: '0866FF', accent3: 'A23BFF',
    accent4: '86868B', accent5: '6E6E73', accent6: '30D158',
    hlink: '0866FF', folHlink: 'A23BFF',
  },
};
const HEX = THEME.colors;

const W = 13.333, H = 7.5, M = 0.6, CW = W - 2 * M;

// ---------- assets ----------
async function png(svg, w, h) {
  return 'image/png;base64,' + (await sharp(Buffer.from(svg)).resize(w, h).png().toBuffer()).toString('base64');
}
async function icon(name, color) {
  const svg = renderToStaticMarkup(React.createElement(Fi[name], { size: 256, color: '#' + color, strokeWidth: 2 }));
  return png(svg, 256, 256);
}
const markSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><defs><linearGradient id="g" x1="3" y1="3" x2="29" y2="29" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#FF2E7E"/><stop offset=".55" stop-color="#A23BFF"/><stop offset="1" stop-color="#0866FF"/></linearGradient></defs><rect x="2.5" y="2.5" width="27" height="27" rx="8" fill="url(#g)"/><rect x="10" y="9" width="4.2" height="14" rx="2.1" fill="#fff"/><rect x="17.8" y="9" width="4.2" height="14" rx="2.1" fill="#fff"/></svg>`;
const glowSvg = (blobs) => `<svg xmlns="http://www.w3.org/2000/svg" width="2667" height="1500" viewBox="0 0 2667 1500"><defs>${blobs
  .map((b, i) => `<radialGradient id="r${i}" cx="${b.cx}" cy="${b.cy}" r="${b.r}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${b.c}" stop-opacity="${b.o}"/><stop offset="1" stop-color="${b.c}" stop-opacity="0"/></radialGradient>`)
  .join('')}</defs><rect width="2667" height="1500" fill="#000"/>${blobs.map((b, i) => `<rect width="2667" height="1500" fill="url(#r${i})"/>`).join('')}</svg>`;
const gradBarSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="40"><defs><linearGradient id="g"><stop offset="0" stop-color="#FF2E7E"/><stop offset=".52" stop-color="#A23BFF"/><stop offset="1" stop-color="#0866FF"/></linearGradient></defs><rect width="1200" height="40" rx="20" fill="url(#g)"/></svg>`;

async function img(slide, name, x, y, w, extra = {}) {
  const m = await sharp(IMG + name + '.png').metadata();
  const h = (w * m.height) / m.width;
  slide.addImage({ path: IMG + name + '.png', x, y, w, h, objectName: name, ...extra });
  return h;
}

(async () => {
  const pres = new pptxgen();
  pres.layout = 'LAYOUT_WIDE';
  pres.author = 'Stopframe Lab';
  pres.company = 'Stopframe Lab';
  pres.title = 'Stopframe Lab: concept deck';
  pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
  const C = pres.SchemeColor;

  const MARK = await png(markSvg, 512, 512);
  const GLOW_COVER = await png(glowSvg([
    { cx: 2050, cy: 600, r: 900, c: '#FF2E7E', o: 0.38 },
    { cx: 2500, cy: 1350, r: 900, c: '#0866FF', o: 0.42 },
    { cx: 1500, cy: 1300, r: 700, c: '#A23BFF', o: 0.22 },
  ]), 2667, 1500);
  const GLOW_CENTER = await png(glowSvg([
    { cx: 1100, cy: 820, r: 850, c: '#FF2E7E', o: 0.28 },
    { cx: 1600, cy: 820, r: 850, c: '#0866FF', o: 0.32 },
  ]), 2667, 1500);
  const GRAD_BAR = await png(gradBarSvg, 1200, 40);

  // ---------- layouts ----------
  const footer = (dark) => [
    { text: { text: 'Stopframe Lab', options: { x: M, y: 6.95, w: 4, h: 0.3, margin: 0, fontSize: 10, color: dark ? C.accent4 : C.accent5 } } },
  ];
  const kicker = (dark) => ({
    placeholder: { options: { name: 'kicker', type: 'body', x: M, y: 0.5, w: CW, h: 0.32, margin: 0, fontSize: 13, bold: true, charSpacing: 1.5, color: C.accent1, align: 'left', valign: 'top' }, text: '' },
  });
  const title = (dark) => ({
    placeholder: { options: { name: 'title', type: 'title', x: M, y: 0.82, w: CW, h: 0.85, margin: 0, fontSize: 36, bold: true, color: dark ? C.background1 : C.text2, align: 'left', valign: 'top' }, text: '' },
  });
  const num = (dark) => ({ x: W - M - 0.6, y: 6.95, w: 0.6, h: 0.3, fontSize: 10, color: dark ? '86868B' : '6E6E73', align: 'right' });

  pres.defineSlideMaster({ title: 'DARK_CONTENT', background: { color: C.text1 }, objects: [...footer(true), kicker(true), title(true)], slideNumber: num(true) });
  pres.defineSlideMaster({ title: 'LIGHT_CONTENT', background: { color: C.background1 }, objects: [...footer(false), kicker(false), title(false)], slideNumber: num(false) });
  pres.defineSlideMaster({
    title: 'DARK_STATEMENT',
    background: { color: C.text1 },
    objects: [
      ...footer(true),
      { placeholder: { options: { name: 'title', type: 'title', x: 1.2, y: 1.15, w: W - 2.4, h: 3.2, margin: 0, fontSize: 52, bold: true, color: C.background1, align: 'center', valign: 'middle' }, text: '' } },
      { placeholder: { options: { name: 'body', type: 'body', x: 2.2, y: 4.6, w: W - 4.4, h: 1.3, margin: 0, fontSize: 20, color: C.accent4, align: 'center', valign: 'top' }, text: '' } },
    ],
    slideNumber: num(true),
  });
  pres.defineSlideMaster({ title: 'DARK_BLANK', background: { color: C.text1 }, objects: [] });

  let n = 0;
  const add = (layout, section, kick, ttl) => {
    const s = pres.addSlide({ masterName: layout, sectionTitle: section });
    if (kick) s.addText(kick.toUpperCase(), { placeholder: 'kicker' });
    if (ttl) s.addText(ttl, { placeholder: 'title' });
    n++;
    return s;
  };
  const text = (s, t, o) => s.addText(t, { isTextBox: true, margin: 0, valign: 'top', ...o });
  const card = (s, x, y, w, h, fill, name, extra = {}) =>
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: 0.18, fill: { color: fill }, line: { color: fill, width: 0 }, objectName: name, ...extra });
  const dot = async (s, x, y, d, fill, ico, icoColor, name) => {
    s.addShape(pres.shapes.OVAL, { x, y, w: d, h: d, fill: { color: fill }, line: { color: fill, width: 0 }, objectName: name + ' circle' });
    const p = d * 0.25;
    s.addImage({ data: await icon(ico, icoColor), x: x + p, y: y + p, w: d - 2 * p, h: d - 2 * p, objectName: name + ' icon' });
  };

  // ===== 1. Cover =====
  pres.addSection({ title: 'Opening' });
  {
    const s = add('DARK_BLANK', 'Opening');
    s.background = { data: GLOW_COVER };
    s.addImage({ data: MARK, x: M, y: 0.6, w: 0.46, h: 0.46, objectName: 'logo mark' });
    text(s, 'STOPFRAME LAB', { x: M + 0.62, y: 0.6, w: 4, h: 0.46, fontSize: 16, bold: true, charSpacing: 1, color: C.background1, valign: 'middle' });
    text(s, [
      { text: 'Video that stops', options: { color: C.background1, breakLine: true } },
      { text: 'the scroll.', options: { color: C.background1, breakLine: true } },
      { text: 'And proves it sells.', options: { color: C.accent1 } },
    ], { x: M, y: 1.75, w: 6.3, h: 2.5, fontSize: 48, bold: true, lineSpacingMultiple: 0.95 });
    text(s, 'AI video ads and daily brand content for Meta, Instagram and YouTube.', { x: M, y: 4.55, w: 5.6, h: 0.9, fontSize: 20, color: C.accent4 });
    text(s, 'Concept deck · Prepared for Joana · November 2026', { x: M, y: 6.75, w: 6, h: 0.3, fontSize: 11, color: C.accent4 });
    await img(s, 'c-poll', 10.55, 2.1, 1.95, { rotate: 8 });
    await img(s, 'ad-serum', 7.35, 2.1, 1.95, { rotate: -8 });
    await img(s, 'c-series', 8.85, 1.35, 2.2);
    s.addNotes('Stopframe Lab in one line: video ads that stop the scroll, with weekly proof of what sells, plus optional daily organic content.');
  }

  // ===== 2. Problem =====
  pres.addSection({ title: 'The idea' });
  {
    const s = add('LIGHT_CONTENT', 'The idea', 'The problem', 'Brands need more video than they can make');
    const items = [
      ['FiRepeat', 'Ads wear out fast', 'The same ad shown again and again stops working within weeks. Winners keep testing new creative every month.'],
      ['FiClock', 'Production is slow', 'Shoots, creators and edits take weeks and cost thousands per video, so most brands test far too little.'],
      ['FiHelpCircle', 'Nobody shows what sold', 'Most agencies deliver files, not answers. Owners rarely learn which ad actually paid for itself.'],
      ['FiMoon', 'Feeds go quiet', 'Between campaigns, brand accounts post rarely, so organic reach and trust slowly fade.'],
    ];
    const cw = (CW - 3 * 0.3) / 4;
    for (let i = 0; i < 4; i++) {
      const x = M + i * (cw + 0.3), y = 2.05;
      card(s, x, y, cw, 4.35, C.background2, 'problem card ' + (i + 1));
      await dot(s, x + 0.35, y + 0.4, 0.7, C.text2, items[i][0], 'FFFFFF', 'problem ' + (i + 1));
      text(s, items[i][1], { x: x + 0.35, y: y + 1.4, w: cw - 0.7, h: 0.75, fontSize: 20, bold: true, color: C.text2 });
      text(s, items[i][2], { x: x + 0.35, y: y + 2.2, w: cw - 0.7, h: 1.9, fontSize: 15, color: C.accent5 });
    }
  }

  // ===== 3. Statement =====
  {
    const s = add('DARK_STATEMENT', 'The idea');
    s.background = { data: GLOW_CENTER };
    s.addText([
      { text: 'One studio.', options: { breakLine: true } },
      { text: 'Ads that sell.', options: { breakLine: true } },
      { text: 'Content that stays.', options: { color: C.accent1 } },
    ], { placeholder: 'title' });
    s.addText('Performance video ads for Meta, Instagram and YouTube and, if the brand wants it, a post a day for its own channels. Researched, made with AI, finished by people, measured every week.', { placeholder: 'body' });
  }

  // ===== 4. Two services =====
  {
    const s = add('LIGHT_CONTENT', 'The idea', 'The offer', 'Two services, one creative team');
    const cw = (CW - 0.3) / 2, y = 2.05, h = 4.45;
    const blocks = [
      { fill: C.accent2, ink: C.background1, sub: C.background1, tag: 'PAID', head: 'Video ads\nthat sell', pts: ['New ads every month for Meta, Instagram and YouTube', 'Several hooks per idea, cut for every placement', 'A weekly report on what pays for itself'], im: 'ad-coffee' },
      { fill: C.accent1, ink: C.text2, sub: C.text2, tag: 'ORGANIC · OPTIONAL', head: 'Brand content,\nevery day', pts: ['A post a day for Instagram, Facebook and YouTube Shorts', 'AI UGC, explainers, series, polls and replies', 'A monthly calendar the brand approves first'], im: 'c-series' },
    ];
    for (let i = 0; i < 2; i++) {
      const b = blocks[i], x = M + i * (cw + 0.3);
      card(s, x, y, cw, h, b.fill, 'offer card ' + (i + 1));
      text(s, b.tag, { x: x + 0.4, y: y + 0.4, w: 3.4, h: 0.3, fontSize: 12, bold: true, charSpacing: 1.5, color: b.ink });
      text(s, b.head, { x: x + 0.4, y: y + 0.8, w: 3.4, h: 1.1, fontSize: 28, bold: true, color: b.ink });
      text(s, b.pts.map((p, j) => ({ text: p, options: { bullet: { indent: 16 }, breakLine: j < b.pts.length - 1 } })), { x: x + 0.4, y: y + 2.05, w: 3.35, h: 2.1, fontSize: 15, color: b.sub, paraSpaceAfter: 8 });
      await img(s, b.im, x + cw - 2.05, y + 0.4, 1.7);
    }
  }

  // ===== 5. Paid ads =====
  pres.addSection({ title: 'What we make' });
  {
    const s = add('DARK_CONTENT', 'What we make', 'Paid ads', 'One idea, cut for every placement');
    const stats = [
      ['8–40+', 'new ads a month, depending on the plan'],
      ['4 sizes', '9:16, 4:5, 1:1 and 16:9, captions included'],
      ['5 sec', 'to land the hook and the brand, before YouTube’s skip button'],
    ];
    stats.forEach((st, i) => {
      const y = 2.05 + i * 1.5;
      text(s, st[0], { x: M, y, w: 4.3, h: 0.7, fontSize: 40, bold: true, color: C.accent1 });
      text(s, st[1], { x: M, y: y + 0.72, w: 4.0, h: 0.6, fontSize: 15, color: C.accent4 });
    });
    const ph = await img(s, 'ad-sneaker', 5.3, 1.95, 2.15);
    text(s, 'Reels · Stories · Shorts', { x: 5.3, y: 1.95 + ph + 0.12, w: 2.15, h: 0.3, fontSize: 12, color: C.accent4, align: 'center' });
    const yh = await img(s, 'yt', 7.95, 2.75, 4.78);
    text(s, 'YouTube in-stream, skippable after 5 seconds', { x: 7.95, y: 2.75 + yh + 0.12, w: 4.78, h: 0.3, fontSize: 12, color: C.accent4, align: 'center' });
  }

  // ===== 6. Six formats =====
  {
    const s = add('LIGHT_CONTENT', 'What we make', 'Daily content', 'A post a day, in six formats');
    const f = [
      ['c-avatar', 'AI UGC & avatars', 'A consistent AI host for reviews, routines and how-tos.'],
      ['c-explainer', 'Explainers & tips', 'Useful answers in under 30 seconds.'],
      ['c-series', 'Series & mini-series', 'Recurring shows people come back for.'],
      ['c-poll', 'Interaction', 'Polls, quizzes and video replies to comments.'],
      ['c-story', 'Product stories', 'How it’s made and why it costs what it does.'],
      ['c-trend', 'Trends & moments', 'Seasonal posts and trending formats, fast.'],
    ];
    const cw = (CW - 5 * 0.25) / 6;
    for (let i = 0; i < 6; i++) {
      const x = M + i * (cw + 0.25);
      const h = await img(s, f[i][0], x + 0.12, 1.95, cw - 0.24);
      text(s, f[i][1], { x, y: 1.95 + h + 0.2, w: cw, h: 0.55, fontSize: 15, bold: true, color: C.text2 });
      text(s, f[i][2], { x, y: 1.95 + h + 0.8, w: cw, h: 0.85, fontSize: 12, color: C.accent5 });
    }
  }

  // ===== 7. A week =====
  {
    const s = add('DARK_CONTENT', 'What we make', 'Daily content', 'What a week looks like');
    const days = [
      ['Mon', 'AI UGC', '30-day review'], ['Tue', 'Explainer', 'Serum vs. oil'], ['Wed', 'Series', 'Skin Diary · Ep. 4'],
      ['Thu', 'Poll', 'Morning or night?'], ['Fri', 'Product', 'Why amber glass'], ['Sat', 'Trend', 'Winter skin sounds'], ['Sun', 'Reply', 'Oily skin? Answered'],
    ];
    const cw = (CW - 6 * 0.2) / 7;
    days.forEach((d, i) => {
      const x = M + i * (cw + 0.2), y = 2.1;
      card(s, x, y, cw, 3.0, C.text2, 'day ' + d[0]);
      text(s, d[0], { x: x + 0.22, y: y + 0.3, w: cw - 0.4, h: 0.5, fontSize: 24, bold: true, color: C.accent1 });
      text(s, d[1].toUpperCase(), { x: x + 0.22, y: y + 1.0, w: cw - 0.4, h: 0.3, fontSize: 11, bold: true, charSpacing: 1, color: C.accent4 });
      text(s, d[2], { x: x + 0.22, y: y + 1.4, w: cw - 0.4, h: 1.3, fontSize: 16, bold: true, color: C.background1 });
    });
    s.addImage({ data: GRAD_BAR, x: M, y: 5.45, w: CW, h: 0.06, objectName: 'week gradient line' });
    text(s, 'Sample calendar for a fictional skincare brand. The client approves the month before we produce it. We post for them, or deliver ready to post.', { x: M, y: 5.75, w: 9.5, h: 0.7, fontSize: 15, color: C.accent4 });
  }

  // ===== 8. Process =====
  pres.addSection({ title: 'How we work' });
  {
    const s = add('LIGHT_CONTENT', 'How we work', 'Process', 'From research to report, every month');
    const steps = [
      ['Research', 'Reviews, comments, competitor ads and account history: the words customers already use.'],
      ['Strategy', 'Angles, hooks and scripts. The client approves every concept once, before production.'],
      ['Production', 'AI video, avatars and voice, finished by human editors and cut for every placement.'],
      ['Launch & publish', 'Ads go live in test batches. Organic posts follow the approved calendar.'],
      ['Report & repeat', 'Weekly ad report, monthly content report, then the next batch.'],
    ];
    const cw = (CW - 4 * 0.3) / 5, y = 2.25, d = 0.62;
    s.addShape(pres.shapes.LINE, { x: M + d / 2, y: y + d / 2, w: 4 * (cw + 0.3), h: 0, line: { color: C.accent4, width: 1 }, objectName: 'process line' });
    steps.forEach((st, i) => {
      const x = M + i * (cw + 0.3);
      s.addShape(pres.shapes.OVAL, { x, y, w: d, h: d, fill: { color: C.accent1 }, line: { color: C.background1, width: 3 }, objectName: 'step ' + (i + 1) });
      text(s, String(i + 1), { x, y, w: d, h: d, fontSize: 18, bold: true, color: C.text2, align: 'center', valign: 'middle' });
      text(s, st[0], { x, y: y + 0.95, w: cw, h: 0.4, fontSize: 18, bold: true, color: C.text2 });
      text(s, st[1], { x, y: y + 1.45, w: cw - 0.1, h: 1.8, fontSize: 14, color: C.accent5 });
    });
    card(s, M, 5.55, CW, 0.9, C.background2, 'cycle band');
    text(s, [
      { text: 'One kickoff call. One approval round a month. ', options: { bold: true, color: C.text2 } },
      { text: 'After that, ads, posts and reports arrive on schedule.', options: { color: C.accent5 } },
    ], { x: M + 0.4, y: 5.55, w: CW - 0.8, h: 0.9, fontSize: 16, valign: 'middle' });
  }

  // ===== 9. Stack =====
  {
    const s = add('DARK_CONTENT', 'How we work', 'Production', 'AI-made. Human-approved.');
    text(s, 'The latest models do the heavy lifting. People own the judgment: strategy, edit and brand checks. Nothing ships without a human sign-off.', { x: M, y: 2.05, w: 4.1, h: 1.7, fontSize: 16, color: C.accent4 });
    text(s, '≈ $70–80', { x: M, y: 3.95, w: 4.1, h: 0.75, fontSize: 40, bold: true, color: C.accent1 });
    text(s, 'a month in tools to start', { x: M, y: 4.7, w: 4.1, h: 0.4, fontSize: 16, color: C.background1 });
    text(s, 'Third-party prices, November 2026. Verify before buying.', { x: M, y: 5.25, w: 4.1, h: 0.5, fontSize: 11, color: C.accent4 });
    const rows = [
      ['Stills and storyboards', 'Nano Banana (Google Gemini)'],
      ['Product motion, testing at volume', 'Kling, via Higgsfield'],
      ['Hero product shots', 'Seedance'],
      ['Scenes with dialogue and sound', 'Veo 3.1, via Google Flow'],
      ['AI presenters and UGC', 'HeyGen or Creatify; Arcads at scale'],
      ['Voiceover in any language', 'ElevenLabs'],
      ['Edit, captions, versions', 'Remotion / HyperFrames + human editor'],
    ];
    const hdr = (t) => ({ text: t, options: { bold: true, color: C.accent4, fontSize: 12, fill: { color: C.text1 } } });
    const tbl = [[hdr('STAGE'), hdr('TOOL')], ...rows.map((r) => [
      { text: r[0], options: { color: C.accent4, fontSize: 14 } },
      { text: r[1], options: { color: C.background1, bold: true, fontSize: 14 } },
    ])];
    s.addTable(tbl, {
      x: 5.25, y: 2.0, w: 7.48, colW: [3.3, 4.18], rowH: 0.58,
      fill: { color: C.text1 }, border: { type: 'solid', pt: 0.75, color: '2C2C2E' }, margin: [0, 0.15, 0, 0.15], valign: 'middle', objectName: 'production stack',
    });
  }

  // ===== 10. Reporting =====
  {
    const s = add('LIGHT_CONTENT', 'How we work', 'Reporting', 'We report on money, not views');
    await img(s, 'report', M, 1.95, 6.5);
    const x = 7.55, w = W - M - x;
    text(s, 'EVERY WEEK · ADS', { x, y: 2.0, w, h: 0.3, fontSize: 12, bold: true, charSpacing: 1.5, color: C.accent2 });
    text(s, 'Hook rate, hold rate, click-through, cost per purchase and ROAS, ad by ad. Each ad gets a clear call:', { x, y: 2.35, w, h: 0.95, fontSize: 15, color: C.text2 });
    [['Scale', C.accent6], ['Iterate', 'FFD60A'], ['Pause', C.background2]].forEach((p, i) => {
      s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: x + i * 1.25, y: 3.4, w: 1.1, h: 0.42, rectRadius: 0.21, fill: { color: p[1] }, line: { color: p[1], width: 0 }, objectName: 'call ' + p[0] });
      text(s, p[0], { x: x + i * 1.25, y: 3.4, w: 1.1, h: 0.42, fontSize: 14, bold: true, color: C.text2, align: 'center', valign: 'middle' });
    });
    text(s, 'EVERY MONTH · CONTENT', { x, y: 4.2, w, h: 0.3, fontSize: 12, bold: true, charSpacing: 1.5, color: C.accent1 });
    text(s, 'Reach, watch time, shares, saves and follows, post by post.', { x, y: 4.55, w, h: 0.65, fontSize: 15, color: C.text2 });
    text(s, 'ALWAYS', { x, y: 5.4, w, h: 0.3, fontSize: 12, bold: true, charSpacing: 1.5, color: C.accent3 });
    text(s, 'Platform numbers next to the store’s real sales, so nothing is overstated.', { x, y: 5.75, w, h: 0.65, fontSize: 15, color: C.text2 });
  }

  // ===== 11. Clients =====
  pres.addSection({ title: 'Business' });
  {
    const s = add('DARK_CONTENT', 'Business', 'Clients', 'Any product people can want');
    const items = [
      ['FiShoppingBag', 'Shopify & DTC stores', 'Product demos and UGC-style ads built from best sellers and reviews.'],
      ['FiZap', 'Product launches', 'A full set of launch ads on day one, to learn which message lands.'],
      ['FiMapPin', 'Local & service businesses', 'Clinics, gyms, restaurants and studios: ads that make people book or visit.'],
      ['FiSmartphone', 'Apps & digital products', 'Feature demos and problem-solution ads that drive installs and sign-ups.'],
    ];
    const cw = (CW - 3 * 0.3) / 4, fills = [C.accent1, C.accent2, C.accent3, C.accent1];
    for (let i = 0; i < 4; i++) {
      const x = M + i * (cw + 0.3), y = 2.05;
      card(s, x, y, cw, 4.2, C.text2, 'client card ' + (i + 1));
      await dot(s, x + 0.35, y + 0.4, 0.7, fills[i], items[i][0], 'FFFFFF', 'client ' + (i + 1));
      text(s, items[i][1], { x: x + 0.35, y: y + 1.4, w: cw - 0.7, h: 0.8, fontSize: 20, bold: true, color: C.background1 });
      text(s, items[i][2], { x: x + 0.35, y: y + 2.25, w: cw - 0.7, h: 1.7, fontSize: 15, color: C.accent4 });
    }
  }

  // ===== 12. Pricing =====
  {
    const s = add('LIGHT_CONTENT', 'Business', 'Pricing', 'Simple monthly plans, no lock-in');
    const plans = [
      { name: 'Starter', price: '$1,490', per: 'per month', pts: ['8 video ads', 'Reels, Stories, Feed, Shorts', 'Monthly report'] },
      { name: 'Growth', price: '$2,990', per: 'per month', pts: ['20 ads + 10 statics', 'Customer research', 'Weekly report'], hot: true },
      { name: 'Scale', price: '$5,500+', per: 'per month', pts: ['40+ ads', 'Campaign management', 'Other languages'] },
      { name: 'Daily Content', price: '$1,990', per: 'per month', pts: ['30 posts, one a day', 'Posted for the client', 'Monthly content report'], content: true },
      { name: 'Launch Pack', price: '$790', per: 'one-off', pts: ['6 ads, one product', 'Ready in ~7 days', 'Credited if they stay'], pack: true },
    ];
    const cw = (CW - 4 * 0.25) / 5, y = 2.1, h = 3.95;
    plans.forEach((p, i) => {
      const x = M + i * (cw + 0.25);
      const fill = p.hot ? C.text2 : p.content ? C.accent1 : C.background2;
      const ink = p.hot ? C.background1 : C.text2;
      const sub = p.hot ? C.accent4 : p.content ? C.text2 : C.accent5;
      if (p.pack) s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w: cw, h, rectRadius: 0.18, fill: { color: C.background1 }, line: { color: C.text2, width: 1.25, dashType: 'dash' }, objectName: 'plan ' + p.name });
      else card(s, x, y, cw, h, fill, 'plan ' + p.name);
      const tag = p.hot ? 'MOST POPULAR' : p.content ? 'ADD-ON OR SOLO' : p.pack ? 'TRY US FIRST' : 'ADS';
      text(s, tag, { x: x + 0.3, y: y + 0.3, w: cw - 0.6, h: 0.28, fontSize: 10, bold: true, charSpacing: 1.2, color: p.hot ? C.accent1 : sub });
      text(s, p.name, { x: x + 0.3, y: y + 0.65, w: cw - 0.6, h: 0.4, fontSize: 18, bold: true, color: ink });
      text(s, p.price, { x: x + 0.3, y: y + 1.1, w: cw - 0.5, h: 0.65, fontSize: 32, bold: true, color: ink });
      text(s, p.per, { x: x + 0.3, y: y + 1.75, w: cw - 0.6, h: 0.3, fontSize: 12, color: sub });
      text(s, p.pts.map((t, j) => ({ text: t, options: { breakLine: j < p.pts.length - 1 } })), { x: x + 0.3, y: y + 2.3, w: cw - 0.55, h: 1.5, fontSize: 14, color: ink, paraSpaceAfter: 6 });
    });
    text(s, 'Proposed prices, to be confirmed. Ad spend is paid by the client directly to Meta or Google. Month to month, 30 days’ notice. The client owns every ad.', { x: M, y: 6.3, w: CW, h: 0.4, fontSize: 12, color: C.accent5 });
  }

  // ===== 13. Our line =====
  pres.addSection({ title: 'Our line' });
  {
    const s = add('DARK_CONTENT', 'Our line', 'Trust', 'The lines we don’t cross');
    const items = [
      ['FiTag', 'AI is always labelled', 'AI avatars are never presented as real customers. We use each platform’s AI labels.'],
      ['FiSlash', 'No fake proof', 'No invented reviews, testimonials or results. The US FTC has banned fake reviews since October 2024.'],
      ['FiShield', 'Platform rules first', 'We follow Meta’s and YouTube’s rules on AI content and the EU AI Act’s transparency duties, in force since 2 August 2026.'],
      ['FiKey', 'The client owns the work', 'Every final ad and post belongs to the client, with no extra licence fees.'],
    ];
    const cw = (CW - 0.3) / 2, ch = 2.05;
    for (let i = 0; i < 4; i++) {
      const x = M + (i % 2) * (cw + 0.3), y = 2.05 + Math.floor(i / 2) * (ch + 0.3);
      card(s, x, y, cw, ch, C.text2, 'rule card ' + (i + 1));
      await dot(s, x + 0.4, y + 0.42, 0.7, C.accent1, items[i][0], '000000', 'rule ' + (i + 1));
      text(s, items[i][1], { x: x + 1.35, y: y + 0.4, w: cw - 1.75, h: 0.45, fontSize: 20, bold: true, color: C.background1 });
      text(s, items[i][2], { x: x + 1.35, y: y + 0.92, w: cw - 1.75, h: 1.0, fontSize: 15, color: C.accent4 });
    }
  }

  // ===== 14. Brand =====
  pres.addSection({ title: 'Brand and next steps' });
  {
    const s = add('LIGHT_CONTENT', 'Brand and next steps', 'The brand', 'Name, look and website, ready to go');
    await img(s, 'site-hero', M, 1.95, 6.9, { line: { color: 'D2D2D7', width: 0.75 } });
    const x = 7.95, w = W - M - x;
    const rows = [
      ['NAME', 'Stopframe Lab: the frame that stops the scroll.'],
      ['DOMAIN', 'stopframelab.com, available on 12 Nov 2026.'],
      ['HANDLES', '@stopframelab, free on Instagram, TikTok and YouTube.'],
      ['WEBSITE', 'Built in English: home, work, reporting, pricing, contact. Not live yet.'],
    ];
    rows.forEach((r, i) => {
      const y = 1.95 + i * 1.02;
      text(s, r[0], { x, y, w, h: 0.28, fontSize: 11, bold: true, charSpacing: 1.5, color: C.accent5 });
      text(s, r[1], { x, y: y + 0.3, w, h: 0.6, fontSize: 15, color: C.text2 });
    });
    text(s, 'COLOURS', { x, y: 6.0, w, h: 0.28, fontSize: 11, bold: true, charSpacing: 1.5, color: C.accent5 });
    [[C.accent2, 'Blue'], [C.accent1, 'Pink'], [C.accent3, 'Violet'], [C.text2, 'Ink']].forEach((c, i) => {
      s.addShape(pres.shapes.OVAL, { x: x + i * 1.15, y: 6.33, w: 0.36, h: 0.36, fill: { color: c[0] }, line: { color: c[0], width: 0 }, objectName: 'swatch ' + c[1] });
      text(s, c[1], { x: x + i * 1.15 + 0.44, y: 6.33, w: 0.7, h: 0.36, fontSize: 12, color: C.text2, valign: 'middle' });
    });
  }

  // ===== 15. Next steps =====
  {
    const s = add('DARK_CONTENT', 'Brand and next steps', 'Next steps', 'What happens next');
    const steps = [
      ['Secure the name', 'Buy stopframelab.com and claim @stopframelab on every platform.'],
      ['Confirm the offer', 'Agree on prices, turnaround and who does what.'],
      ['Build real proof', 'Make ads for two or three pilot brands at cost, with permission to show them.'],
      ['Go live', 'Publish the website and start daily content on our own accounts.'],
      ['First clients', 'Reach out to Shopify and local brands with a free ad audit.'],
    ];
    steps.forEach((st, i) => {
      const y = 2.0 + i * 0.9;
      s.addShape(pres.shapes.OVAL, { x: M, y, w: 0.56, h: 0.56, fill: { color: C.text2 }, line: { color: C.accent1, width: 1.5 }, objectName: 'next ' + (i + 1) });
      text(s, String(i + 1), { x: M, y, w: 0.56, h: 0.56, fontSize: 16, bold: true, color: C.accent1, align: 'center', valign: 'middle' });
      text(s, st[0], { x: M + 0.85, y, w: 3.4, h: 0.56, fontSize: 20, bold: true, color: C.background1, valign: 'middle' });
      text(s, st[1], { x: M + 4.3, y, w: CW - 4.3, h: 0.56, fontSize: 16, color: C.accent4, valign: 'middle' });
    });
  }

  // ===== 16. Closing =====
  {
    const s = add('DARK_BLANK', 'Brand and next steps');
    s.background = { data: GLOW_CENTER };
    s.addImage({ data: MARK, x: W / 2 - 0.6, y: 1.7, w: 1.2, h: 1.2, objectName: 'logo mark' });
    text(s, 'Stopframe Lab', { x: 1, y: 3.15, w: W - 2, h: 0.9, fontSize: 48, bold: true, color: C.background1, align: 'center' });
    text(s, 'The frame that stops the scroll.', { x: 1, y: 4.1, w: W - 2, h: 0.55, fontSize: 22, color: C.accent4, align: 'center' });
    text(s, 'stopframelab.com', { x: 1, y: 5.0, w: W - 2, h: 0.4, fontSize: 16, bold: true, color: C.accent1, align: 'center' });
  }

  await pres.writeFile({ fileName: OUT });
  await applyTheme(OUT, THEME);
  console.log('wrote', OUT, n, 'slides');
})();
