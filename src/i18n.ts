// Two languages (Gil, 10/12/2026): English at /, Brazilian Portuguese at /pt/ (the Portuguese of Tomás and the reels).
// Pages live in src/pages/[...lang]/ and are built twice (getStaticPaths = langPaths). Any page or component reads the
// language from the URL with getLang(Astro.url) and writes its text side by side: L('English', 'Português').
export type Lang = 'en' | 'pt';

export const HTML_LANG: Record<Lang, string> = { en: 'en', pt: 'pt-BR' };
export const OG_LOCALE: Record<Lang, string> = { en: 'en_US', pt: 'pt_BR' };

/** getStaticPaths for pages in src/pages/[...lang]/: one build in English (/) and one in Portuguese (/pt/). */
export const langPaths = () => [{ params: { lang: undefined } }, { params: { lang: 'pt' } }];

export const getLang = (url: URL): Lang => (/^\/pt(\/|$)/.test(url.pathname) ? 'pt' : 'en');

/** The English path of any page ('/pt/pricing/' → '/pricing/'). */
export const basePath = (url: URL) => url.pathname.replace(/^\/pt(?=\/|$)/, '') || '/';

/** An English path ('/pricing/', '/#faq', '/contact/?plan=x') in the given language. */
export const href = (lang: Lang, path: string) => (lang === 'pt' ? `/pt${path}` : path);

/** Text picker for one language: const L = say(lang); L('Hello', 'Olá'). */
export const say =
  (lang: Lang) =>
  <T,>(en: T, pt: T): T =>
    lang === 'pt' ? pt : en;
