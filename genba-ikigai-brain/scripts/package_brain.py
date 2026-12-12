#!/usr/bin/env python3
"""Zip a brain.
  package_brain.py <brain> --out brain.zip [--exclude-ops] [--exclude-raw]
                   [--text include|exclude|separate] [--originals all|text-only|none]

--text separate     writes brain.zip (map, nodes, tools) and brain-fulltext.zip (text/ only). Both unzip
                    into the same folder, so loading the full text later is just unzipping the second file.
--originals text-only  drops files in raw/ whose full text is already in text/ (matched by SHA-256 in
                    text/MANIFEST.json; the hash stays, so the original can be re-matched later). The
                    usual big saving: a PDF is often 5-20x the size of its extracted text.
Compression is DEFLATE level 9 (opens everywhere, including Windows Explorer). Prints a size breakdown.
"""
import argparse, collections, hashlib, json, os, zipfile

ap = argparse.ArgumentParser(); ap.add_argument("brain"); ap.add_argument("--out", required=True)
ap.add_argument("--exclude-ops", action="store_true", help="omit ops/ and projects/ (internal IDs, negotiations)")
ap.add_argument("--exclude-raw", action="store_true", help="omit raw/ originals (same as --originals none)")
ap.add_argument("--text", choices=("include", "exclude", "separate"), default="include")
ap.add_argument("--originals", choices=("all", "text-only", "none"), default="all")
a = ap.parse_args()
root = os.path.abspath(a.brain); base = os.path.basename(root)
skip = {"ops", "projects"} if a.exclude_ops else set()
if a.exclude_raw or a.originals == "none": skip.add("raw")
if a.text != "include": skip.add("text")
out_abs = os.path.abspath(a.out)
os.makedirs(os.path.dirname(out_abs) or ".", exist_ok=True)

covered = set()
mp = os.path.join(root, "text", "MANIFEST.json")
manifest = json.load(open(mp, encoding="utf-8")).get("sources", []) if os.path.exists(mp) else []
if a.originals == "text-only":
    covered = {s["sha256"] for s in manifest}
rights = {s["rights"] for s in manifest}

def sha(p):
    h = hashlib.sha256()
    with open(p, "rb") as f:
        for b in iter(lambda: f.read(1 << 20), b""): h.update(b)
    return h.hexdigest()

def walk(only=None):
    for dp, dns, fns in os.walk(root):
        rel = os.path.relpath(dp, root)
        top = rel.split(os.sep)[0] if rel != "." else ""
        if only is not None and rel != "." and top != only: dns[:] = []; continue
        if only is None and top in skip: dns[:] = []; continue
        dns[:] = [d for d in dns if not d.startswith(".") and d != "__pycache__"]
        if only is not None and rel == ".": continue
        for f in fns:
            p = os.path.join(dp, f)
            if f == ".gitkeep" or f.endswith(".zip") or os.path.abspath(p) in (out_abs, sep_abs): continue   # never zip the zip
            if top == "raw" and covered and sha(p) in covered: dropped.append((os.path.relpath(p, root), os.path.getsize(p))); continue
            yield p, os.path.join(base, rel if rel != "." else "", f), top or "(root)"

def write(path, files):
    sizes = collections.Counter(); raw = collections.Counter(); n = 0
    with zipfile.ZipFile(path, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as z:
        for src, arc, top in files:
            z.write(src, arc); n += 1
    with zipfile.ZipFile(path) as z:
        for i in z.infolist():
            parts = i.filename.split("/"); top = parts[1] if len(parts) > 2 else "(root)"
            sizes[top] += i.compress_size; raw[top] += i.file_size
    print(f"{n} files -> {path} ({os.path.getsize(path) // 1024} KB)")
    for top, c in sizes.most_common():
        print(f"   {top:<12} {c // 1024:>7} KB zipped  ({raw[top] // 1024} KB unzipped)")

dropped = []
sep_abs = os.path.abspath(os.path.splitext(a.out)[0] + "-fulltext.zip") if a.text == "separate" else None
write(a.out, list(walk()))
if a.text == "separate":
    write(sep_abs, list(walk(only="text")))
if dropped:
    print(f"left out {len(dropped)} originals already in text/ ({sum(s for _, s in dropped) // 1024} KB): "
          + ", ".join(p for p, _ in dropped[:6]) + (" ..." if len(dropped) > 6 else ""))
if rights & {"personal", "licensed", "third-party"} and a.text != "exclude":
    print("reminder: this zip carries full text marked " + "/".join(sorted(rights & {"personal", "licensed", "third-party"}))
          + ". Keep it private; never publish it or commit it to a public repo.")
