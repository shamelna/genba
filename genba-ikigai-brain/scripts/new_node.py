#!/usr/bin/env python3
"""Create a node.  Usage: new_node.py <brain> <type> "Title" [--source "file §"] [--link "verb:target" ...] [--body "text"]"""
import argparse, os, sys, datetime
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from brainlib import TYPE_DIRS, slugify

ap = argparse.ArgumentParser()
ap.add_argument("brain"); ap.add_argument("type", choices=sorted(TYPE_DIRS)); ap.add_argument("title")
ap.add_argument("--source", default="user statement"); ap.add_argument("--body", default="TODO: one-paragraph definition.")
ap.add_argument("--link", action="append", default=[], help="verb:target-slug (repeatable)")
a = ap.parse_args()
slug = slugify(a.title)
d = os.path.join(a.brain, TYPE_DIRS[a.type]); os.makedirs(d, exist_ok=True)
path = os.path.join(d, slug + ".md")
if os.path.exists(path): sys.exit(f"{path} exists; edit it instead")
links = "\n".join(f"- This **{v.replace('_',' ')}** [[{t}]]" for v, t in (l.split(":", 1) for l in a.link)) or "- This **relates to** [[CHANGE-ME]]"
open(path, "w", encoding="utf-8").write(
    f"---\ntype: {a.type}\ntitle: {a.title}\nsource: {a.source}\nstatus: current\nupdated: {datetime.date.today().isoformat()}\n---\n\n# {a.title}\n\n{a.body}\n\n## Connects to\n{links}\n")
print(path)
