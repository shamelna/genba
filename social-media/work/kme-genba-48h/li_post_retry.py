"""li_post.py — LinkedIn native composer driver: post now or schedule, as
personal profile or any admin page. Drives real Chrome via Playwright.

Usage:
    python li_post.py manifest.json [--only 1,3] [--no-browser-close]

Manifest (JSON):
{
  "profile": "kme-daily",                 // name under %LOCALAPPDATA%\\ms-playwright-mcp\\ or absolute path
  "posts": [
    {
      "copy": "post text\\nwith lines",
      "type": "media",                    // text | media | document | poll  (default: media if files else text)
      "files": ["C:/abs/path/photo.jpg"], // media: images/video (multi ok); document: one pdf/ppt/doc
      "doc_title": "optional doc title",  // document only (defaults to filename stem)
      "poll": {"question": "...", "options": ["a","b","c"], "duration": "1 week"},
      "as_page": "KAIZEN Made Easy",      // Post-as page name substring; omit = personal profile
      "schedule": "2026-11-06 01:00"      // local time, 24h; omit = post immediately
    }
  ]
}

Resume: writes <manifest>.log.json next to the manifest; only "ok" posts skip
on rerun. Screenshots on failure land in ./li_shots/.
"""
import json
import os
import re
import sys
import time
from datetime import datetime

from playwright.sync_api import sync_playwright

sys.stdout.reconfigure(encoding="utf-8")

PROFILES_ROOT = os.path.join(os.environ["LOCALAPPDATA"], "ms-playwright-mcp")
SHOTS = "li_shots"
os.makedirs(SHOTS, exist_ok=True)


def log(msg):
    print(f"[{datetime.now().strftime('%H:%M:%S')}] {msg}", flush=True)


def composer(page):
    """Locator for the composer dialog (contains the tiptap editor)."""
    return page.locator('dialog[data-testid="dialog"]:has(.tiptap)')


def click_in(page, scope_el, text, tags="*"):
    """Click element inside scope whose aria-label OR innerText equals text.
    scope_el: element handle of the composer dialog (None = whole doc)."""
    return page.evaluate(
        """([root, text, tags]) => {
          const els = [...(root || document).querySelectorAll(tags)];
          const e = els.find(b => {
            const r = b.getBoundingClientRect();
            if (r.width < 4 || r.height < 4) return false;
            const l = (b.getAttribute('aria-label') || '').trim();
            const t = (b.innerText || '').trim();
            return l === text || t === text;
          });
          if (e) { e.click(); return e.tagName; }
          return null;
        }""",
        [scope_el, text, tags],
    )


def open_composer(page):
    page.goto("https://www.linkedin.com/feed/", wait_until="domcontentloaded", timeout=60000)
    time.sleep(5)
    page.get_by_text("Start a post", exact=True).click()
    time.sleep(3)
    c = composer(page)
    c.wait_for(state="visible", timeout=15000)
    return c.element_handle()


def set_identity(dlg, page, as_page):
    """Switch Post-as to as_page (substring match on the option row).
    dlg: composer element handle. Verifies header changes."""
    page.evaluate(
        """(d) => {
          const btn = [...d.querySelectorAll('[role="button"]')].find(b =>
            (b.innerText || '').trim().length < 60);
          btn.click();
        }""",
        dlg,
    )
    time.sleep(1.5)
    res = page.evaluate(
        """(target) => {
          for (const i of document.querySelectorAll('input[type=radio]')) {
            let n = i, txt = '';
            for (let k = 0; k < 6 && n; k++) {
              n = n.parentElement;
              if (n && (n.innerText || '').trim()) { txt = (n.innerText || '').trim(); break; }
            }
            if (!txt.includes(target)) continue;
            const lab = i.id ? document.querySelector(`label[for="${i.id}"]`) : null;
            (lab || i).click();
            return txt;
          }
          return null;
        }""",
        as_page,
    )
    if not res:
        raise RuntimeError(f"Post-as option not found: {as_page}")
    time.sleep(1.5)
    hdr = (dlg.inner_text() or "")[:200]
    if as_page.split()[0] not in hdr:
        raise RuntimeError(f"identity switch failed, header={hdr!r}")
    log(f"    posting as: {res}")


