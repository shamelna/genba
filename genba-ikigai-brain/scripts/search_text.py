#!/usr/bin/env python3
"""Search or read a brain's full text (stdlib only). The index is built in memory on each run,
so the brain ships no index files.

  python search_text.py <brain> "standard work takt"            # top passages, BM25 + phrase bonus
  python search_text.py <brain> "ikhlas" --source arbaeen -k 5    # one source only
  python search_text.py <brain> --get toyota-way-s04-flow#^p0412 --context 2   # read a cited passage
  python search_text.py <brain> --stats

Each hit prints a citation ready to paste into a node: [[<section-file>#^pNNNN]].
Arabic is matched without diacritics, tatweel or alef/ya/ta-marbuta variants; printed text is untouched.
"""
import argparse, collections, json, math, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from brainlib import ANCHOR, iter_text, load_manifest, parse_frontmatter

STOP = set("a an and are as at be but by for from has have how i if in into is it its of on or so that the their them "
           "then there these this to was were what when where which who why will with you your does do can about".split())
AR_DIAC = re.compile(r"[ؐ-ًؚ-ٰٟۖ-ۭـ]")
TOKEN = re.compile(r"\w+", re.U)

def norm(t):
    t = AR_DIAC.sub("", t.casefold())
    return t.translate(str.maketrans({"أ": "ا", "إ": "ا", "آ": "ا", "ٱ": "ا", "ى": "ي", "ة": "ه", "ؤ": "و", "ئ": "ي"}))

AR_PRE = ("وال", "بال", "كال", "فال", "لل", "ال", "و", "ف", "ب")
AR_SUF = ("هما", "ها", "ات", "ان", "ون", "ين", "يه", "ه", "ي")

def ar_stem(w):
    """Light Arabic stemming (prefix and suffix stripping only), applied to queries and text alike."""
    for p in AR_PRE:
        if w.startswith(p) and len(w) - len(p) >= 3: w = w[len(p):]; break
    for s in AR_SUF:
        if w.endswith(s) and len(w) - len(s) >= 3: w = w[:-len(s)]; break
    return w

def tokens(t):
    out = []
    for w in TOKEN.findall(norm(t)):
        if w in STOP or len(w) < 2: continue
        if w.isascii():
            if len(w) > 4 and w.endswith("s") and not w.endswith("ss"): w = w[:-1]
        elif "\u0600" <= w[0] <= "\u06ff":
            w = ar_stem(w)
        out.append(w)
    return out

def load(root, source=None):
    """[(stem, anchor, section_title, source_id, text)] for every anchored paragraph."""
    out = []
    for rel, stem in iter_text(root):
        fm, body = parse_frontmatter(open(os.path.join(root, rel), encoding="utf-8").read())
        if fm.get("type") != "text" or (source and fm.get("source_id") != source): continue
        title = str(fm.get("title", stem)).strip('"')
        for line in body.split("\n"):
            m = ANCHOR.search(line)
            if m: out.append((stem, m.group(1), title, fm.get("source_id", ""), line[:m.start()].strip()))
    return out

def search(paras, q, k):
    qt = tokens(q)
    if not qt: return []
    docs = [tokens(p[4]) for p in paras]
    N = len(docs); avg = sum(map(len, docs)) / max(1, N)
    df = collections.Counter(t for d in docs for t in set(d))
    idf = {t: math.log(1 + (N - df[t] + 0.5) / (df[t] + 0.5)) for t in set(qt)}
    phrase = " ".join(qt)
    scored = []
    for i, d in enumerate(docs):
        if not d: continue
        tf = collections.Counter(d); s = 0.0
        for t in set(qt):
            if tf[t]: s += idf[t] * tf[t] * 2.2 / (tf[t] + 1.2 * (0.25 + 0.75 * len(d) / avg))
        if s and len(qt) > 1 and phrase in " ".join(d): s *= 1.5
        if s and len(d) < 12: s *= 0.6            # headings-as-paragraphs and captions should not win
        if s: scored.append((s, i))
    return sorted(scored, reverse=True)[:k]

def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("brain"); ap.add_argument("query", nargs="?")
    ap.add_argument("--source"); ap.add_argument("-k", type=int, default=8)
    ap.add_argument("--context", type=int, default=0, help="paragraphs of context either side")
    ap.add_argument("--get", help="<section-file>#^pNNNN (or just <section-file>) to print")
    ap.add_argument("--json", action="store_true"); ap.add_argument("--stats", action="store_true")
    ap.add_argument("--chars", type=int, default=600, help="max characters per hit in search output")
    a = ap.parse_args()
    try: sys.stdout.reconfigure(encoding="utf-8")
    except Exception: pass
    paras = load(a.brain, a.source)
    if not paras: sys.exit("No full text in this brain (text/ is empty).")
    if a.stats:
        man = load_manifest(a.brain)
        for sid, s in sorted(man.items()):
            print(f"{sid:<32} {s['words']:>8} words {s['sections']:>3} sections {s['paras']:>6} passages  {s['rights']}")
        print(f"total: {len(paras)} passages, {sum(len(p[4].split()) for p in paras)} words"); return
    if a.get:
        stem, _, anc = a.get.strip("[]").partition("#")
        anc = anc.lstrip("^")
        idx = [i for i, p in enumerate(paras) if p[0] == stem and (not anc or p[1] == anc)]
        if not idx: sys.exit(f"Not found: {a.get}")
        lo, hi = (max(0, idx[0] - a.context), min(len(paras), idx[0] + a.context + 1)) if anc else (idx[0], idx[-1] + 1)
        for p in paras[lo:hi]:
            if p[0] == stem or anc: print(f"{p[4]}  [[{p[0]}#^{p[1]}]]\n")
        return
    if not a.query: ap.error("give a query, --get or --stats")
    hits = search(paras, a.query, a.k)
    if a.json:
        print(json.dumps([{"score": round(s, 3), "cite": f"[[{paras[i][0]}#^{paras[i][1]}]]", "source": paras[i][3],
                           "section": paras[i][2], "text": paras[i][4]} for s, i in hits], ensure_ascii=False, indent=1)); return
    if not hits: print("No matching passages."); return
    for s, i in hits:
        stem, anc, title, sid, _ = paras[i]
        print(f"[[{stem}#^{anc}]]  ({sid} / {title})  score {s:.2f}")
        for j in range(max(0, i - a.context), min(len(paras), i + a.context + 1)):
            if paras[j][0] != stem: continue
            t = paras[j][4]
            print(("  > " if j == i else "    ") + (t if len(t) <= a.chars else t[:a.chars] + " ..."))
        print()

if __name__ == "__main__": main()
