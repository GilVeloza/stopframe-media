// Single source of truth for the brand.
// To switch the whole site to another name/logo, change ACTIVE below.

/** Mark SVGs. `ink` = main colour, `accent` = brand accent, `bg` = background behind the mark. */
const marks = {
  // Viewfinder corners + play triangle: the frame (creative) and the proof (data).
  frameproof: ({ ink = 'currentColor', accent = '#D4FF3A' } = {}) => `
<svg viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <path d="M3 10V5.5A2.5 2.5 0 0 1 5.5 3H10M22 3h4.5A2.5 2.5 0 0 1 29 5.5V10M29 22v4.5a2.5 2.5 0 0 1-2.5 2.5H22M10 29H5.5A2.5 2.5 0 0 1 3 26.5V22" stroke="${ink}" stroke-width="2.6" stroke-linecap="round"/>
  <path d="M12.5 10.6c0-1 1.1-1.6 1.9-1.1l8.2 5.4c.8.5.8 1.7 0 2.2l-8.2 5.4c-.8.5-1.9-.1-1.9-1.1V10.6Z" fill="${accent}"/>
</svg>`,
  // Play symbol sliced by one diagonal cut: the edit that finds the signal.
  signalcut: ({ ink = 'currentColor', accent = '#4DF0FF', id = 'm' } = {}) => `
<svg viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <defs><clipPath id="sc-a-${id}"><path d="M0 0h32L0 32z"/></clipPath><clipPath id="sc-b-${id}"><path d="M32 0v32H0z"/></clipPath></defs>
  <g clip-path="url(#sc-a-${id})"><circle cx="15" cy="15" r="12.5" stroke="${ink}" stroke-width="2.6"/></g>
  <g clip-path="url(#sc-b-${id})"><circle cx="17" cy="17" r="12.5" fill="${accent}"/><path d="M14 11.6c0-.9 1-1.5 1.8-1l6.6 4.4c.7.5.7 1.5 0 2l-6.6 4.4c-.8.5-1.8 0-1.8-1v-8.8Z" fill="#0A0A0C"/></g>
</svg>`,
  // Pause bars inside a rounded stop square: the frame that stops the scroll.
  // Pink-to-orange gradient (Gil, 26/11/2026: option 05 of marca/degradados.html).
  stopframe: ({ ink = 'currentColor', accent = '#FF2E7E', id = 'm' } = {}) => `
<svg viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <defs><linearGradient id="sf-${id}" x1="3" y1="3" x2="29" y2="29" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${accent}"/><stop offset="1" stop-color="#FF7A1A"/></linearGradient></defs>
  <rect x="2.5" y="2.5" width="27" height="27" rx="8" fill="url(#sf-${id})"/>
  <rect x="10" y="9" width="4.2" height="14" rx="2.1" fill="#fff"/>
  <rect x="17.8" y="9" width="4.2" height="14" rx="2.1" fill="#fff"/>
</svg>`,
};

export const BRANDS = {
  frameproof: {
    key: 'frameproof',
    name: 'Frameproof',
    wordmark: 'frameproof',
    tagline: 'AI video ads, proven by data.',
    rationale:
      'Frame = the creative. Proof = the reporting. The name carries both halves of the offer, and reads as premium and consultative.',
    domain: 'frameproof.studio',
    domainsFree: ['frameproof.studio', 'frameproof.agency', 'frameproofads.com'],
    email: 'hello@frameproof.studio',
    accent: '#D4FF3A',
    mark: marks.frameproof,
  },
  signalcut: {
    key: 'signalcut',
    name: 'Signalcut',
    wordmark: 'signalcut',
    tagline: 'Cut through the feed.',
    rationale:
      'Signal = the data that tells you what works. Cut = the edit. Sharp, technical, a good fit for growth teams and DTC founders.',
    domain: 'signalcut.co',
    domainsFree: ['signalcut.co', 'signalcut.studio', 'signalcutads.com'],
    email: 'hello@signalcut.co',
    accent: '#4DF0FF',
    mark: marks.signalcut,
  },
  stopframe: {
    key: 'stopframe',
    name: 'Stopframe Media',
    wordmark: 'Stopframe Media',
    caps: false, // Gil, 26/11/2026: wordmark in Plus Jakarta Sans, not capitals
    tagline: 'Video that stops the scroll.',
    rationale:
      'Named after the one job every ad has: stopping the thumb. Renamed from «Stopframe Lab» to «Stopframe Media» by Gil on 01/12/2026. Bold, easy to remember, consumer-facing.',
    // stopframemedia.com is taken (Albert Trevino, «Creative Media», since 2021). Domain still to be chosen and bought by Gil;
    // stopframe.media was his earlier pick for this name. Free on 01/12/2026 by whois: .pt, .co, .io, .net, stopframe-media.com.
    domain: 'stopframe.media',
    domainsFree: ['stopframe.media', 'stopframemedia.pt', 'stopframemedia.co', 'stopframemedia.io', 'stopframe-media.com'],
    email: 'info@stopframe.media',
    accent: '#FF2E7E',
    mark: marks.stopframe,
  },
};

/** @type {'frameproof' | 'signalcut' | 'stopframe'} */
export const ACTIVE = 'stopframe';

export const BRAND = {
  ...BRANDS[ACTIVE],
  url: `https://${BRANDS[ACTIVE].domain}`,
  // Where the call form posts: the site's own Worker (worker/call-form.js), which emails us and the client with Resend.
  // Empty = the contact form opens the visitor's email app instead.
  formEndpoint: '/api/call',
};
