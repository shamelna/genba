#!/usr/bin/env python3
"""Regenerate graph files + map and audit the brain.
Usage: build_graph.py <brain> [--strict] [--coverage] [--max-mermaid 40] [--max-canvas 120]
Writes graph/edges.md, graph/edges.csv, graph/overview.md (Mermaid), graph/overview.canvas
(JSON Canvas, opens in Obsidian), graph/learning-path.md (when prerequisite edges exist)
and the AUTO block of 00_MAP.md. With a full-text layer (text/) it also checks passage links
([[file#^p0412]]), how much of each source the nodes cite, and nodes that copy long runs of text.
Exit code 1 with --strict if broken links, duplicates or secret-like text are found."""
import argparse, collections, csv, io, json, math, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from brainlib import ANCHOR, WIKI, WIKI_FULL, as_list, iter_nodes, iter_text, load_manifest, parse_edges, parse_frontmatter, strip_code

SECRET = re.compile(r"(sk-[A-Za-z0-9]{20,}|AKIA[0-9A-Z]{16}|ghp_[A-Za-z0-9]{30,}|xox[baprs]-[A-Za-z0-9-]{10,}|"
                    r"(?i:password|passwd|secret|api[_ -]?key|token)\s*[:=]\s*['\"]?[A-Za-z0-9_\-\.]{12,})")

# Edges that order learning. BEFORE: subject comes first. AFTER: object comes first.
BEFORE = {"is_prerequisite_for", "prerequisite_for", "comes_before", "leads_to", "unlocks"}
AFTER = {"requires", "builds_on", "depends_on", "has_prerequisite", "comes_after", "follows_lesson"}


def learning_path(nodes, titles, edges):
    """Topological order (Kahn) over prerequisite-type edges. Returns (levels, cycle_nodes)."""
    succ, indeg, touched = collections.defaultdict(set), collections.Counter(), set()
    for s, v, t in edges:
        if v in BEFORE: a, b = s, t
        elif v in AFTER: a, b = t, s
        else: continue
        if b not in succ[a]:
            succ[a].add(b); indeg[b] += 1
        touched |= {a, b}
    if not touched: return [], []
    level = sorted(n for n in touched if indeg[n] == 0)
    levels, seen = [], set()
    while level:
        levels.append(level); seen |= set(level); nxt = set()
        for n in level:
            for m in succ[n]:
                indeg[m] -= 1
                if indeg[m] == 0: nxt.add(m)
        level = sorted(nxt)
    return levels, sorted(touched - seen)


def write_canvas(path, nodes, titles, types, good, limit):
    """JSON Canvas 1.0 (jsoncanvas.org): file nodes on rings by degree, labelled edges."""
    deg = collections.Counter()
    for s, _, t in good: deg[s] += 1; deg[t] += 1
    keep = [n for n, _ in deg.most_common(limit)]
    keep_set = set(keep)
    W, H, out_nodes = 320, 90, []
    ring, idx, placed = 0, 0, 0
    for n in keep:
        cap = 1 if ring == 0 else 8 * ring
        if idx >= cap: ring += 1; idx = 0; cap = 8 * ring
        ang = 2 * math.pi * idx / cap
        r = ring * 420
        out_nodes.append({"id": n, "type": "file", "file": nodes[n].replace(os.sep, "/"),
                          "x": int(r * math.cos(ang)) - W // 2, "y": int(r * math.sin(ang)) - H // 2,
                          "width": W, "height": H})
        idx += 1; placed += 1
    out_edges = [{"id": f"e{i}", "fromNode": s, "toNode": t, "label": v.replace("_", " ")}
                 for i, (s, v, t) in enumerate(good) if s in keep_set and t in keep_set and s != t]
    with open(path, "w", encoding="utf-8") as f:
        json.dump({"nodes": out_nodes, "edges": out_edges}, f, indent=1)
    return placed, len(out_edges)


def shingles(words, n=12):
    return [hash(" ".join(words[i:i + n])) for i in range(max(0, len(words) - n + 1))]