def fill_copy(dlg, page, copy):
    page.locator('.tiptap.ProseMirror[contenteditable="true"]').first.click()
    page.keyboard.insert_text(copy)
    time.sleep(1)


def attach_media(dlg, page, files):
    with page.expect_file_chooser(timeout=8000) as fci:
        click_in(page, dlg, "Media", 'button[aria-label="Media"]')
    fci.value.set_files(files)
    nxt = page.locator('button:has-text("Next")').filter(visible=True).last
    nxt.wait_for(state="visible", timeout=45000)  # uploads can be slow for video
    time.sleep(5)
    nxt.click()
    time.sleep(5)
    # verify the media actually attached: composer shows thumbnails / edit controls
    try:
        page.wait_for_selector(
            'dialog img[alt], dialog [aria-label*="Edit"], dialog [aria-label*="media"]',
            timeout=15000)
        log("    media thumbnails visible in composer")
    except Exception:
        log("    WARN: no media thumbnails detected after Next")
    # video needs server-side processing before Post — submitting early
    # makes LinkedIn silently drop the whole post
    if any(f.lower().endswith((".mp4", ".mov", ".webm", ".avi")) for f in files):
        log("    waiting for video processing...")
        time.sleep(45)


def attach_document(dlg, page, fpath, title):
    click_in(page, dlg, "Expand content types")
    time.sleep(1.2)
    click_in(page, dlg, "Document", "a,button,[role='button']")
    time.sleep(2)
    with page.expect_file_chooser(timeout=8000) as fci:
        click_in(page, None, "Choose file", "button")
    fci.value.set_files(fpath)
    time.sleep(6)  # upload + preview render
    # optional title field appears after upload
    tin = page.locator('dialog input[type="text"]:visible')
    if tin.count():
        for i in range(tin.count()):
            el = tin.nth(i)
            if not el.input_value():
                el.fill(title or os.path.splitext(os.path.basename(fpath))[0])
                break
    done = page.locator('dialog button:has-text("Done")').filter(visible=True).last
    done.wait_for(state="visible", timeout=45000)
    done.click()
    time.sleep(3)


def fill_poll(dlg, page, poll):
    click_in(page, dlg, "Expand content types")
    time.sleep(1.2)
    click_in(page, dlg, "Poll", "a,button,[role='button']")
    time.sleep(2)
    ins = page.locator('dialog input:visible')
    # first input = question, following = options (2 shown, up to 4 via Add option)
    ins.nth(0).fill(poll["question"])
    opts = poll["options"]
    for idx, opt in enumerate(opts):
        if idx >= 2:
            click_in(page, None, "Add option", "button")
            time.sleep(0.8)
        page.locator('dialog input:visible').nth(idx + 1).fill(opt)
    if poll.get("duration"):
        page.locator("dialog select").select_option(label=poll["duration"])
    time.sleep(0.8)
    click_in(page, None, "Done", "button")
    time.sleep(2.5)


def set_schedule(page, when):
    """Open schedule dialog, set date+time, Confirm. `when` = datetime."""
    page.locator('a[aria-label="Scheduled"]').first.click()
    time.sleep(2)
    ins = page.locator('input')
    date_in = time_in = None
    for i in range(ins.count()):
        el = ins.nth(i)
        if not el.is_visible():
            continue
        v = el.input_value()
        if re.match(r"^\d{1,2}/\d{1,2}/\d{4}$", v):
            date_in = el
        elif re.search(r"[AP]M$", v):
            time_in = el
    if not date_in or not time_in:
        raise RuntimeError("schedule inputs not found")

    hh = when.hour % 12 or 12
    time_str = f"{hh}:{when.minute:02d} {'AM' if when.hour < 12 else 'PM'}"
    date_str = f"{when.month}/{when.day}/{when.year}"

    date_in.click()
    date_in.fill(date_str)
    time_in.click()
    time_in.fill(time_str)
    time.sleep(1.5)

    # the time combobox dropdown stays open over Confirm — pick the option
    opt = page.locator(f'div[data-testid="time-picker-option"]:has-text("{time_str}")')
    if opt.count():
        opt.first.click()
    else:
        page.evaluate(
            "document.querySelectorAll('[data-floating-ui-portal]').forEach(e=>e.remove())"
        )
    time.sleep(1)

    preview = page.evaluate(
        "([...document.querySelectorAll('*')].find(e => e.children.length===0 && /Posting at/.test(e.innerText||'')) || {}).innerText || ''"
    )
    want = when.strftime("%b ") + str(when.day)
    if want not in preview or time_str not in preview:
        raise RuntimeError(f"schedule preview mismatch: {preview!r} want {want} {time_str}")
    log(f"    preview: {preview}")

    page.locator('button:has-text("Confirm")').filter(visible=True).first.click()
    time.sleep(2)


