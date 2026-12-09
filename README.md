# AI ads agency website

Static Astro site (English) for a strategic AI video ad agency: Meta, Instagram, Facebook, Shopify.

## Run

```bash
npm install
npm run dev        # http://localhost:4321
npm run build      # static output in dist/
```

## Switch name and logo

1. Change `ACTIVE` in `src/brand.mjs` (`frameproof` | `signalcut` | `stopframe`).
2. `npm run og` to regenerate `public/og.png` and `public/apple-touch-icon.png`.
3. Build. Domain, email, accent colour, favicon, sitemap and robots follow automatically.

Compare the three options at `/brand-options/` (noindex, not in the sitemap). Delete that page before launch if you want.

## Before launch

- Buy the domain and set `domain` / `email` in `src/brand.mjs`.
- Confirm prices (`src/lib/content.ts`, `plans`; Launch Pack in `src/pages/pricing.astro`) and promises: ~7 business days, reply in 48 h.
- Set `formEndpoint` in `src/brand.mjs` (Formspree, Cloudflare Worker…). Empty = form opens the visitor's email app.
- Replace concept ads with real videos: add `video: '/work/x.mp4'` and `poster` to an entry in `src/lib/ads.ts`.
- Deploy `dist/` to Cloudflare Pages, Netlify or Vercel. Submit `sitemap-index.xml` in Google Search Console.

## SEO included

Unique title/description per page, canonical, Open Graph/Twitter image, JSON-LD (Organization, WebSite, Service, FAQPage, BreadcrumbList, Offers), sitemap, robots.txt, llms.txt, semantic headings, no tracking cookies.
