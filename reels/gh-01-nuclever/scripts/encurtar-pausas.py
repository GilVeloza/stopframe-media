"""
Tightens the joined voice for a faster reel: every pause longer than MAX s (below -38 dB) is cut down to KEEP s,
taking the silence out of its middle, and every timing in voz.json is shifted to match.
Keeps the untouched pair as assets/voz-longa.wav + voz-longa.json (run again from those, never twice on a cut file).
  python3 scripts/encurtar-pausas.py
"""
import json, os, re, shutil, subprocess, wave

AQUI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
A = os.path.join(AQUI, "assets")
MAX, KEEP = 0.45, 0.32
if not os.path.exists(os.path.join(A, "voz-longa.wav")):
    shutil.copy(os.path.join(A, "voz.wav"), os.path.join(A, "voz-longa.wav"))
    shutil.copy(os.path.join(A, "voz.json"), os.path.join(A, "voz-longa.json"))
src = os.path.join(A, "voz-longa.wav")
log = subprocess.run(["ffmpeg", "-nostdin", "-hide_banner", "-i", src, "-af", f"silencedetect=n=-38dB:d={MAX}", "-f", "null", "-"],
                     capture_output=True, text=True).stderr
ends = [(float(e), float(d)) for e, d in re.findall(r"silence_end: ([\d.]+) \| silence_duration: ([\d.]+)", log)]
cuts = []  # (start, end) of audio removed
for e, d in ends:
    s = e - d
    if s <= 0.01:
        continue  # leading silence
    rm = d - KEEP
    mid = s + d / 2
    cuts.append((mid - rm / 2, mid + rm / 2))

with wave.open(src) as w:
    sr, ch, sw = w.getframerate(), w.getnchannels(), w.getsampwidth()
    data = w.readframes(w.getnframes())
fb = ch * sw
out, last = bytearray(), 0
for a, b in cuts:
    out += data[int(last * sr) * fb:int(a * sr) * fb]
    last = b
out += data[int(last * sr) * fb:]
with wave.open(os.path.join(A, "voz.wav"), "wb") as w:
    w.setnchannels(ch); w.setsampwidth(sw); w.setframerate(sr); w.writeframes(bytes(out))

def shift(t):
    r = 0.0
    for a, b in cuts:
        if t >= b: r += b - a
        elif t > a: r += t - a
    return round(t - r, 3)

V = json.load(open(os.path.join(A, "voz-longa.json"), encoding="utf-8"))
for bl in V["blocos"]:
    s0, s1 = shift(bl["start"]), shift(bl["start"] + bl["dur"])
    bl["start"], bl["dur"] = s0, round(s1 - s0, 3)
    al = bl["alignment"]
    al["character_start_times_seconds"] = [shift(x) for x in al["character_start_times_seconds"]]
    al["character_end_times_seconds"] = [shift(x) for x in al["character_end_times_seconds"]]
V["duracao"] = round(len(out) / fb / sr, 3)
json.dump(V, open(os.path.join(A, "voz.json"), "w"), ensure_ascii=False)
print(f"{len(cuts)} pauses cut, {sum(b - a for a, b in cuts):.2f} s removed, voice {V['duracao']:.2f} s")
