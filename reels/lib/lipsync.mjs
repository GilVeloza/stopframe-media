// Lip sync for the Stopframe mascot: ElevenLabs character timings (/with-timestamps) → mouth shapes over time.
// Shape set follows Rhubarb Lip Sync (A–H/X), reduced to 8 shapes and tuned for European Portuguese:
//   X rest (smile)   A closed M/B/P   B slightly open, teeth (most consonants, i, mute final e)
//   C open (e, final a)   D wide open (a)   E round (o)   F pucker (u, final o said «u» in pt-PT)   G F/V (teeth on lip)
// Rules: the mouth leads the sound by LEAD s; every shape is held at least MIN s; pauses longer than PAUSE s rest the mouth.

export const MOUTHS = ["X", "A", "B", "C", "D", "E", "F", "G"];
const LEAD = 0.04;
const MIN = 0.07;
const PAUSE = 0.14;

const base = (ch) => ch.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const isLetter = (ch) => /\p{L}/u.test(ch);

function shapeFor(ch, next, wordEnd) {
  const c = base(ch);
  if ("mbp".includes(c)) return "A";
  if ("fv".includes(c)) return "G";
  if (c === "a") return ch === "ã" ? "C" : wordEnd ? "C" : "D";
  if (c === "e") return /[éê]/.test(ch) ? "C" : wordEnd ? "B" : "C";
  if (c === "i" || c === "y") return "B";
  if (c === "o") return ch === "ó" ? "D" : wordEnd ? "F" : "E";
  if (c === "u" || c === "w") return "F";
  if (isLetter(ch)) return "B";
  return null;
}

// alignment: { characters, character_start_times_seconds, character_end_times_seconds }
// offset: where the audio starts on the video timeline. Returns [[time, shape], …] sorted, starting at rest.
export function visemes(alignment, offset = 0) {
  const ch = alignment.characters, st = alignment.character_start_times_seconds, en = alignment.character_end_times_seconds;
  const segs = [];
  let tag = false;
  for (let i = 0; i < ch.length; i++) {
    if (ch[i] === "[") tag = true;
    if (tag) { if (ch[i] === "]") tag = false; continue; }
    const wordEnd = !isLetter(ch[i + 1] ?? " ");
    const s = shapeFor(ch[i], ch[i + 1], wordEnd);
    if (!s) continue;
    // a consonant inside a word only shows if it lasts; vowels and lip consonants always show
    const dur = en[i] - st[i];
    if (s === "B" && !"iy".includes(base(ch[i])) && dur < 0.05 && isLetter(ch[i - 1] ?? " ")) continue;
    segs.push([st[i], en[i], s]);
  }
  // rests: in the gaps between letters
  const out = [];
  let lastEnd = 0;
  for (const [a, b, s] of segs) {
    if (a - lastEnd > PAUSE) out.push([lastEnd + 0.03, "X"]);
    out.push([a, s]);
    lastEnd = Math.max(lastEnd, b);
  }
  out.push([lastEnd + 0.02, "X"]);
  // merge repeats, then enforce the minimum hold by dropping too-short shapes (closed lips kept: they read)
  let keys = out.filter((k, i) => i === 0 || k[1] !== out[i - 1][1]);
  for (let pass = 0; pass < 3; pass++) {
    const next = [];
    for (let i = 0; i < keys.length; i++) {
      const d = (keys[i + 1]?.[0] ?? keys[i][0] + 1) - keys[i][0];
      if (d < MIN && keys[i][1] !== "A" && i > 0 && i < keys.length - 1) continue;
      next.push(keys[i]);
    }
    keys = next.filter((k, i) => i === 0 || k[1] !== next[i - 1][1]);
  }
  return [[0, "X"], ...keys.map(([t, s]) => [+Math.max(0, t + offset - LEAD).toFixed(3), s])];
}

// words with times from the same alignment (for captions)
export function wordsFrom(alignment, offset = 0) {
  const ch = alignment.characters, st = alignment.character_start_times_seconds, en = alignment.character_end_times_seconds;
  const words = [];
  let cur = null, tag = false;
  for (let i = 0; i < ch.length; i++) {
    if (ch[i] === "[") tag = true;
    if (tag) { if (ch[i] === "]") tag = false; continue; }
    if (/\s/.test(ch[i])) { if (cur) words.push(cur); cur = null; continue; }
    if (!cur) cur = { text: "", a: st[i] + offset, b: en[i] + offset };
    cur.text += ch[i];
    cur.b = en[i] + offset;
  }
  if (cur) words.push(cur);
  return words.map((w) => ({ ...w, a: +w.a.toFixed(3), b: +w.b.toFixed(3) }));
}

