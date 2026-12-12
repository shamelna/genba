#!/usr/bin/env python3
"""Extract text digests from the Foundation OneDrive folder into the brain's raw/.

Office docs (docx/pptx/xlsx/pdf/srt/html/bat/txt) -> .txt digests under
genba-ikigai-brain/raw/foundation-onedrive/ mirroring relative paths.
Sensitive contact data (pilot list, association databases) -> ops/raw-foundation/.
Media binaries are not copied; they are listed in INDEX.md only.
"""
import os, sys, traceback

SRC = r"C:\Users\eng_a\OneDrive - KAIZEN ACADEMY PTY LTD\Ahmed\Kaizen\Kaizen made Easy\Partnerships\Mark Forkun\Courses\Foundation"
BRAIN = r"C:\Users\eng_a\Documents\Genba Ikigai\genba-ikigai-brain"
OUT = os.path.join(BRAIN, "raw", "foundation-onedrive")
OPS_OUT = os.path.join(BRAIN, "ops", "raw-foundation")

SENSITIVE = {
    "pilot list.xlsx",
    "industrial associations follow-up database (2).xlsx",
    "industrial associations follow-up database (3) - enriched.xlsx",
}
TEXTUAL = {".txt", ".srt", ".bat", ".html", ".htm", ".md", ".csv"}
MEDIA = {".mp4", ".mp3", ".wav", ".png", ".jpg", ".jpeg", ".svg", ".gif", ".zip", ".mov", ".m4a"}


def docx_text(path):
    import docx
    d = docx.Document(path)
    out = []
    for p in d.paragraphs:
        if p.text.strip():
            out.append(p.text)
    for t in d.tables:
        for row in t.rows:
            out.append(" | ".join(c.text.strip() for c in row.cells))
    return "\n".join(out)


def pptx_text(path):
    from pptx import Presentation
    prs = Presentation(path)
    out = []
    for i, slide in enumerate(prs.slides, 1):
        out.append(f"--- SLIDE {i} ---")
        for shape in slide.shapes:
            if shape.has_text_frame:
                for para in shape.text_frame.paragraphs:
                    t = "".join(r.text for r in para.runs).strip()
                    if t:
                        out.append(t)
            if shape.has_table:
                for row in shape.table.rows:
                    out.append(" | ".join(c.text.strip() for c in row.cells))
        if slide.has_notes_slide:
            notes = slide.notes_slide.notes_text_frame.text.strip()
            if notes:
                out.append(f"[NOTES] {notes}")
    return "\n".join(out)


def xlsx_text(path):
    import openpyxl
    wb = openpyxl.load_workbook(path, data_only=True, read_only=True)
    out = []
    for ws in wb.worksheets:
        out.append(f"=== SHEET: {ws.title} ===")
        for row in ws.iter_rows(values_only=True):
            vals = ["" if v is None else str(v) for v in row]
            if any(v.strip() for v in vals):
                out.append(" | ".join(vals))
    wb.close()
    return "\n".join(out)


def pdf_text(path):
    import fitz
    doc = fitz.open(path)
    out = []
    for i, page in enumerate(doc, 1):
        out.append(f"--- PAGE {i} ---")
        out.append(page.get_text())
    doc.close()
    return "\n".join(out)


def main():
    index_media, index_dirs, errors, written = [], [], [], []
    for dp, dns, fns in os.walk(SRC):
        rel_dir = os.path.relpath(dp, SRC)
        if rel_dir != ".":
            index_dirs.append(rel_dir)
        for fn in sorted(fns):
            src = os.path.join(dp, fn)
            rel = os.path.normpath(os.path.join(rel_dir, fn)) if rel_dir != "." else fn
            ext = os.path.splitext(fn)[1].lower()
            size = os.path.getsize(src)
            if ext in MEDIA:
                index_media.append(f"{rel} ({size/1024/1024:.1f} MB)")
                continue
            try:
                if ext == ".docx":
                    text = docx_text(src)
                elif ext == ".pptx":
                    text = pptx_text(src)
                elif ext == ".xlsx":
                    text = xlsx_text(src)
                elif ext == ".pdf":
                    text = pdf_text(src)
                elif ext in TEXTUAL:
                    with open(src, encoding="utf-8", errors="replace") as f:
                        text = f.read()
                else:
                    index_media.append(f"{rel} ({size/1024/1024:.1f} MB) [unhandled {ext}]")
                    continue
            except Exception:
                errors.append(rel)
                traceback.print_exc()
                continue
            base = OPS_OUT if fn.lower() in SENSITIVE else OUT
            dest = os.path.join(base, os.path.splitext(rel)[0] + ".txt")
            os.makedirs(os.path.dirname(dest), exist_ok=True)
            header = f"# Source: OneDrive Foundation\\{rel}\n# Extracted text digest (original stays in OneDrive)\n\n"
            with open(dest, "w", encoding="utf-8") as f:
                f.write(header + text)
            written.append(rel)

    os.makedirs(OUT, exist_ok=True)
    with open(os.path.join(OUT, "INDEX.md"), "w", encoding="utf-8") as f:
        f.write("# Foundation OneDrive folder — index\n\n")
        f.write(f"Source root: {SRC}\n\n")
        f.write("Text digests for office documents sit beside this file, mirroring the\n")
        f.write("OneDrive folder layout. Media files below were NOT copied or extracted.\n\n")
        f.write("## Directories\n\n")
        for d in sorted(index_dirs):
            f.write(f"- {d}\n")
        f.write("\n## Media / binary files (referenced by path only)\n\n")
        for m in sorted(index_media):
            f.write(f"- {m}\n")

    print(f"\n{len(written)} text digests written, {len(index_media)} media indexed, {len(errors)} errors")
    if errors:
        print("ERRORS:", *errors, sep="\n  ")


if __name__ == "__main__":
    main()