def fire(dlg, page, scheduled):
    label = "Schedule" if scheduled else "Post"
    for attempt in range(3):
        btn = composer(page).locator(f'button:has-text("{label}")').filter(visible=True).last
        btn.wait_for(state="visible", timeout=10000)
        btn.click()
        # poll up to 30s — media processing can hold the composer open
        for _ in range(30):
            if not page.locator('.tiptap.ProseMirror[contenteditable="true"]:visible').count():
                return
            time.sleep(1)
        log(f"    submit attempt {attempt + 1}: composer still open, retrying click")
    dump = (composer(page).inner_text() or "")[:600]
    log(f"    dialog dump: {dump}")
    raise RuntimeError("composer still open after submit")


def run_post(page, post):
    dlg = open_composer(page)
    if post.get("as_page"):
        set_identity(dlg, page, post["as_page"])
        # refresh handle — dialog DOM can re-render on identity switch
        dlg = composer(page).element_handle()
    if post.get("copy"):
        fill_copy(dlg, page, post["copy"])
    ptype = post.get("type") or ("media" if post.get("files") else "text")
    if ptype == "media" and post.get("files"):
        attach_media(dlg, page, post["files"])
    elif ptype == "document" and post.get("files"):
        attach_document(dlg, page, post["files"][0], post.get("doc_title"))
    elif ptype == "poll" and post.get("poll"):
        fill_poll(dlg, page, post["poll"])
    if post.get("schedule"):
        when = datetime.strptime(post["schedule"], "%Y-%m-%d %H:%M")
        set_schedule(page, when)
    fire(dlg, page, bool(post.get("schedule")))


def main():
    manifest_path = sys.argv[1]
    only = None
    if "--only" in sys.argv:
        i = sys.argv.index("--only")
        only = {int(x) for x in sys.argv[i + 1].split(",")}

    m = json.load(open(manifest_path, encoding="utf-8"))
    profile = m.get("profile", "kme-daily")
    if not os.path.isabs(profile):
        profile = os.path.join(PROFILES_ROOT, profile)
    log_path = manifest_path + ".log.json"
    done = json.load(open(log_path)) if os.path.exists(log_path) else {}

    with sync_playwright() as pw:
        ctx = pw.chromium.launch_persistent_context(
            profile, channel="chrome", headless=False,
            args=["--disable-blink-features=AutomationControlled"],
            viewport={"width": 1400, "height": 900},
        )
        page = ctx.pages[0] if ctx.pages else ctx.new_page()
        for idx, post in enumerate(m["posts"], 1):
            if only and idx not in only:
                continue
            key = f"post{idx}"
            if done.get(key, {}).get("ok"):
                log(f"[{key}] already done, skip")
                continue
            try:
                title = (post.get("copy") or post.get("type", "?"))[:60].replace("\n", " ")
                log(f"[{key}] {post.get('schedule') or 'NOW'} | {post.get('as_page') or 'personal'} | {title}")
                run_post(page, post)
                done[key] = {"ok": True, "schedule": post.get("schedule"), "as_page": post.get("as_page")}
                json.dump(done, open(log_path, "w"), indent=1)
                log(f"[{key}] OK")
                time.sleep(3)
            except Exception as e:
                page.screenshot(path=f"{SHOTS}/fail_{key}.png")
                done[key] = {"error": str(e)[:400]}
                json.dump(done, open(log_path, "w"), indent=1)
                log(f"[{key}] FAIL {str(e)[:200]} (shot: {SHOTS}/fail_{key}.png)")
        ctx.close()

    ok = sum(1 for v in done.values() if v.get("ok"))
    print(f"SUMMARY: {ok}/{len(m['posts'])} done")


if __name__ == "__main__":
    main()
