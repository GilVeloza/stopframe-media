# Aligns the script words (what the captions show) to the transcript times by content, not position:
# Parakeet splits or merges some words («Testa-os» → «Testa aos»). Unmatched script words get interpolated times.
import difflib, json, re, sys, unicodedata
norm = lambda s: re.sub(r"[^a-z0-9]", "", unicodedata.normalize("NFKD", s.lower()).encode("ascii", "ignore").decode())
script = open("guion-limpio.txt", encoding="utf8").read().split()
d = json.load(open("assets/palabras-transcritas.json", encoding="utf8"))
tr = d if isinstance(d, list) else d["words"]
nums = {"1": "um", "2": "dois", "3": "tres", "4": "quatro", "5": "cinco"}
a = [norm(w) for w in script]
b = [nums.get(norm(w["text"]), norm(w["text"])) for w in tr]
out = [None] * len(script)
for tag, i1, i2, j1, j2 in difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes():
    if tag == "equal" or (tag == "replace" and i2 - i1 == j2 - j1):
        for k in range(i2 - i1):
            out[i1 + k] = (tr[j1 + k]["start"], tr[j1 + k]["end"])
    elif tag == "replace":  # n script words ↔ m transcript words: share the span
        s, e = tr[j1]["start"], tr[j2 - 1]["end"]
        n = i2 - i1
        for k in range(n):
            out[i1 + k] = (s + (e - s) * k / n, s + (e - s) * (k + 1) / n)
for i, v in enumerate(out):  # deletions: borrow the gap around them
    if v is None:
        prev = out[i - 1][1] if i and out[i - 1] else 0
        nxt = next((x[0] for x in out[i + 1:] if x), prev + 0.3)
        out[i] = (prev, max(prev + 0.05, nxt))
json.dump([{"text": w, "start": round(s, 3), "end": round(e, 3)} for w, (s, e) in zip(script, out)], open("assets/palabras.json", "w", encoding="utf8"), ensure_ascii=False)
print(len(script), "words aligned;", sum(1 for t, *_ in difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes() if t != "equal"), "non-equal blocks")