// audio tags ([laughs], [gasps], [whispers]…) with the time they cover: from the tag to the next spoken letter
// (or to blockEnd when the tag is the last thing in the block, e.g. a closing laugh)
export function tagsFrom(alignment, offset = 0, blockEnd = null) {
  const ch = alignment.characters, st = alignment.character_start_times_seconds;
  const out = [];
  for (let i = 0; i < ch.length; i++) {
    if (ch[i] !== "[") continue;
    const z = ch.indexOf("]", i);
    if (z < 0) break;
    let j = z + 1;
    while (j < ch.length && !isLetter(ch[j])) j++;
    const a = st[i] + offset;
    const b = j < ch.length ? st[j] + offset : (blockEnd ?? a + 0.6);
    out.push({ tag: ch.slice(i + 1, z).join(""), a: +a.toFixed(3), b: +b.toFixed(3) });
    i = z;
  }
  return out;
}

// ---------- audio-driven lip sync (pt-BR), 2026-12-08 ----------
// visemes() above trusts ElevenLabs letter times alone. Measured on the Tomás pt-BR voice they run 100–130 ms AHEAD of
// the real sound, so the mouth moved ~4 frames early, and its pt-PT rules closed the lips on nasal final m («um», «com»).
// visemesAudio() fixes both: it measures each block's lag against the audio envelope, picks the shape per video frame
// from the letter being said (Brazilian rules) and opens the mouth as wide as the sound is loud; silence closes it.

// RMS envelope of a 16-bit PCM wav, `hz` values a second, normalized so the 95th percentile is 1.
export function envelope(buf, hz = 100) {
  let p = 12, sr = 44100, chans = 1, bits = 16, data = null;
  while (p + 8 <= buf.length) {
    const id = buf.toString("ascii", p, p + 4), size = buf.readUInt32LE(p + 4);
    if (id === "fmt ") { chans = buf.readUInt16LE(p + 10); sr = buf.readUInt32LE(p + 12); bits = buf.readUInt16LE(p + 22); }
    if (id === "data") { data = buf.subarray(p + 8, p + 8 + size); break; }
    p += 8 + size + (size % 2);
  }
  if (!data || bits !== 16) throw new Error("envelope: needs a 16-bit PCM wav");
  const frames = data.length / (2 * chans), hop = Math.round(sr / hz), v = [];
  for (let i = 0; i + hop <= frames; i += hop) {
    let s = 0;
    for (let k = i; k < i + hop; k++) { const x = data.readInt16LE(k * 2 * chans); s += x * x; }
    v.push(Math.sqrt(s / hop));
  }
  const p95 = [...v].sort((a, b) => a - b)[Math.floor(v.length * 0.95)] || 1;
  return { hz, v: v.map((x) => x / p95) };
}

const VOW = "aeiouy";
// shape class of letter i in Brazilian Portuguese; null = silent / keeps the previous shape (nasal m/n, h)
function classBR(ch, i) {
  const c = base(ch[i]), raw = ch[i].toLowerCase();
  const L = (k) => (isLetter(ch[k] ?? " ") ? base(ch[k]) : "");
  const prev = L(i - 1), next = L(i + 1), next2 = L(i + 2), wordEnd = !next;
  const finalUnstressed = wordEnd || (next === "s" && !next2);
  if (c === "h") return null;                                   // ch/lh/nh: the previous consonant shape holds
  if (c === "m" || c === "n") {
    if (wordEnd || (next && !VOW.includes(next) && next !== "h")) return null; // nasal vowel: lips stay open
    return c === "m" ? "A" : "B";
  }
  if ("bp".includes(c)) return "A";
  if ("fv".includes(c)) return "G";
  if (c === "l" && (wordEnd || (next && !VOW.includes(next) && next !== "h"))) return "F"; // «artificial» → «-iau»
  if (c === "u") return "qg".includes(prev) && "ei".includes(next) ? null : "F";          // «que», «guia»: u silent
  if (c === "a") return /[ãâ]/.test(raw) ? "C" : finalUnstressed && raw === "a" ? "C" : "Aopen";
  if (c === "e") {
    if (raw === "é") return "Aopen";
    if (raw === "ê") return "C";
    if (finalUnstressed && i > 0 && isLetter(ch[i - 1])) return "B";   // «de», «que», «vende» → «i»
    return prev === "" && wordEnd ? "B" : "Emid";                     // lone «e» (and) → «i»
  }
  if (c === "i" || c === "y") return "B";
  if (c === "o") {
    if (/[óô]/.test(raw)) return "E";
    if (finalUnstressed && i > 0 && isLetter(ch[i - 1])) return "F";   // «todo», «tempo» → «u»; «ão» → «ãu»
    return "E";
  }
  return "B";                                                          // t d s z r c k g j x ç q: teeth just apart
}

