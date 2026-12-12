# Substack series publishing pipeline — what works (proven 7 Dec 2026)

## Per-piece workflow

1. Transcript: `yt-dlp --skip-download --write-auto-sub --write-subs --sub-lang en --sub-format vtt -o out "URL"`
2. Ground: book text `genba-ikigai-brain/raw/genba-ikigai-leading-to-serve-2nd-edition.txt` + brain habit node.
3. Write `NN-slug.md` in the format of `01-leading-self-the-foundation.md` (title/subtitle/video/image header lines, `[EMBED: url]` marker in body). Voice: ahmed-voice skill. 600-900 words. End with a comment-prompt question. Tag Mark Forkun: his first mention links to https://substack.com/@markforkun AND close with a typed @mention (see below).
4. Header image: `python scripts/gen_image.py <out.png> "<part label>" "<title>" "<subtitle html>"` — 1200x675 brand card (dusk tokens, Syne/DM Sans, house motif + cairn mark).
5. Publish with the CDP step driver — NOT the one-shot script.

## CDP publish drill (the reliable path)

```
# kill anything on the profile, then launch once:
chrome.exe --user-data-dir=C:\Users\eng_a\AppData\Local\ms-playwright-mcp\substack-daily --remote-debugging-port=9445 https://ahmedredwan.substack.com/publish/posts/published
# then either finish a draft or assemble a new one via scripts/cdp.py steps
```

Assembly facts (probed):
- Title: `textarea[data-testid="post-title"]`; subtitle: `textarea.subtitle`; body: `[data-testid="editor"]` (tiptap).
- Body insertion: synthetic paste events with DataTransfer (`text/html` for formatted chunks) — see paste_html in scripts/publish_post.py. execCommand insertHTML also works.
- Header image: paste event carrying the actual PNG as a File object (probe_img.py method A). Uploads to substackcdn as a captioned figure. Hidden file inputs in the sidebar do NOT insert into the body.
- YouTube embed: paste the bare URL as text/plain on its own line; Substack auto-converts to a real embed within ~4s. The "Insert video" toolbar button is for file uploads, NOT YouTube.
- @mention: type "With thanks to ", type "@", wait ~1s, type "Mark Forkun", wait for the WRITERS popup, press Enter — first writer result is him (markforkun = Mark's Substack). Renders as amber mention link.

## Publish flow modals (in order)

1. `Continue` (top right) → publish settings dialog (defaults fine: Everyone, comments Everyone).
2. `Send to everyone now` (NOT "Publish").
3. Optional modal: "Add subscribe buttons" — chose "Publish without buttons" for piece 1 (Ahmed can decide otherwise).
4. FIRST PUBLISH ONLY: email verification code to eng.a.redwan@gmail.com — 6 digit boxes, auto-submits. Codes invalidate when a new one is generated, so generate once and enter promptly. Gmail MCP can read the code (subject line). Done once 7 Dec 2026 — should not recur.

## Gotchas

- Every `/publish/post/new` visit with content autosaves a new draft — probes created ~8 junk drafts on 7 Dec. Clean the drafts list periodically.
- Force-killing Chrome before it flushes loses fresh logins. Close windows gracefully.
- The `substack-daily` profile is a singleton shared with the daily commenting routine (Devin-Substack-Daily, 09:00). Never run both at once.
- Publishing EMAILS all subscribers. It is a real send, not a silent post.
