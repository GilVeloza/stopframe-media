import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { BRAND } from './src/brand.mjs';

export default defineConfig({
  site: BRAND.url,
  trailingSlash: 'always',
  integrations: [
    sitemap({
      filter: (page) => !page.includes('/brand-options/') && !page.includes('/character-options/'),
    }),
  ],
  build: { inlineStylesheets: 'auto' },
});
