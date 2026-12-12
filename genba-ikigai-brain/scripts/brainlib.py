"""Shared helpers for the second-brain scripts (stdlib only)."""
import os, re

SKIP_TOP = {"raw", "text", "graph", "tools", ".git", ".obsidian", "node_modules"}   # not treated as nodes
TEXT_DIR = "text"                     # full-text layer: text/<source-id>/<source-id>-sNN-<slug>.md
ANCHOR = re.compile(r"[ \t]\^(p\d+)[ \t]*$", re.M)     # Obsidian block id at the end of a paragraph
WIKI_FULL = re.compile(r"\[\[([^\]\|#]+)(?:#([^\]\|]*))?(?:\|[^\]]*)?\]\]")   # (target, anchor-or-heading)
SKIP_FILES = {"README.md", "AGENT_INSTRUCTIONS.md", "00_MAP.md"}
TYPE_DIRS = {
    "person": "nodes/people", "org": "nodes/orgs", "concept": "nodes/concepts",
    "source": "nodes/sources", "tool": "nodes/tools", "product": "nodes/products",
    "asset": "nodes/assets", "series": "nodes/series", "event": "nodes/events",
    "workflow": "workflows", "rule": "rules", "project": "projects",
    "decision": "decisions", "ops": "ops", "meta": "meta",
}
WIKI = re.compile(r"\[\[([^\]\|#]+)(?:#[^\]\|]*)?(?:\|[^\]]*)?\]\]")
FENCE = re.compile(r"```.*?```", re.S)

def slugify(s):
    s = re.sub(r"[^\w\s-]", "", s.lower()).strip()
    return re.sub(r"[\s_]+", "-", s)

def parse_frontmatter(text):
    """Minimal YAML-ish frontmatter reader (stdlib only). Scalars stay strings; 'key: [a, b]'
    and block lists ('key:' then '  - a') become lists. Handles a BOM and CRLF files."""
    text = text.lstrip("\ufeff").replace("\r\n", "\n")
    m = re.match(r"^---\n(.*?)\n---[ \t]*(?:\n|\Z)", text, re.S)
    fm, last = {}, None
    if m:
        for line in m.group(1).splitlines():
            s = line.strip()
            if last and s.startswith("- ") and line[:1] in (" ", "-"):
                if not isinstance(fm.get(last), list): fm[last] = []
                fm[last].append(s[2:].strip().strip("'\""))
                continue
            if ":" in line and not line.startswith(" "):
                k, v = line.split(":", 1)
                k, v = k.strip(), v.split(" #")[0].strip()
                if v.startswith("[") and v.endswith("]"):
                    v = [x.strip().strip("'\"") for x in v[1:-1].split(",") if x.strip()]
                fm[k], last = v, k
        text = text[m.end():]
    return fm, text

def as_list(v):
    if isinstance(v, list): return v
    return [v] if v else []

def strip_code(text):
    return FENCE.sub("", text)

def ignored_tops(root):
    """Top-level folders excluded from the graph: defaults plus names listed in <root>/.brainignore."""
    extra = set()
    p = os.path.join(root, ".brainignore")
    if os.path.exists(p):
        extra = {l.strip().strip("/") for l in open(p, encoding="utf-8") if l.strip() and not l.startswith("#")}
    return SKIP_TOP | extra

def iter_nodes(root):
    """Yield (relpath, stem) for every markdown node in the brain."""
    skip = ignored_tops(root)
    for dp, dns, fns in os.walk(root):
        rel = os.path.relpath(dp, root)
        top = rel.split(os.sep)[0]
        if top in skip:
            dns[:] = []
            continue
        dns[:] = [d for d in dns if not d.startswith(".") and d != "templates"]
        for f in fns:
            if f.endswith(".md") and f not in SKIP_FILES:
                p = os.path.normpath(os.path.join(rel, f))
                yield p, os.path.splitext(f)[0]

def iter_text(root):
    """Yield (relpath, stem) for every markdown file in the full-text layer (text/)."""
    base = os.path.join(root, TEXT_DIR)
    if not os.path.isdir(base):
        return
    for dp, dns, fns in os.walk(base):
        dns[:] = sorted(d for d in dns if not d.startswith("."))
        for f in sorted(fns):
            if f.endswith(".md"):
                yield os.path.relpath(os.path.join(dp, f), root), os.path.splitext(f)[0]

def load_manifest(root):
    """text/MANIFEST.json as a dict {source_id: entry}; empty when the brain has no full text."""
    import json
    p = os.path.join(root, TEXT_DIR, "MANIFEST.json")
    if not os.path.exists(p):
        return {}
    data = json.load(open(p, encoding="utf-8"))
    return {s["id"]: s for s in data.get("sources", [])}

def connects_section(body):
    m = re.search(r"^##\s+Connects to\s*\n(.*?)(?=^##\s|\Z)", body, re.S | re.M)
    return m.group(1) if m else ""

def parse_edges(body):
    """Return [(verb, target)] from the 'Connects to' bullets.
    Verb = first **bold** phrase on the line. With no bold, infer it from the words before the first link
    ('Governed by [[x]]' -> governed_by); if there are none, fall back to related_to."""
    edges = []
    for line in connects_section(strip_code(body)).splitlines():
        if not line.strip().startswith(("-", "*")):
            continue
        vm = re.search(r"\*\*(.+?)\*\*", line)
        if vm:
            verb = vm.group(1)
            tail = line[vm.end():]
        else:
            first = WIKI.search(line)
            head = line[:first.start()] if first else line
            words = [w for w in re.findall(r"[A-Za-z]+", head) if w.lower() not in ("this", "the", "a", "an")]
            verb = " ".join(words[-3:]) if words else "related to"
            tail = line
        verb = re.sub(r"[^a-z0-9]+", "_", verb.lower()).strip("_") or "related_to"
        for t in WIKI.findall(tail):
            edges.append((verb, t.strip()))
    return edges
