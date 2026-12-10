// Cuts the hero carousel clips from the GetHookd ads Joana collected (Gil, 10/12/2026). Each clip is the
// first 8 s of the ad (the hook), 432×768, no sound, with a poster frame. They are other brands' ads: the site
// labels every one with its brand and never presents them as our work (src/lib/hookd.ts).
// Source: the NAS folder «Anuncios GetHookd». Run: source reels/env.sh && node scripts/hookd-web.mjs
import { execFileSync } from 'node:child_process';
import { readdirSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { HOOKD } from '../src/lib/hookd.ts';

const SRC = '/Volumes/personal_folder/Anuncios GetHookd';
const OUT = 'public/hookd';
mkdirSync(OUT, { recursive: true });
const files = readdirSync(SRC);
for (const ad of HOOKD) {
  const file = files.find((f) => f.startsWith(`GetHookd ${ad.n} `));
  if (!file) throw new Error(`no file for ${ad.n}`);
  const src = join(SRC, file);
  const ss = String(ad.from ?? 0);
  // Light enough for a phone on mobile data (Instagram in-app browser): 8 s, capped at about 400 kbit/s, main profile.
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-ss', ss, '-t', '8', '-i', src, '-vf', 'scale=432:768:force_original_aspect_ratio=increase,crop=432:768,fps=30', '-an', '-c:v', 'libx264', '-profile:v', 'main', '-crf', '29', '-maxrate', '420k', '-bufsize', '840k', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', join(OUT, `${ad.id}.mp4`)]);
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-ss', String(Number(ss) + 1), '-i', src, '-frames:v', '1', '-vf', 'scale=432:768:force_original_aspect_ratio=increase,crop=432:768', '-q:v', '5', join(OUT, `${ad.id}.jpg`)]);
  console.log('ok', ad.id);
}
