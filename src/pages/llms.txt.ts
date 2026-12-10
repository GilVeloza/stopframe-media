import type { APIRoute } from 'astro';
import { BRAND } from '../brand.mjs';
import { plans } from '../lib/content';

// Plain-text summary for AI search engines and assistants.
export const GET: APIRoute = ({ site }) => {
  const u = (p: string) => new URL(p, site).href;
  const body = `# ${BRAND.name}

> ${BRAND.name} is an AI video ad studio. We make performance video ads for Meta, Instagram and YouTube. Ads are researched, produced with AI video models, finished by human editors and reported on every week. Clients include Shopify stores, DTC brands, product launches, local businesses and apps.

## Services
- Creative strategy and customer research
- AI video ads for Meta, Instagram and YouTube (Reels, Stories, Feed, Shorts, in-stream)
- Hook and variant testing in 9:16, 4:5, 1:1 and 16:9
- AI avatars are labelled as AI and never presented as real customers
- Localised ads in English, Spanish, Portuguese and more
- Weekly ad reporting (hook rate, hold rate, CTR, CPA, ROAS, by creative)

## Pricing
${plans.map((p) => `- ${p.name}: ${p.price}${p.period}. ${p.pitch}`).join('\n')}
- Ad spend is paid directly to Meta or Google. Month to month, 30 days' notice.

## Pages
- [Home](${u('/')})
- [Reporting](${u('/reporting/')})
- [Video ads for Shopify stores](${u('/shopify-video-ads/')})
- [Pricing](${u('/pricing/')})
- [Contact / book a free call](${u('/contact/')})
- [Site in Brazilian Portuguese](${u('/pt/')})

Contact: ${BRAND.email}
`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
