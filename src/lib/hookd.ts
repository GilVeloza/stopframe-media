// Hero carousel (Gil, 10/12/2026): AI-made ads by other brands that are running on Meta, from the GetHookd list
// Joana collected (reels/gethookd/anuncios.csv; the files are on the NAS «Anuncios GetHookd»). They are NOT our
// work: each phone shows only how long the ad has been live (no brand header: we have no real logos), the hero copy says they are other
// brands' ads, and the footer says they are examples we did not make. No label over the video (Gil: it looked ugly).
// Gil asked for every ad that is made with AI and has a great opening hook. Left out: real people on camera
// (11, 19, 30, 40, 51), weaker openings (06, 18, 24, 25, 26, 43, 50) and the «Evitar» list of the plan, which
// needs Gil's OK (04, 14, 22, 41, 44). Days = «Days running» on 9 Dec 2026 (at least that many).
export interface HookdAd {
  n: string; // number in the GetHookd list and the file name
  id: string;
  brand: string;
  days: number;
  library: string; // Meta Ad Library
  from?: number; // second the clip starts at
}

export const HOOKD: HookdAd[] = [
  { n: '01', id: 'nuclever', brand: 'Nuclever', days: 12, library: 'https://www.facebook.com/ads/library/?id=1496992828949290' },
  { n: '34', id: 'casapiuma', brand: 'CasaPiuma', days: 63, library: 'https://www.facebook.com/ads/library/?id=1073171745639452' },
  { n: '20', id: 'sacred-roots-skeleton', brand: 'Sacred Roots', days: 47, library: 'https://www.facebook.com/ads/library/?id=1156390716898956' },
  { n: '15', id: 'larineco', brand: 'Larineco', days: 59, library: 'https://www.facebook.com/ads/library/?id=4440735642845857' },
  { n: '03', id: 'penrose', brand: 'Penrose Skin', days: 18, library: 'https://www.facebook.com/ads/library/?id=2633782907136646' },
  { n: '08', id: 'wellness-insider-gut', brand: 'The Wellness Insider', days: 39, library: 'https://www.facebook.com/ads/library/?id=1469913718350183' },
  { n: '28', id: 'sacred-roots-press', brand: 'Sacred Roots', days: 37, library: 'https://www.facebook.com/ads/library/?id=2112131829467209' },
  { n: '02', id: 'neuaura', brand: 'Neuaura', days: 9, library: 'https://www.facebook.com/ads/library/?id=4157225117916398' },
  { n: '27', id: 'zapply', brand: 'Zapply', days: 11, library: 'https://www.facebook.com/ads/library/?id=1016344047480679' },
  { n: '21', id: 'sacred-roots-dont-buy', brand: 'Sacred Roots', days: 45, library: 'https://www.facebook.com/ads/library/?id=2073626333358861' },
  { n: '09', id: 'wellness-insider-drama', brand: 'The Wellness Insider', days: 23, library: 'https://www.facebook.com/ads/library/?id=1143683064741022' },
  { n: '23', id: 'sacred-roots-signs', brand: 'Sacred Roots', days: 42, library: 'https://www.facebook.com/ads/library/?id=1445496297555865' },
  { n: '31', id: 'hello-klean', brand: 'Hello Klean', days: 8, library: 'https://www.facebook.com/ads/library/?id=1788271702460037' },
];
