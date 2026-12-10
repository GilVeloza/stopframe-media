import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { BRAND } from './src/brand.mjs';

export default defineConfig({
  site: BRAND.url,
  trailingSlash: 'always',
  integrations: [
    sitemap({
      filter: (page) => !page.includes('/brand-options/') && !page.includes('/character-options/'),
      i18n: { defaultLocale: 'en', locales: { en: 'en', pt: 'pt-BR' } },
    }),
  ],
  build: { inlineStylesheets: 'auto' },
});
