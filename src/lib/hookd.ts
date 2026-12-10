// Hero carousel (Gil, 10/12/2026): ads by other brands that are running on Meta, from the GetHookd list Joana
// collected (reels/gethookd/anuncios.csv; the files are on the NAS). They are NOT our work: each phone shows the
// brand's name and how long the ad has been live, the hero copy says they are other brands' ads, and the footer
// says they are examples we did not make (Gil, 10/12/2026: no «Ad by» label over the video, it looked ugly).
// Picked for the homepage: no health promises, nothing gross or explicit (left out: 02, 03, 04, 06, 08, 09, 14,
// 15, 19–24, 27, 28, 41, 44, 51). Days = «Days running» on 9 Dec 2026 (at least that many).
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
  { n: '26', id: 'koriderm', brand: 'Koriderm', days: 16, library: 'https://www.facebook.com/ads/library/?id=1536594211644496' },
  { n: '11', id: 'elyte', brand: 'ELYTE', days: 62, library: 'https://www.facebook.com/ads/library/?id=1147952994560365' },
  { n: '18', id: 'holistic-remedies', brand: 'Holistic Remedies', days: 30, library: 'https://www.facebook.com/ads/library/?id=1167661908947686' },
  { n: '34', id: 'casapiuma', brand: 'CasaPiuma', days: 63, library: 'https://www.facebook.com/ads/library/?id=1073171745639452' },
  { n: '40', id: 'redo-tax', brand: 'Redo Tax', days: 86, library: 'https://www.facebook.com/ads/library/?id=1676280877262058' },
  { n: '31', id: 'hello-klean', brand: 'Hello Klean', days: 8, library: 'https://www.facebook.com/ads/library/?id=1788271702460037' },
  { n: '25', id: 'zapply', brand: 'Zapply', days: 18, library: 'https://www.facebook.com/ads/library/?id=1144170467985509' },
  { n: '30', id: 'jeremy-ethier', brand: 'Jeremy Ethier', days: 31, library: 'https://www.facebook.com/ads/library/?id=968944585801320' },
  { n: '43', id: 'blanceresem', brand: 'Blanceresem', days: 20, library: 'https://www.facebook.com/ads/library/?id=2760093254423178' },
  { n: '50', id: 'american-wellness', brand: 'American Wellness', days: 7, library: 'https://www.facebook.com/ads/library/?id=2123118381727763' },
];