WORD = re.compile(r"\w+", re.U)


def text_layer(root):
    """{stem: (relpath, source_id, set(anchors), type)} for the full-text layer."""
    out = {}
    for rel, stem in iter_text(root):
        fm, body = parse_frontmatter(open(os.path.join(root, rel), encoding="utf-8").read())
        out[stem] = (rel, fm.get("source_id", ""), set(ANCHOR.findall(body)), fm.get("type", ""))
    return out


def copied_runs(root, nodes, text, min_run=14):
    """Nodes sharing a run of >= min_run consecutive 12-word shingles (about 25 words) with the full text."""
    node_sh = {}
    for stem, p in nodes.items():
        _, body = parse_frontmatter(open(os.path.join(root, p), encoding="utf-8").read())
        node_sh[stem] = shingles([w.lower() for w in WORD.findall(strip_code(body))])
    wanted = {h for v in node_sh.values() for h in v}
    found = set()
    for stem, (rel, *_rest) in text.items():
        body = ANCHOR.sub("", open(os.path.join(root, rel), encoding="utf-8").read())
        found.update(h for h in shingles([w.lower() for w in WORD.findall(body)]) if h in wanted)
    out = []
    for stem, sh in node_sh.items():
        run = best = 0
        for h in sh:
            run = run + 1 if h in found else 0; best = max(best, run)
        if best >= min_run: out.append((stem, best + 11))
    return out


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("brain"); ap.add_argument("--strict", action="store_true")
    ap.add_argument("--max-mermaid", type=int, default=40)
    ap.add_argument("--max-canvas", type=int, default=120)
    ap.add_argument("--coverage", action="store_true", help="list every full-text section no node cites"); a = ap.parse_args()
    root = a.brain
    nodes, titles, types, edges, words, aliases = {}, {}, {}, [], {}, {}
    findings = collections.defaultdict(list)
    stems = collections.Counter()
    for p, stem in iter_nodes(root):
        stems[stem] += 1
        text = open(os.path.join(root, p), encoding="utf-8").read()
        fm, body = parse_frontmatter(text)
        typ = str(fm.get("type", "") or "")
        nodes[stem] = p; titles[stem] = str(fm.get("title", stem) or stem); types[stem] = typ
        for al in as_list(fm.get("aliases")):
            aliases.setdefault(al.strip().lower(), stem)
        words[stem] = len(strip_code(body).split())
        if not typ or not fm.get("title"): findings["Missing frontmatter (type/title)"].append(p)
        if typ not in ("meta", "map", "graph") and not fm.get("source"):
            findings["Missing source (provenance)"].append(p)
        if SECRET.search(text): findings["Secret-like text"].append(p)
        es = parse_edges(body)
        if not es and typ not in ("meta", "map"): findings["Dead end (no Connects to)"].append(p)
        for v, t in es: edges.append((stem, v, t))
        if words[stem] < 40 and typ not in ("meta",): findings["Thin node (<40 words)"].append(p)
        if words[stem] > 700 and typ not in ("meta", "source"): findings["Bloated node (>700 words)"].append(p)
    for s, c in stems.items():
        if c > 1: findings["Duplicate name"].append(s)
    # links resolve case-insensitively, as in Obsidian and on Windows
    low = {}
    for s_ in nodes: low.setdefault(s_.lower(), s_)
    resolve = lambda t: nodes.get(t) and t or low.get(t.strip().lower())
    edges = [(s_, v, resolve(t) or t) for s_, v, t in edges]
    # full-text layer: links into text/ resolve by file stem, and ^p anchors must exist
    text = text_layer(root); manifest = load_manifest(root)
    tlow = {k.lower(): k for k in text}
    cited = collections.Counter(); cites_by_source = collections.Counter(); text_fm = set()
    for stem in text:
        if stem in nodes: findings["Duplicate name"].append(f"{stem} (node and full-text file)")
    # every link written anywhere in a node counts (not just Connects to)
    inbound = collections.Counter()
    for p, stem in iter_nodes(root):
        raw_text = open(os.path.join(root, p), encoding="utf-8").read()
        fm_, _ = parse_frontmatter(raw_text)
        if fm_.get("text"): text_fm.add(str(fm_.get("text")).strip().strip("/").split("/")[-1])
        body = strip_code(raw_text)
        for t, anc in WIKI_FULL.findall(body):
            t = t.strip()
            if not resolve(t) and t.lower() in tlow:
                ts = tlow[t.lower()]
                if anc.startswith("^") and anc[1:] not in text[ts][2]:
                    findings["Broken passage link"].append(f"{p} -> [[{t}#{anc}]]")
                else:
                    cited[ts] += 1; cites_by_source[text[ts][1]] += 1
                continue
            if resolve(t):
                if resolve(t) != stem: inbound[resolve(t)] += 1
            elif t.lower() in aliases:
                findings["Link uses an alias, not the slug"].append(f"{p} -> [[{t}]] (use [[{aliases[t.lower()]}|{t}]])")
            else:
                findings["Broken link"].append(f"{p} -> [[{t}]]")
    mp = os.path.join(root, "00_MAP.md")
    if os.path.exists(mp):
        hand = re.sub(r"<!-- AUTO:START -->.*?<!-- AUTO:END -->", "", open(mp, encoding="utf-8").read(), flags=re.S)
        for t in WIKI.findall(strip_code(hand)):   # only hand-written map links count; the auto block lists everything
            if resolve(t): inbound[resolve(t)] += 1
    for stem in nodes:
        if inbound[stem] == 0 and types[stem] != "meta": findings["Orphan (nothing links here)"].append(nodes[stem])
    if text:
        for sid in manifest:
            if sid not in text_fm and f"{sid}-contents" not in cited and cites_by_source[sid] == 0:
                findings["Full text no node points to (add a source node with text: text/<id>)"].append(sid)
        for stem, n in copied_runs(root, nodes, text):
            findings["Node copies full text verbatim (cite the passage instead)"].append(f"{nodes[stem]} (~{n}-word run)")
        sections = [s_ for s_, v in text.items() if v[3] == "text"]
        uncited = sorted(s_ for s_ in sections if not cited[s_])
        if a.coverage and uncited: findings["Full-text section no node cites (info)"].extend(uncited)
    good = [(s, v, t) for s, v, t in edges if t in nodes]
    gdir = os.path.join(root, "graph"); os.makedirs(gdir, exist_ok=True)
    buf = io.StringIO(); w = csv.writer(buf, lineterminator="\n"); w.writerow(["subject", "verb", "object"]); w.writerows(good)
    with open(os.path.join(gdir, "edges.csv"), "w", encoding="utf-8", newline="") as f: f.write(buf.getvalue())
    with open(os.path.join(gdir, "edges.md"), "w", encoding="utf-8") as f:
        f.write("---\ntype: graph\ntitle: Edge list\n---\n\n# Edge list\n\nGenerated by `build_graph.py` from each node's \"Connects to\" section. Do not edit by hand.\n\n| Subject | Verb | Object |\n|---|---|---|\n")
        for s, v, t in sorted(good): f.write(f"| [[{s}]] | {v} | [[{t}]] |\n")
    deg = collections.Counter()
    for s, v, t in good: deg[s] += 1; deg[t] += 1
    top = sorted(good, key=lambda e: -(deg[e[0]] + deg[e[2]]))[:a.max_mermaid]
    mid = lambda s: re.sub(r"\W", "_", s)
    lab = lambda s: titles[s][:38].replace('"', "'")
    with open(os.path.join(gdir, "overview.md"), "w", encoding="utf-8") as f:
        f.write("---\ntype: graph\ntitle: Graph overview\n---\n\n# Graph overview\n\nThe most-connected relationships (top %d). Full list in [[edges]]. In Obsidian, open `overview.canvas` for a draggable version.\n\n```mermaid\ngraph LR\n" % len(top))
        for s, v, t in top: f.write(f'  {mid(s)}["{lab(s)}"] -->|{v}| {mid(t)}["{lab(t)}"]\n')
        f.write("```\n")
    cn, ce = write_canvas(os.path.join(gdir, "overview.canvas"), nodes, titles, types, good, a.max_canvas)
    levels, cyc = learning_path(nodes, titles, good)
    lp = os.path.join(gdir, "learning-path.md")
    if levels or cyc:
        with open(lp, "w", encoding="utf-8") as f:
            f.write("---\ntype: graph\ntitle: Learning path\n---\n\n# Learning path\n\n"
                    "Generated from prerequisite edges (`is prerequisite for`, `requires`, `builds on`, `depends on`). "
                    "Learn each step before the next; items in one step can go in any order.\n\n")
            for i, lv in enumerate(levels, 1):
                f.write(f"{i}. " + " · ".join(f"[[{n}]]" for n in lv) + "\n")
            if cyc:
                f.write("\n**Circular prerequisites (fix these):** " + ", ".join(f"[[{n}]]" for n in cyc) + "\n")
        if cyc: findings["Circular prerequisite"].extend(cyc)
    elif os.path.exists(lp):
        os.remove(lp)
    # map auto block
    order = ["workflow", "rule", "project", "decision", "org", "person", "concept", "source", "tool", "product", "asset", "series", "event", "ops", "meta"]
    by = collections.defaultdict(list)
    for s in nodes: by[types[s] or "untyped"].append(s)
    block = ["<!-- AUTO:START -->", "## All nodes", ""]
    for t in order + sorted(set(by) - set(order)):
        if t in by:
            block.append(f"### {t}")
            block += [f"- [[{s}]]: {titles[s]}" for s in sorted(by[t])]
            block.append("")
    if manifest:
        block.append("### full text")
        block += [f"- [[{sid}-contents]]: {m['title']} ({m['words']:,} words, {m['sections']} sections, rights: {m['rights']})"
                  for sid, m in sorted(manifest.items())]
        block += ["", "Search all of it: `python tools/search_text.py . \"query\"`", ""]
    block += ["Graph: [[edges]] · [[overview]]" + (" · [[learning-path]]" if levels else ""), "<!-- AUTO:END -->"]
    if os.path.exists(mp):
        m = open(mp, encoding="utf-8").read()
        new = "\n".join(block)
        m = re.sub(r"<!-- AUTO:START -->.*?<!-- AUTO:END -->", lambda _: new, m, flags=re.S) if "<!-- AUTO:START -->" in m else m + "\n" + new + "\n"
        open(mp, "w", encoding="utf-8").write(m)
    print(f"nodes: {len(nodes)}  edges: {len(good)}  distinct verbs: {len({v for _, v, _ in good})}  "
          f"canvas: {cn} nodes/{ce} edges" + (f"  learning path: {len(levels)} steps" if levels else ""))
    if text:
        secs = [s_ for s_, v in text.items() if v[3] == "text"]
        n_cited = sum(1 for s_ in secs if cited[s_])
        print(f"full text: {len(manifest)} sources, {len(secs)} sections, {sum(m['words'] for m in manifest.values()):,} words; "
              f"{sum(cited.values())} links into text/; sections cited by a node: {n_cited}/{len(secs)}"
              + ("" if a.coverage else "  (--coverage lists the rest)"))
    hard = {"Broken link", "Broken passage link", "Duplicate name", "Secret-like text"}
    clean = True
    for k, v in findings.items():
        if not k.endswith("(info)"): clean = False
        print(f"\n[{k}] {len(v)}")
        for x in v[:25]: print("  -", x)
        if len(v) > 25: print(f"  ... {len(v)-25} more")
    if clean: print("audit: clean")
    if a.strict and any(k in hard for k in findings): sys.exit(1)


if __name__ == "__main__": main()
