#!/usr/bin/env python3
"""Add a source's full text to a brain's text layer (stdlib only; pdftotext or pypdf for PDFs).

  python ingest_text.py <brain> <file> --id toyota-way --title "The Toyota Way" --author "Jeffrey Liker" --rights personal
  python ingest_text.py <brain> lecture.en.json3 --id londoniyyah-29 --title "Part 29" --kind transcript --url https://youtu.be/VIDEO
  python ingest_text.py <brain> --list

Writes text/<id>/<id>-sNN-<slug>.md (one file per section, 600-3,500 words by default), one
text/<id>/<id>-contents.md (table of sections with blank Summary / Key terms columns for the agent
to fill), and updates text/MANIFEST.json. Every paragraph ends with an Obsidian block id (^p0001),
so nodes cite [[<id>-s04-<slug>#^p0412]] instead of copying text.

Formats: .txt .md .pdf .epub .docx .html/.htm, transcripts .vtt .srt .json3 (YouTube captions).
Cleaning: running headers/footers, bare page numbers, line-wrap hyphenation, wrapped lines,
ligatures, repeated boilerplate paragraphs, whitespace. Meaning is never rewritten.
Re-ingesting the same text gives the same ids; Summary / Key terms already written are kept
(matched by section title). --rights is recorded and read by downstream indexers.
"""
import argparse, collections, datetime, hashlib, html.parser, json, os, re, shutil, subprocess, sys, unicodedata, zipfile
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from brainlib import ANCHOR, TEXT_DIR, WIKI_FULL, iter_nodes, slugify

RIGHTS = ("personal", "owned", "licensed", "public-domain", "open", "third-party")
BLOCK_TAGS = {"p", "div", "br", "li", "tr", "blockquote", "section", "article", "pre", "dd", "dt", "td", "th", "figcaption"}
HEAD_TAGS = {"h1": 1, "h2": 2, "h3": 3, "h4": 3}
HEAD_RE = re.compile(r"^(chapter|part|section|book|appendix|introduction|preface|foreword|conclusion|epilogue|prologue)\b"
                     r"|^(الفصل|الباب|المبحث|المطلب|الجزء|المقدمة|مقدمة|الخاتمة|خاتمة)\b", re.I)
NUM_HEAD_RE = re.compile(r"^(\d{1,2}(\.\d{1,2}){0,2}|[IVXLC]{1,6})[.)]?\s+\S")
PAGE_NO = re.compile(r"^\s*(page\s+)?(\d{1,4}|[ivxlcdm]{1,7})\s*$", re.I)
LIGS = {"ﬀ": "ff", "ﬁ": "fi", "ﬂ": "fl", "ﬃ": "ffi", "ﬄ": "ffl", "ﬅ": "st", "ﬆ": "st"}


# ---------------------------------------------------------------- extraction -> blocks [(kind, text)]
class _HTML(html.parser.HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True); self.blocks, self.buf, self.head, self.skip = [], [], None, 0
    def _flush(self):
        t = re.sub(r"\s+", " ", "".join(self.buf)).strip(); self.buf = []
        if t: self.blocks.append((f"h{self.head}" if self.head else "p", t))
    def handle_starttag(self, tag, attrs):
        if tag in ("script", "style", "head", "nav"): self.skip += 1
        if tag in HEAD_TAGS: self._flush(); self.head = HEAD_TAGS[tag]
        elif tag in BLOCK_TAGS: self._flush()
    def handle_endtag(self, tag):
        if tag in ("script", "style", "head", "nav"): self.skip = max(0, self.skip - 1)
        if tag in HEAD_TAGS: self._flush(); self.head = None
        elif tag in BLOCK_TAGS: self._flush()
    def handle_data(self, d):
        if not self.skip: self.buf.append(d)
    def close(self):
        super().close(); self._flush(); return self.blocks

def html_blocks(markup):
    p = _HTML(); p.feed(markup); return p.close()