function openBy(cls, e) {
  if (cls === "Aopen") return e > 0.45 ? "D" : e > 0.12 ? "C" : "B";
  if (cls === "Emid") return e > 0.8 ? "D" : e > 0.16 ? "C" : "B";
  if (cls === "C") return e > 0.14 ? "C" : "B";
  if (cls === "E") return e > 0.12 ? "E" : "F";
  return cls;
}

// alignment: one block's ElevenLabs alignment (times in the voice file); offset: video time of the voice file start;
// env: envelope() of that voice file; from/to: the block's span in the voice file. Returns [[videoTime, shape], …].
export function visemesAudio(alignment, offset, env, { from, to, fps = 30, lead = 0.03, maxShift = 0.25 } = {}) {
  const ch = alignment.characters, st = alignment.character_start_times_seconds, en = alignment.character_end_times_seconds;
  const E = (t) => { const k = Math.round(t * env.hz); let s = 0, n = 0; for (let j = k - 1; j <= k + 1; j++) if (env.v[j] != null) { s += env.v[j]; n++; } return n ? s / n : 0; };
  const letters = [];
  let tag = false;
  for (let i = 0; i < ch.length; i++) {
    if (ch[i] === "[") tag = true;
    if (tag) { if (ch[i] === "]") tag = false; continue; }
    if (isLetter(ch[i])) letters.push({ a: st[i], b: Math.max(en[i], st[i] + 0.02), cls: classBR(ch, i), i, cons: !VOW.includes(base(ch[i])) });
  }
  // coarticulation: a plain consonant said loud already shows the vowel next to it (next one in the word, else previous)
  const isV = (L) => L && !L.cons && L.cls;
  for (let k = 0; k < letters.length; k++) {
    const L = letters[k];
    if (!L.cons || L.cls !== "B") continue;
    const sameWord = (j) => letters[j] && Math.abs(letters[j].i - L.i) === Math.abs(j - k);
    for (const j of [k + 1, k + 2, k - 1]) if (sameWord(j) && isV(letters[j])) { L.vow = letters[j].cls; break; }
  }
  if (!letters.length) return [];
  from = from ?? letters[0].a - 0.1; to = to ?? letters[letters.length - 1].b + 0.2;
  // the block's lag: the shift that best lines up «a letter is sounding» with «the audio is loud»
  const step = 1 / env.hz, SPEAK = 0.06;
  let shift = 0, best = -1;
  for (let sh = -0.05; sh <= maxShift + 1e-9; sh += 0.01) {
    let agree = 0, n = 0, li = 0;
    for (let t = from; t < to; t += step) {
      while (li < letters.length && letters[li].b < t) li++;
      const inLetter = li < letters.length && letters[li].a <= t;
      agree += inLetter === E(t + sh) > SPEAK ? 1 : 0; n++;
    }
    if (agree / n > best) { best = agree / n; shift = sh; }
  }
  // silence runs (audio time): a quiet stretch of 0.12 s or more rests the mouth
  const QUIET = 0.035;
  const quietRun = (t) => { let a = t, b = t; while (a > from - 1 && E(a - step) < QUIET) a -= step; while (b < to + 1 && E(b + step) < QUIET) b += step; return b - a; };
  const frames = [];
  let lastShape = "X", li = 0;
  const t0 = Math.floor((offset + from) * fps) / fps;
  for (let tv = t0; tv <= offset + to + 1e-9; tv += 1 / fps) {
    const ta = tv - offset + lead;            // audio time this frame shows
    const tl = ta - shift;                    // matching time in the letter timings
    const e = E(ta);
    let shape;
    if (e < QUIET && quietRun(ta) >= 0.12) shape = "X";
    else {
      while (li < letters.length - 1 && letters[li].b < tl) li++;
      const L = letters[li];
      const inside = L && L.a - 0.05 <= tl && tl <= L.b + 0.05;
      const cls = !inside ? null : L.vow && e > 0.3 ? L.vow : L.cls;
      shape = cls ? openBy(cls, e) : lastShape === "X" ? "B" : lastShape;
      if (e < QUIET && shape !== "A" && shape !== "G" && shape !== "F") shape = "B";
    }
    frames.push([+tv.toFixed(3), shape]);
    lastShape = shape;
  }
  // a shape held a single frame flickers: fold it into the one before, except closed lips (they must read)
  for (let pass = 0; pass < 2; pass++)
    for (let i = 1; i < frames.length - 1; i++)
      if (frames[i][1] !== frames[i - 1][1] && frames[i][1] !== frames[i + 1][1] && frames[i][1] !== "A") frames[i][1] = frames[i - 1][1];
  const keys = frames.filter((f, i) => i === 0 || f[1] !== frames[i - 1][1]);
  keys.shift = +shift.toFixed(2);
  return keys;
}
