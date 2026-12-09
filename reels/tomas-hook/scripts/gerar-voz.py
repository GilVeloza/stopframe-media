"""
Voice for a Stopframe Media reel: ElevenLabs eleven_v3 (voice id from guiao.json), endpoint /with-timestamps.
One request per block of guiao.json, so a block that comes out wrong can be redone on its own.
The key comes from $ELEVENLABS_API_KEY, else from the macOS Keychain (service $EL_KEYCHAIN, default elevenlabs_api_key_politica); never printed.
  python3 scripts/gerar-voz.py            → voz/<id>.mp3 + voz/<id>.json for every block not generated yet
  python3 scripts/gerar-voz.py <id> …     → regenerate only those blocks
  python3 scripts/gerar-voz.py juntar     → assets/voz.wav + assets/voz.json (blocks joined, trimmed, timings shifted)
"""
import base64, json, os, subprocess, sys, urllib.error, urllib.request

AQUI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
G = json.load(open(os.path.join(AQUI, "guiao.json"), encoding="utf-8"))
VOZ = os.path.join(AQUI, "voz")
os.makedirs(VOZ, exist_ok=True)
GAP = 0.22          # silence between blocks, seconds
HEAD, TAIL = 0.04, 0.18  # sound kept before the first and after the last letter of a block
SR = 44100

def gerar(ids):
    svc = os.environ.get("EL_KEYCHAIN", "elevenlabs_api_key_politica")  # or elevenlabs_api_key (Gil's main account)
    key = os.environ.get("ELEVENLABS_API_KEY", "").strip()  # other computers: export ELEVENLABS_API_KEY=… (never commit it)
    if not key:
        key = subprocess.run(["security", "find-generic-password", "-s", svc, "-w"], capture_output=True, text=True).stdout.strip()
    assert len(key) > 10, f"no key: set ELEVENLABS_API_KEY or add it to the Keychain as {svc}"
    for b in G["blocos"]:
        if ids and b["id"] not in ids:
            continue
        if not ids and os.path.exists(os.path.join(VOZ, b["id"] + ".mp3")):
            continue
        body = {"text": b["texto"], "model_id": "eleven_v3", "language_code": "pt",
                "voice_settings": {"stability": 0.5, "similarity_boost": 0.8}}
        req = urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{G['voz']}/with-timestamps?output_format=mp3_44100_128",
                                     data=json.dumps(body).encode("utf-8"), headers={"xi-api-key": key, "Content-Type": "application/json"})
        try:
            d = json.load(urllib.request.urlopen(req, timeout=180))
        except urllib.error.HTTPError as e:
            print(b["id"], "HTTP", e.code, e.read()[:300]); continue
        open(os.path.join(VOZ, b["id"] + ".mp3"), "wb").write(base64.b64decode(d["audio_base64"]))
        json.dump({"texto": b["texto"], "alignment": d["alignment"]}, open(os.path.join(VOZ, b["id"] + ".json"), "w"), ensure_ascii=False)
        print(b["id"], "ok")

def juntar():
    import wave
    pcm, out, t = bytearray(), [], 0.0
    for b in G["blocos"]:
        al = json.load(open(os.path.join(VOZ, b["id"] + ".json"), encoding="utf-8"))["alignment"]
        ch, st, en = al["characters"], al["character_start_times_seconds"], al["character_end_times_seconds"]
        # first/last spoken letter (tags in [brackets] are not speech)
        inside, letters = False, []
        for i, c in enumerate(ch):
            if c == "[": inside = True
            if not inside and c.strip(): letters.append(i)
            if c == "]": inside = False
        a = max(0.0, st[letters[0]] - HEAD)
        full = subprocess.run(["ffmpeg", "-v", "error", "-i", os.path.join(VOZ, b["id"] + ".mp3"), "-ac", "1", "-ar", str(SR),
                               "-f", "s16le", "-"], capture_output=True, check=True).stdout
        # end: the last sound above -40 dBFS (keeps a laugh after the last word), never before the last letter
        import array
        x = array.array("h", full)
        win, last = SR // 100, 0
        for i in range(0, len(x) - win, win):
            if max(abs(v) for v in x[i:i + win]) > 328:
                last = i + win
        z = max(en[letters[-1]] + 0.08, last / SR) + TAIL * 0.6
        raw = full[int(a * SR) * 2:int(z * SR) * 2]
        dur = len(raw) / 2 / SR
        pcm += raw
        out.append({"id": b["id"], "start": round(t, 3), "dur": round(dur, 3), "texto": b["texto"],
                    "alignment": {"characters": ch,
                                  "character_start_times_seconds": [round(x - a + t, 3) for x in st],
                                  "character_end_times_seconds": [round(x - a + t, 3) for x in en]}})
        t += dur
        if b is not G["blocos"][-1]:
            pcm += bytes(int(GAP * SR) * 2)
            t += GAP
    os.makedirs(os.path.join(AQUI, "assets"), exist_ok=True)
    with wave.open(os.path.join(AQUI, "assets", "voz.wav"), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(bytes(pcm))
    json.dump({"duracao": round(t, 3), "blocos": out}, open(os.path.join(AQUI, "assets", "voz.json"), "w"), ensure_ascii=False)
    print(f"assets/voz.wav {t:.2f}s, {len(out)} blocks")

if __name__ == "__main__":
    args = sys.argv[1:]
    if args == ["juntar"]:
        juntar()
    else:
        gerar(set(args))