def epub_blocks(path):
    z = zipfile.ZipFile(path)
    opf = re.search(r'full-path="([^"]+)"', z.read("META-INF/container.xml").decode("utf-8", "replace")).group(1)
    base = os.path.dirname(opf); o = z.read(opf).decode("utf-8", "replace")
    items = {m.group(1): m.group(2) for m in re.finditer(r'<item\b[^>]*\bid="([^"]+)"[^>]*\bhref="([^"]+)"', o)}
    items.update({m.group(2): m.group(1) for m in re.finditer(r'<item\b[^>]*\bhref="([^"]+)"[^>]*\bid="([^"]+)"', o)})
    out = []
    for idref in re.findall(r'<itemref\b[^>]*\bidref="([^"]+)"', o):
        href = items.get(idref)
        if not href: continue
        name = os.path.normpath(os.path.join(base, href)).replace(os.sep, "/")
        try: out += html_blocks(z.read(name).decode("utf-8", "replace"))
        except KeyError: pass
    return out

def docx_blocks(path):
    x = zipfile.ZipFile(path).read("word/document.xml").decode("utf-8", "replace")
    out = []
    for p in re.findall(r"<w:p[ >].*?</w:p>", x, re.S):
        t = "".join(re.findall(r"<w:t[^>]*>(.*?)</w:t>", p, re.S))
        t = html.unescape(re.sub(r"\s+", " ", t)).strip()
        if not t: continue
        m = re.search(r'<w:pStyle w:val="(?:Heading|heading|Title)(\d?)"', p)
        out.append((f"h{min(int(m.group(1) or 1), 3)}", t) if m else ("p", t))
    return out

def pdf_pages(path):
    if shutil.which("pdftotext"):
        r = subprocess.run(["pdftotext", "-enc", "UTF-8", path, "-"], capture_output=True)
        if r.returncode == 0: return r.stdout.decode("utf-8", "replace").split("\f"), "pdftotext"
    try:
        import pypdf
        return [pg.extract_text() or "" for pg in pypdf.PdfReader(path).pages], "pypdf"
    except ImportError:
        sys.exit("PDF needs pdftotext (poppler) or pypdf. Or extract to .txt first (pdf skill) and ingest that.")

def strip_furniture(pages):
    """Drop running headers/footers (lines repeated at page edges) and bare page numbers."""
    norm = lambda s: re.sub(r"\d+", "#", s.strip())          # case kept: "CHAPTER 2" running head != "Chapter 2" opening
    edge, exact = collections.Counter(), collections.Counter()
    split = [p.splitlines() for p in pages]
    for lines in split:
        ls = [l for l in lines if l.strip()]
        for l in set(ls[:2] + ls[-2:]): edge[norm(l)] += 1; exact[l.strip()] += 1
    rep = {k for k, c in edge.items() if len(pages) >= 8 and c >= max(4, 0.25 * len(pages)) and len(k) < 90}
    removed, out = 0, []
    for lines in split:
        ls = [l for l in lines if l.strip()]
        edges_ = set(ls[:2] + ls[-2:])
        keep = []
        for l in lines:
            opening = exact[l.strip()] == 1 and (HEAD_RE.match(l.strip()) or NUM_HEAD_RE.match(l.strip()))
            if (l in edges_ and norm(l) in rep and not opening) or PAGE_NO.match(l): removed += 1; continue
            keep.append(l)
        out.append("\n".join(keep))
    return out, removed

def looks_like_heading(line):
    s = line.strip()
    if s.endswith(".") and len(s.split()) <= 6 and (HEAD_RE.match(s) or s.upper() == s): s = s[:-1]   # "ETYMOLOGY."
    if not s or len(s) > 80 or s.endswith((".", ",", ";", ":", "،")) or len(s.split()) > 12: return False
    if HEAD_RE.match(s) or NUM_HEAD_RE.match(s): return True
    letters = [c for c in s if c.isalpha()]
    return len(letters) >= 4 and all(c.isupper() for c in letters if c.isascii())  and any(c.isascii() for c in letters)

