// Captures frozen mock-ups and site screenshots for the deck.
const puppeteer = require('puppeteer-core');
(async () => {
  const browser = await puppeteer.launch({
    executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    headless: 'new',
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1600, height: 1000, deviceScaleFactor: 2 });
  await page.goto('http://localhost:4321/deck-shots/', { waitUntil: 'networkidle0' });
  await page.evaluate(() => document.fonts.ready);
  await new Promise((r) => setTimeout(r, 800));
  const ids = ['ad-serum','ad-coffee','ad-sneaker','ad-candle','c-avatar','c-explainer','c-series','c-poll','c-story','c-trend','yt'];
  for (const id of ids) {
    const el = await page.$('#' + id);
    await el.screenshot({ path: `img/${id}.png`, omitBackground: true });
  }
  // Website shots
  const site = await browser.newPage();
  await site.setViewport({ width: 1440, height: 900, deviceScaleFactor: 2 });
  await site.goto('http://localhost:4321/', { waitUntil: 'networkidle0' });
  await site.evaluate(() => document.fonts.ready); await site.addStyleTag({ content: 'astro-dev-toolbar{display:none!important}' });
  await new Promise((r) => setTimeout(r, 2500));
  await site.screenshot({ path: 'img/site-hero.png' });
  await site.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; const e = document.querySelector('#content'); window.scrollTo(0, e.getBoundingClientRect().top + window.scrollY - 68); });
  await new Promise((r) => setTimeout(r, 2500));
  await site.screenshot({ path: 'img/site-content.png' });
  await site.evaluate(() => { const e = document.querySelector('.reporting'); window.scrollTo(0, e.getBoundingClientRect().top + window.scrollY - 68 + 260); });
  await new Promise((r) => setTimeout(r, 1500));
  await site.screenshot({ path: 'img/site-report.png' });
  await browser.close();
  console.log('done');
})();
