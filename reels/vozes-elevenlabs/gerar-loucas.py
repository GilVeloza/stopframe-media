"""
Round 2 of voice samples (Gil, 01/12/2026): younger, crazier, lots of emotion.
  A) 5 young pt-PT library voices read with eleven_v3 in Creative mode (stability 0) and audio tags.
  B) Voice Design (text-to-voice) previews: new young voices described in words, 3 male + 3 female. Nothing is saved
     to the account until Gil picks one (then: POST /v1/text-to-voice with its generated_voice_id).
Key from the macOS Keychain (service elevenlabs_api_key_politica), never printed.
  python3 gerar-loucas.py   → amostras-loucas/*.mp3 (+ .json with timings or the generated_voice_id)
"""
import base64, json, os, subprocess, urllib.error, urllib.request

AQUI = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(AQUI, "amostras-loucas")
os.makedirs(OUT, exist_ok=True)
KEY = subprocess.run(["security", "find-generic-password", "-s", "elevenlabs_api_key_politica", "-w"],
                     capture_output=True, text=True).stdout.strip()
assert len(KEY) > 10, "no key in the Keychain (elevenlabs_api_key_politica)"

TAGGED = ("[excited] Este anúncio dura TRÊS minutos! [gasps] Foi feito com IA! [laughs] E a marca continua a pagar "
          "para o mostrar. [whispers] Porquê? [shouting] Um: abre com um INSULTO!")
PLAIN = ("Este anúncio dura três minutos! Foi feito com inteligência artificial! E a marca continua a pagar para o mostrar, "
         "acreditas? Porquê? Um: abre com um insulto! Ninguém faz scroll depois disto!")

def post(path, body):
    req = urllib.request.Request("https://api.elevenlabs.io" + path, data=json.dumps(body).encode("utf-8"),
                                 headers={"xi-api-key": KEY, "Content-Type": "application/json"})
    return json.load(urllib.request.urlopen(req, timeout=180))

# A) library voices, crazy read
LIB = [("A1-faustino", "wN6jx2iyH1Fo0XEKTKLn"), ("A2-dinis", "RROBrqjHiRb8zmRgGV11"), ("A3-lourenco", "Fij0Q07RV232HQv4oaiV"),
       ("A4-benedita", "NkpT2jezTenCDRKHkWiX"), ("A5-fernando-camoes", "OXEJciEFXObnaWEIh3E2")]
for name, vid in LIB:
    if os.path.exists(os.path.join(OUT, name + ".mp3")):
        continue
    try:
        d = post(f"/v1/text-to-speech/{vid}/with-timestamps?output_format=mp3_44100_128",
                 {"text": TAGGED, "model_id": "eleven_v3", "language_code": "pt", "voice_settings": {"stability": 0.0, "similarity_boost": 0.75}})
    except urllib.error.HTTPError as e:
        print(name, "HTTP", e.code, e.read()[:300]); continue
    open(os.path.join(OUT, name + ".mp3"), "wb").write(base64.b64decode(d["audio_base64"]))
    json.dump({"voice_id": vid, "text": TAGGED, "alignment": d.get("alignment")}, open(os.path.join(OUT, name + ".json"), "w"), ensure_ascii=False)
    print(name, "ok")

# B) designed voices
DESIGNS = [
    ("B-homem", "A young man from Lisbon, early twenties, speaking European Portuguese with a native Portugal accent (not Brazilian). "
                "Hyperactive cartoon mascot energy: fast, playful, a bit crazy, huge emotional swings, laughs easily, "
                "high-pitched when excited, crisp studio-quality recording."),
    ("B-mulher", "A young woman from Lisbon, early twenties, speaking European Portuguese with a native Portugal accent (not Brazilian). "
                 "Hyperactive cartoon mascot energy: fast, playful, a bit crazy, huge emotional swings, laughs easily, "
                 "bright and loud when excited, crisp studio-quality recording."),
]
for name, desc in DESIGNS:
    if any(f.startswith(name) for f in os.listdir(OUT)):
        continue
    d = None
    for path, body in [("/v1/text-to-voice/design", {"voice_description": desc, "model_id": "eleven_ttv_v3", "text": PLAIN,
                                                      "guidance_scale": 5, "loudness": 0.5, "should_enhance": False}),
                       ("/v1/text-to-voice/create-previews", {"voice_description": desc, "text": PLAIN})]:
        try:
            d = post(path, body); print(name, "via", path); break
        except urllib.error.HTTPError as e:
            print(name, path, "HTTP", e.code, e.read()[:300])
    if not d:
        continue
    for i, p in enumerate(d.get("previews", []), 1):
        tag = f"{name}-{i}"
        open(os.path.join(OUT, tag + ".mp3"), "wb").write(base64.b64decode(p["audio_base_64"]))
        json.dump({"generated_voice_id": p.get("generated_voice_id"), "description": desc, "text": PLAIN},
                  open(os.path.join(OUT, tag + ".json"), "w"), ensure_ascii=False)
        print(tag, "ok")