def text_blocks(text, detect_headings):
    """Plain or markdown text -> blocks. Blank lines separate paragraphs; wrapped lines are joined."""
    out, buf = [], []
    def flush():
        if buf:
            t = " ".join(x.strip() for x in buf); buf.clear()
            if t: out.append(("p", t))
    lines = text.split("\n")
    for i, line in enumerate(lines):
        m = re.match(r"^\s{0,3}(#{1,6})\s+(.*?)\s*#*\s*$", line)
        if m:
            flush(); out.append((f"h{min(len(m.group(1)), 3)}", m.group(2).strip())); continue
        if not line.strip(): flush(); continue
        alone = (i == 0 or not lines[i - 1].strip()) and (i + 1 >= len(lines) or not lines[i + 1].strip())
        if detect_headings and alone and looks_like_heading(line):
            flush(); out.append(("h2", line.strip())); continue
        if buf and buf[-1].rstrip().endswith("-") and line[:1].islower():
            buf[-1] = buf[-1].rstrip()[:-1] + line.strip(); continue       # exam-\nple -> example
        buf.append(line)
    flush()
    # "CHAPTER 1" followed by a one-line title ("Loomings.") -> one heading "CHAPTER 1: Loomings"
    merged = []
    for k, t in out:
        if (k == "p" and merged and merged[-1][0].startswith("h") and len(merged[-1][1].split()) <= 3
                and (HEAD_RE.match(merged[-1][1]) or NUM_HEAD_RE.match(merged[-1][1] + " x"))
                and len(t.split()) <= 8 and not t[:1].islower()):
            merged[-1] = (merged[-1][0], f"{merged[-1][1]}: {t.rstrip('.')}"); continue
        merged.append((k, t))
    return merged

