#!/usr/bin/env python3
"""Zip a brain.  Usage: package_brain.py <brain> --out brain.zip [--exclude-ops] [--exclude-raw]"""
import argparse, os, zipfile, sys
ap = argparse.ArgumentParser(); ap.add_argument("brain"); ap.add_argument("--out", required=True)
ap.add_argument("--exclude-ops", action="store_true", help="omit ops/ and projects/ (internal IDs, negotiations)")
ap.add_argument("--exclude-raw", action="store_true", help="omit raw/ originals")
a = ap.parse_args()
root = os.path.abspath(a.brain); base = os.path.basename(root)
skip = {"ops", "projects"} if a.exclude_ops else set()
if a.exclude_raw: skip.add("raw")
os.makedirs(os.path.dirname(os.path.abspath(a.out)) or ".", exist_ok=True)
n = 0
with zipfile.ZipFile(a.out, "w", zipfile.ZIP_DEFLATED) as z:
    for dp, dns, fns in os.walk(root):
        rel = os.path.relpath(dp, root)
        if rel != "." and rel.split(os.sep)[0] in skip: dns[:] = []; continue
        dns[:] = [d for d in dns if not d.startswith(".")]
        for f in fns:
            if f == ".gitkeep": continue
            z.write(os.path.join(dp, f), os.path.join(base, rel if rel != "." else "", f)); n += 1
print(f"{n} files -> {a.out} ({os.path.getsize(a.out)//1024} KB)")
