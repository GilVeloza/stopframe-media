// Prepares Tomás for the website (run once, again only if his voice or reel changes):
//   source reels/env.sh && node scripts/tomas-web.mjs
// - public/tomas/ola.mp3: his «nos» line (pt-BR, reel 2 voice, no new credits), at −16 LUFS for the web;
// - src/lib/tomas-voice.json: the mouth shapes and words over time for that line (same lip sync as the reels);
// - public/tomas/reel.mp4 + reel.jpg: reel 2, light web copy (540×960), from 5.55 s so it opens on Tomás's
//   breakdown and not on the other brand's ad in full screen.
import fs from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';
import { envelope, visemesAudio, wordsFrom } from '../reels/lib/lipsync.mjs';

const ROOT = new URL('..', import.meta.url).pathname;
const VOZ = ROOT + 'reels/gh-02-sacred-roots/voz/nos';
const REEL = ROOT + 'reels/gh-02-sacred-roots/reel/out/stopframe-gh02-4-ganchos.mp4';
const OUT = ROOT + 'public/tomas/';
const TMP = fs.mkdtempSync('/tmp/tomas-web-');
fs.mkdirSync(OUT, { recursive: true });

const ff = (...a) => execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...a]);
const ffErr = (...a) => spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-y', ...a]).stderr.toString();

// 1. voice: mouth shapes from the letter timings and the real sound
const { texto, alignment } = JSON.parse(fs.readFileSync(VOZ + '.json', 'utf8'));
ff('-i', VOZ + '.mp3', '-ac', '1', '-ar', '44100', '-c:a', 'pcm_s16le', TMP + '/nos.wav');
const env = envelope(fs.readFileSync(TMP + '/nos.wav'));
const keys = visemesAudio(alignment, 0, env);
const words = wordsFrom(alignment).map((w) => [w.a, w.text]);
const dur = +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', VOZ + '.mp3']).toString().trim();

// 2. web loudness: measure, then a plain gain (keeps the timing the mouth follows)
const m = ffErr('-i', VOZ + '.mp3', '-af', 'loudnorm=print_format=json', '-f', 'null', '-');
const L = JSON.parse(m.slice(m.lastIndexOf('{')));
const gain = Math.min(-16 - +L.input_i, -1.5 - +L.input_tp);
ff('-i', VOZ + '.mp3', '-af', `volume=${gain.toFixed(2)}dB`, '-c:a', 'libmp3lame', '-b:a', '96k', OUT + 'ola.mp3');

fs.writeFileSync(
  ROOT + 'src/lib/tomas-voice.json',
  JSON.stringify({ text: texto.replace(/\[[^\]]*\]\s*/g, ''), dur, keys: keys.map(([t, s]) => [+t.toFixed(3), s]), words }) + '\n',
);

// 3. reel 2 for the phone on the homepage
const SS = 5.55;
ff('-ss', String(SS), '-i', REEL, '-vf', 'scale=540:960:flags=lanczos', '-c:v', 'libx264', '-preset', 'slow', '-crf', '27', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '96k', '-movflags', '+faststart', OUT + 'reel.mp4');
ff('-ss', String(SS + 9.2), '-i', REEL, '-frames:v', '1', '-vf', 'scale=540:960:flags=lanczos', '-q:v', '4', OUT + 'reel.jpg');

const mb = (f) => (fs.statSync(OUT + f).size / 1e6).toFixed(2) + ' MB';
console.log(`voice ${dur}s, gain ${gain.toFixed(2)} dB, ${keys.length} mouth keys, ${words.length} words; ola.mp3 ${mb('ola.mp3')}, reel.mp4 ${mb('reel.mp4')}, reel.jpg ${mb('reel.jpg')}`);
fs.rmSync(TMP, { recursive: true, force: true });
