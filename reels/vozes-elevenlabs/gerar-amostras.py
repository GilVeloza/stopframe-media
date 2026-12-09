"""
Voice samples for the Stopframe Lab reels: the same pt-PT line read by 8 European Portuguese ElevenLabs voices.
Model eleven_v3, endpoint /with-timestamps (the character timings drive the mascot's lip sync later).
The key is read from the macOS Keychain (service elevenlabs_api_key_politica, Gil's Política+ account) and never printed.
  python3 gerar-amostras.py            → amostras-texto/<voice>.mp3 + <voice>.json
"""
import base64, json, os, subprocess, urllib.request

AQUI = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(AQUI, "amostras-texto")
TEXT = "Este anúncio dura três minutos, foi feito com IA, e a marca continua a pagar para o mostrar. Porquê? Um: abre com um insulto."
VOICES = [
    ("01-faustino", "wN6jx2iyH1Fo0XEKTKLn"), ("02-paulo-pt", "aLFUti4k8YKvtQGXv0UO"), ("03-adriao", "iuzOXSLlkDcz8iZOeNZO"),
    ("04-tiago", "WiZaLVoDD2yE0Fxcw2Vv"), ("05-telma", "uCBtvwOYi5Uhd2jayHfq"), ("06-carlos-radio", "yLNlwWeETM7NDHPI4qEL"),
    ("07-fernando-camoes", "OXEJciEFXObnaWEIh3E2"), ("08-duarte", "nDx5iuBT4LOLZc0usahq"),
]

key = subprocess.run(["security", "find-generic-password", "-s", "elevenlabs_api_key_politica", "-w"],
                     capture_output=True, text=True).stdout.strip()
assert len(key) > 10, "no key in the Keychain (elevenlabs_api_key_politica)"
os.makedirs(OUT, exist_ok=True)
for name, vid in VOICES:
    if os.path.exists(os.path.join(OUT, name + ".mp3")):
        print(name, "already there"); continue
    body = {"text": TEXT, "model_id": "eleven_v3", "language_code": "pt",
            "voice_settings": {"stability": 0.5, "similarity_boost": 0.75}}
    req = urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{vid}/with-timestamps?output_format=mp3_44100_128",
                                 data=json.dumps(body).encode("utf-8"), headers={"xi-api-key": key, "Content-Type": "application/json"})
    try:
        d = json.load(urllib.request.urlopen(req, timeout=120))
    except urllib.error.HTTPError as e:
        print(name, "HTTP", e.code, e.read()[:200]); continue
    open(os.path.join(OUT, name + ".mp3"), "wb").write(base64.b64decode(d["audio_base64"]))
    json.dump({"voice_id": vid, "text": TEXT, "alignment": d.get("alignment"), "normalized_alignment": d.get("normalized_alignment")},
              open(os.path.join(OUT, name + ".json"), "w"), ensure_ascii=False)
    print(name, "ok")
