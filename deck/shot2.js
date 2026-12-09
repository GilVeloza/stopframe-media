// Element shot of the sample report card.
const puppeteer = require('puppeteer-core');
(async () => {
  const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new' });
  const p = await b.newPage();
  await p.setViewport({ width: 1280, height: 900, deviceScaleFactor: 2 });
  await p.goto('http://localhost:4321/', { waitUntil: 'networkidle0' });
  await p.addStyleTag({ content: 'astro-dev-toolbar,.nav{display:none!important} html{scroll-behavior:auto!important}' });
  await p.evaluate(() => document.fonts.ready);
  const el = await p.$('.reporting .report');
  await el.scrollIntoView();
  await new Promise((r) => setTimeout(r, 800));
  await el.screenshot({ path: 'img/report.png' });
  await b.close();
})();