def pdf_blocks(pages, detect_headings):
    """PDF text has no reliable blank lines between paragraphs. A paragraph ends at a line that is clearly
    shorter than the page measure and ends a sentence; page breaks do not end paragraphs by themselves."""
    lines = [l.rstrip() for p in pages for l in p.split("\n")]
    lens = sorted(len(l) for l in lines if len(l.strip()) > 20)
    measure = lens[len(lens) // 2] if lens else 70
    out, buf = [], []
    def flush():
        if buf:
            t = " ".join(x.strip() for x in buf); buf.clear()
            if t: out.append(("p", t))
    for l in lines:
        st = l.strip()
        if not st: continue
        strong = (HEAD_RE.match(st) or NUM_HEAD_RE.match(st)) and len(st.split()) <= 6 and len(st) < 0.6 * measure \
            and not st.endswith((",", ";"))
        if detect_headings and strong and (not buf or re.search(r"[.?!\"'”’:؟)\]]$", buf[-1].strip())):
            flush(); out.append(("h2", st.rstrip("."))); continue
        if buf and buf[-1].endswith("-") and st[:1].islower():
            buf[-1] = buf[-1][:-1] + st
        else:
            buf.append(st)
        if re.search(r"[.?!\"'”’:؟)]$", st) and len(st) < 0.8 * measure: flush()
    flush()
    return out

def fmt_ts(sec):
    sec = int(sec); h, m, s = sec // 3600, sec % 3600 // 60, sec % 60
    return f"{h}:{m:02d}:{s:02d}" if h else f"{m:02d}:{s:02d}"

def transcript_cues(path):
    ext = path.lower().rsplit(".", 1)[-1]
    raw = open(path, encoding="utf-8", errors="replace").read()
    cues = []
    if ext == "json3":
        for ev in json.loads(raw).get("events", []):
            t = "".join(s.get("utf8", "") for s in ev.get("segs") or []).replace("\n", " ").strip()
            if t: cues.append((ev.get("tStartMs", 0) / 1000, t))
    else:
        ts = re.compile(r"(\d+):(\d{2}):(\d{2})[.,](\d{3})\s*-->|(\d{2}):(\d{2})[.,](\d{3})\s*-->")
        for block in re.split(r"\n\s*\n", raw.replace("\r\n", "\n")):
            m = ts.search(block)
            if not m: continue
            sec = (int(m.group(1)) * 3600 + int(m.group(2)) * 60 + int(m.group(3))) if m.group(1) else int(m.group(5)) * 60 + int(m.group(6))
            body = [l for l in block.split("\n") if "-->" not in l and not l.strip().isdigit() and not l.startswith(("WEBVTT", "NOTE"))]
            t = re.sub(r"<[^>]+>", "", " ".join(body)).strip()
            if t: cues.append((sec, t))
    dedup, last = [], ""
    for sec, t in cues:                       # auto-captions repeat the rolling line; keep only new words
        if t == last: continue
        if last and t.startswith(last): t = t[len(last):].strip()
        last = t if t else last
        if t: dedup.append((sec, t))
    return dedup

def transcript_blocks(cues, para_seconds):
    out, buf, start = [], [], None
    for sec, t in cues:
        if start is None: start = sec
        buf.append(t)
        if sec - start >= para_seconds and re.search(r"[.?!؟]\s*$", t) or sec - start >= para_seconds * 2:
            out.append(("p", f"[{fmt_ts(start)}] " + " ".join(buf))); buf, start = [], None
    if buf: out.append(("p", f"[{fmt_ts(start)}] " + " ".join(buf)))
    return out


# ---------------------------------------------------------------- cleaning and sectioning
def clean(t):
    for k, v in LIGS.items(): t = t.replace(k, v)
    t = unicodedata.normalize("NFC", t).replace("­", "").replace("\x00", "")
    t = re.sub(r"[ \t ]+", " ", t).strip()
    return t.replace(" ^p", " ^ p")           # never let source text fake an anchor

def sectionize(blocks, min_w, max_w, fallback_title):
    secs, cur = [], None
    def new(title, level):
        return {"title": title, "level": level, "items": [], "words": 0}
    for kind, t in blocks:
        if kind.startswith("h"):
            lvl = int(kind[1])
            if cur is not None and cur.get("fallback") and cur["words"] < 50 and lvl <= 2:
                cur["title"], cur["fallback"] = t, False; continue      # a title-page line, then the first real heading
            if cur is None or (lvl <= 2 and (cur["words"] >= min_w or cur.get("cont"))) or (cur["words"] == 0 and not cur["items"]):
                if cur and cur["words"] == 0 and not cur["items"]: cur["title"] = t; continue
                cur = new(t, lvl); secs.append(cur)
            else:
                cur["items"].append(("h", t))
            continue
        if cur is None: cur = new(fallback_title, 1); cur["fallback"] = True; secs.append(cur)
        w = len(t.split())
        if cur["words"] + w > max_w and cur["words"] >= min_w:
            base = re.sub(r" \(cont\. \d+\)$", "", cur["title"]); n = sum(1 for s in secs if re.sub(r" \(cont\. \d+\)$", "", s["title"]) == base) + 1
            cur = new(f"{base} (cont. {n})", cur["level"]); cur["cont"] = True; secs.append(cur)
        cur["items"].append(("p", t)); cur["words"] += w
    merged = []
    for s in secs:
        if s.get("cont") and merged and s["words"] < min_w // 3:     # a short overflow tail belongs to its own section
            merged[-1]["items"] += s["items"]; merged[-1]["words"] += s["words"]; continue
        if merged and merged[-1]["words"] < min_w // 3 and s["words"]:
            prev = merged.pop()
            s["items"] = ([("h", prev["title"])] if prev["items"] else []) + prev["items"] + [("h", s["title"])] + s["items"]
            s["words"] += prev["words"]          # the next section's own heading names the merged file
        merged.append(s)
    return [s for s in merged if s["words"]]

AR_LATIN = str.maketrans({"ا": "a", "أ": "a", "إ": "i", "آ": "a", "ٱ": "a", "ب": "b", "ت": "t", "ث": "th", "ج": "j", "ح": "h",
    "خ": "kh", "د": "d", "ذ": "dh", "ر": "r", "ز": "z", "س": "s", "ش": "sh", "ص": "s", "ض": "d", "ط": "t", "ظ": "z",
    "ع": "a", "غ": "gh", "ف": "f", "ق": "q", "ك": "k", "ل": "l", "م": "m", "ن": "n", "ه": "h", "و": "w", "ي": "y",
    "ة": "h", "ى": "a", "ء": "", "ؤ": "w", "ئ": "y", "ـ": ""})

def ascii_slug(title, n):
    """ASCII slug; Arabic titles are transliterated (consonant skeleton) so links work on every OS."""
    t = re.sub(r"[\u064b-\u065f\u0670]", "", title).translate(AR_LATIN)
    s = slugify(unicodedata.normalize("NFKD", t).encode("ascii", "ignore").decode())[:40].strip("-")
    return s or f"section-{n}"


def relink(brain, sid, sdir, old_para, old_title):
    """Rewrite node links into this source after re-ingest: same paragraph text -> its new file and anchor."""
    key = lambda t: re.sub(r"\W+", " ", t.casefold()).strip()
    new_by_text, new_title = {}, {}
    for f in os.listdir(sdir):
        if not f.endswith(".md") or f.endswith("-contents.md"): continue
        body = open(os.path.join(sdir, f), encoding="utf-8").read(); stem = f[:-3]
        m = re.search(r'^title: (.*)$', body, re.M); new_title[json.loads(m.group(1)) if m else stem] = stem
        for line in body.split("\n"):
            am = ANCHOR.search(line)
            if am: new_by_text.setdefault(key(line[:am.start()]), (stem, am.group(1)))
    prefix = {k[:120]: v for k, v in new_by_text.items()}
    moved = lost = 0; lost_list = []
    for rel, _ in iter_nodes(brain):
        path = os.path.join(brain, rel); text = open(path, encoding="utf-8").read()
        def fix(m):
            nonlocal moved, lost
            target, anc = m.group(1).strip(), m.group(2) or ""
            if not target.startswith(sid + "-s"): return m.group(0)
            if anc.startswith("^"):
                old = old_para.get((target, anc[1:]))
                hit = old is not None and (new_by_text.get(key(old)) or prefix.get(key(old)[:120]))
                if not hit: lost += 1; lost_list.append(f"{rel} -> [[{target}#{anc}]]"); return m.group(0)
                new = f"[[{hit[0]}#^{hit[1]}"
            else:
                st = new_title.get(old_title.get(target, ""))
                if not st: return m.group(0)
                new = f"[[{st}" + (f"#{anc}" if anc else "")
            rest = m.group(0)[m.group(0).find("|"):] if "|" in m.group(0) else "]]"
            out = new + rest
            if out != m.group(0): moved += 1
            return out
        new_text = WIKI_FULL.sub(fix, text)
        if new_text != text: open(path, "w", encoding="utf-8", newline="\n").write(new_text)
    if moved or lost:
        print(f"relinked {moved} citations to the new numbering" + (f"; {lost} could not be matched (text changed), fix by hand:" if lost else ""))
        for x in lost_list[:10]: print("  -", x)


# ---------------------------------------------------------------- main
def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("brain"); ap.add_argument("file", nargs="?")
    ap.add_argument("--id"); ap.add_argument("--title"); ap.add_argument("--author", default="")
    ap.add_argument("--rights", choices=RIGHTS, default="personal",
                    help="personal = own copy for private study (default); third-party = someone else's public content")
    ap.add_argument("--kind", choices=("auto", "book", "transcript", "notes"), default="auto")
    ap.add_argument("--lang", default="", help="e.g. en, ar (recorded; used by search normalisation)")
    ap.add_argument("--url", default="", help="canonical link, e.g. the video URL for a transcript")
    ap.add_argument("--min-words", type=int, default=600); ap.add_argument("--max-words", type=int, default=3500)
    ap.add_argument("--para-seconds", type=int, default=45, help="transcripts: target seconds per paragraph")
    ap.add_argument("--no-heading-detect", action="store_true", help="plain text/PDF: only trust markdown headings")
    ap.add_argument("--list", action="store_true")
    a = ap.parse_args()
    tdir = os.path.join(a.brain, TEXT_DIR); mpath = os.path.join(tdir, "MANIFEST.json")
    man = json.load(open(mpath, encoding="utf-8")) if os.path.exists(mpath) else {"version": 1, "sources": []}
    if a.list:
        for s in man["sources"]:
            print(f"{s['id']:<32} {s['words']:>8} words {s['sections']:>3} sections  {s['rights']:<13} {s['title']}")
        return
    if not (a.file and a.id and a.title): ap.error("file, --id and --title are required")
    sid = slugify(a.id)
    if sid != a.id: sys.exit(f"--id must be a slug (lowercase-hyphenated ASCII), e.g. {sid}")
    ext = a.file.lower().rsplit(".", 1)[-1]
    kind = a.kind if a.kind != "auto" else ("transcript" if ext in ("vtt", "srt", "json3") else "book")
    extractor, removed = ext, 0
    if ext in ("vtt", "srt", "json3"):
        blocks = transcript_blocks(transcript_cues(a.file), a.para_seconds); extractor = f"captions-{ext}"
    elif ext == "pdf":
        pages, extractor = pdf_pages(a.file)
        pages, removed = strip_furniture(pages)
        blocks = pdf_blocks(pages, not a.no_heading_detect)
    elif ext == "epub": blocks = epub_blocks(a.file)
    elif ext == "docx": blocks = docx_blocks(a.file)
    elif ext in ("html", "htm", "xhtml"): blocks = html_blocks(open(a.file, encoding="utf-8", errors="replace").read())
    elif ext in ("txt", "md", "markdown"):
        raw = open(a.file, encoding="utf-8", errors="replace").read().lstrip("﻿").replace("\r\n", "\n")
        raw = re.sub(r"^---\n.*?\n---\n", "", raw, flags=re.S)
        if "\f" in raw:                     # page-broken text from a PDF extractor
            pages, removed = strip_furniture(raw.split("\f"))
            blocks = pdf_blocks(pages, not a.no_heading_detect)
        else:
            blocks = text_blocks(raw, ext == "txt" and not a.no_heading_detect)
    else:
        sys.exit(f"Unsupported format .{ext}. Convert it to .txt/.md first.")

    blocks = [(k, clean(t)) for k, t in blocks]
    blocks = [(k, t) for k, t in blocks if t and not (k == "p" and PAGE_NO.match(t))]
    freq = collections.Counter(t for k, t in blocks if k == "p" and len(t) < 300)
    seen, dropped, kept = set(), 0, []
    for k, t in blocks:                       # repeated boilerplate (copyright lines, "Notes" footers): keep the first
        if k == "p" and freq[t] >= 3 and len(t.split()) < 40:
            if t in seen: dropped += 1; continue
            seen.add(t)
        kept.append((k, t))
    secs = sectionize(kept, a.min_words, a.max_words, a.title)
    if not secs: sys.exit("No text extracted. Scanned PDF? OCR it first (pdf skill), then ingest the .txt.")

    paras = sum(1 for s in secs for k, _ in s["items"] if k == "p")
    width = max(4, len(str(paras)))
    sdir = os.path.join(tdir, sid)
    old_meta = {}
    cpath = os.path.join(sdir, f"{sid}-contents.md")
    if os.path.exists(cpath):                 # keep summaries already written, matched by section title
        for row in re.findall(r"^\| \d+ \| \[\[[^\]|]+\|([^\]]+)\]\] \|[^|]*\|[^|]*\| (.*?) \| (.*?) \|$", open(cpath, encoding="utf-8").read(), re.M):
            old_meta[row[0].strip()] = (row[1].strip(), row[2].strip())
    # remember what every cited passage says, so citations survive re-ingest even if numbering shifts
    old_para, old_title = {}, {}
    if os.path.isdir(sdir):
        for f in os.listdir(sdir):
            if not f.endswith(".md") or f.endswith("-contents.md"): continue
            body = open(os.path.join(sdir, f), encoding="utf-8").read(); stem = f[:-3]
            m = re.search(r'^title: (.*)$', body, re.M); old_title[stem] = json.loads(m.group(1)) if m else stem
            for line in body.split("\n"):
                am = ANCHOR.search(line)
                if am: old_para[(stem, am.group(1))] = line[:am.start()].strip()
    if os.path.isdir(sdir): shutil.rmtree(sdir)
    os.makedirs(sdir)
    names = [f"{sid}-s{i:02d}-{ascii_slug(s['title'], i)}" for i, s in enumerate(secs, 1)]
    pid, rows, total_words = 0, [], 0
    for i, (s, name) in enumerate(zip(secs, names), 1):
        first = pid + 1; lines = []
        for k, t in s["items"]:
            if k == "h": lines.append(f"\n### {t}\n")
            else:
                pid += 1; lines.append(f"{t} ^p{pid:0{width}d}\n")
        rng = f"p{first:0{width}d}-p{pid:0{width}d}"
        nav = " · ".join(x for x in [f"prev [[{names[i-2]}]]" if i > 1 else "", f"[[{sid}-contents|contents]]",
                                       f"next [[{names[i]}]]" if i < len(secs) else ""] if x)
        fm = f"---\ntype: text\nsource_id: {sid}\nsection: {i}\ntitle: {json.dumps(s['title'], ensure_ascii=False)}\nparas: {rng}\nwords: {s['words']}\n---\n\n"
        with open(os.path.join(sdir, name + ".md"), "w", encoding="utf-8", newline="\n") as f:
            f.write(fm + f"# {s['title']}\n\n" + "\n".join(lines).strip() + f"\n\n{nav}\n")
        summ, terms = old_meta.get(s["title"].replace("|", "/"), ("", ""))
        rows.append(f"| {i} | [[{name}|{s['title'].replace('|', '/')}]] | {s['words']} | {rng} | {summ} | {terms} |")
        total_words += s["words"]
    if old_para: relink(a.brain, sid, sdir, old_para, old_title)
    url = f"\nLink: {a.url}\n" if a.url else ""
    with open(cpath, "w", encoding="utf-8", newline="\n") as f:
        f.write(f"---\ntype: text-index\nsource_id: {sid}\ntitle: {json.dumps(a.title + ' (full text, contents)', ensure_ascii=False)}\n"
                f"rights: {a.rights}\n---\n\n# {a.title}: full text\n\n{(a.author + '. ') if a.author else ''}{total_words} words in "
                f"{len(secs)} sections, passages ^p{1:0{width}d} to ^p{pid:0{width}d}. Rights: **{a.rights}**.{url}\n"
                "Open a section, or search all text with `python tools/search_text.py . \"query\"`. "
                "Fill Summary (one sentence) and Key terms (3-6) for every row while building: they are what lets an agent "
                "pick the right section without opening it.\n\n| # | Section | Words | Passages | Summary | Key terms |\n|---|---|---|---|---|---|\n"
                + "\n".join(rows) + "\n")
    digest = hashlib.sha256(open(a.file, "rb").read()).hexdigest()
    entry = {"id": sid, "title": a.title, "author": a.author, "kind": kind, "lang": a.lang, "rights": a.rights, "url": a.url,
             "original": os.path.basename(a.file), "original_bytes": os.path.getsize(a.file), "sha256": digest,
             "extractor": extractor, "words": total_words, "sections": len(secs), "paras": pid,
             "removed": {"furniture_lines": removed, "boilerplate_paras": dropped}, "ingested": datetime.date.today().isoformat()}
    man["sources"] = [s for s in man["sources"] if s["id"] != sid] + [entry]
    man["sources"].sort(key=lambda s: s["id"])
    os.makedirs(tdir, exist_ok=True)
    json.dump(man, open(mpath, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    text_bytes = sum(os.path.getsize(os.path.join(sdir, f)) for f in os.listdir(sdir))
    print(f"{sid}: {total_words} words, {len(secs)} sections, {pid} passages, {text_bytes // 1024} KB text "
          f"(original {entry['original_bytes'] // 1024} KB, via {extractor}); removed {removed} header/footer lines, {dropped} boilerplate paras")
    small = [s["title"] for s in secs if s["words"] < a.min_words // 2]
    if small: print(f"note: {len(small)} short sections (check heading detection): " + "; ".join(small[:5]))
    if total_words < 200 * max(1, entry["original_bytes"] // 2_000_000) and ext == "pdf":
        print("warning: very little text for the file size. Scanned pages? OCR them, then ingest the .txt.")

if __name__ == "__main__": main()
