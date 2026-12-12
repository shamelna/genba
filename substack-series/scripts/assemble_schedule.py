"""Assemble + SCHEDULE a Substack post via the live CDP Chrome (port 9445).

Usage: python assemble_schedule.py <post.md> "<datetime-local>"  e.g.
       python assemble_schedule.py ../02-habit-1-hansei.md "2026-12-10T09:00"

Requires: chrome running with --remote-debugging-port=9445 on the
substack-daily profile (already logged in).
"""
import re, sys, time, os, json
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
SHOTS = os.path.join(ROOT, "shots")
os.makedirs(SHOTS, exist_ok=True)

def md_to_html(md):
    out = []
    for block in md.strip().split("\n\n"):
        block = block.strip()
        if not block:
            continue
        def inline(t):
            t = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", t)
            t = re.sub(r"(?<!\*)\*([^*]+?)\*(?!\*)", r"<em>\1</em>", t)
            return t.replace("\n", "<br>")
        if block.startswith("## "):
            out.append(f"<h2>{inline(block[3:])}</h2>")
        elif block.startswith("# "):
            out.append(f"<h1>{inline(block[2:])}</h1>")
        elif block.startswith("---"):
            continue
        else:
            out.append(f"<p>{inline(block)}</p>")
    return "".join(out)

def parse_post(path):
    text = open(path, encoding="utf-8").read()
    title = re.search(r"\*\*Substack title:\*\*\s*(.+)", text).group(1).strip()
    subtitle = re.search(r"\*\*Subtitle:\*\*\s*(.+)", text).group(1).strip()
    video = re.search(r"\*\*Video to embed:\*\*\s*(\S+)", text).group(1).strip()
    img_m = re.search(r"\*\*Header image:\*\*\s*(\S+)", text)
    image = os.path.join(ROOT, img_m.group(1).strip()) if img_m else None
    body_md = text.split("---", 1)[1].strip()
    return title, subtitle, video, image, body_md

def main():
    path = sys.argv[1]
    when = sys.argv[2]  # datetime-local, browser tz
    tag = os.path.basename(path)[:2]
    title, subtitle, video, image, body_md = parse_post(path)
    parts = body_md.split(f"[EMBED: {video}]")
    pre_html = md_to_html(parts[0])
    post_html = md_to_html(parts[1]) if len(parts) > 1 else ""
    mark_link = '<a href="https://substack.com/@markforkun">Mark Forkun</a>'
    pre_html = pre_html.replace("Mark Forkun", mark_link, 1)

    log = []
    def step(msg):
        print(msg, flush=True)
        log.append(msg)

    with sync_playwright() as p:
        browser = p.chromium.connect_over_cdp("http://127.0.0.1:9445")
        ctx = browser.contexts[0]
        page = ctx.new_page()
        try:
            page.goto("https://ahmedredwan.substack.com/publish/post/new", wait_until="domcontentloaded")
            page.wait_for_timeout(7000)
            if "sign-in" in page.url:
                step("FATAL: LOGIN-WALL"); return
            page.fill('textarea[data-testid="post-title"]', title)
            page.fill('textarea.subtitle', subtitle)
            step("title+subtitle ok")

            editor = page.locator('[data-testid="editor"]')
            editor.click()
            page.wait_for_timeout(400)

            # header image via paste-event carrying the file
            if image and os.path.exists(image):
                import base64
                b64 = base64.b64encode(open(image, "rb").read()).decode()
                page.evaluate("""async (b64) => {
                    const ed = document.querySelector('[data-testid="editor"]');
                    ed.focus();
                    const res = await fetch('data:image/png;base64,' + b64);
                    const blob = await res.blob();
                    const file = new File([blob], 'header.png', {type: 'image/png'});
                    const dt = new DataTransfer();
                    dt.items.add(file);
                    const ev = new ClipboardEvent('paste', {clipboardData: dt, bubbles: true, cancelable: true});
                    if (!ev.clipboardData) Object.defineProperty(ev, 'clipboardData', {value: dt});
                    ed.dispatchEvent(ev);
                }""", b64)
                page.wait_for_timeout(9000)
                ok = page.evaluate("() => !!document.querySelector('[data-testid=\"editor\"] img')")
                step("image inserted: %s" % ok)
                page.keyboard.press("Control+End")
                page.wait_for_timeout(300)
                page.keyboard.press("Enter")

            def paste_html(html):
                page.evaluate("""(html) => {
                    const ed = document.querySelector('[data-testid="editor"]');
                    ed.focus();
                    const dt = new DataTransfer();
                    dt.setData('text/html', html);
                    dt.setData('text/plain', html.replace(/<[^>]+>/g, ' '));
                    const ev = new ClipboardEvent('paste', {clipboardData: dt, bubbles: true, cancelable: true});
                    if (!ev.clipboardData) Object.defineProperty(ev, 'clipboardData', {value: dt});
                    ed.dispatchEvent(ev);
                }""", html)
                page.wait_for_timeout(1500)

            def paste_text(txt):
                page.evaluate("""(txt) => {
                    const ed = document.querySelector('[data-testid="editor"]');
                    ed.focus();
                    const dt = new DataTransfer();
                    dt.setData('text/plain', txt);
                    const ev = new ClipboardEvent('paste', {clipboardData: dt, bubbles: true, cancelable: true});
                    if (!ev.clipboardData) Object.defineProperty(ev, 'clipboardData', {value: dt});
                    ed.dispatchEvent(ev);
                }""", txt)
                page.wait_for_timeout(1500)

            paste_html(pre_html)
            step("pre-video pasted")

            page.keyboard.press("Enter")
            paste_text(video)
            page.wait_for_timeout(500)
            page.keyboard.press("Enter")
            page.wait_for_timeout(6000)
            has_iframe = page.evaluate("() => !!document.querySelector('[data-testid=\"editor\"] iframe, .ProseMirror iframe')")
            step("embed iframe: %s" % has_iframe)

            if post_html:
                paste_html(post_html)
            page.wait_for_timeout(600)
            step("body assembled")

            # Mark Forkun @mention line
            page.keyboard.press("Control+End")
            page.keyboard.press("Enter")
            page.keyboard.type("With thanks to ", delay=20)
            page.keyboard.type("@", delay=20)
            page.wait_for_timeout(1200)
            page.keyboard.type("Mark Forkun", delay=30)
            page.wait_for_timeout(2500)
            picked = False
            for sel in ['.mention-list button', '[data-testid*="mention"] button', '.popover-menu button', '[role="listbox"] [role="option"]', '.mentions-menu button']:
                try:
                    el = page.locator(sel).first
                    if el.is_visible(timeout=800):
                        el.click()
                        picked = True
                        break
                except Exception:
                    pass
            if not picked:
                page.keyboard.press("Enter")
                page.wait_for_timeout(400)
            step("mention picked: %s" % picked)
            page.screenshot(path=os.path.join(SHOTS, f"{tag}-assembled.png"))

            # --- publish dialog + scheduling ---
            page.locator('button:has-text("Continue")').first.click()
            page.wait_for_timeout(3500)
            page.screenshot(path=os.path.join(SHOTS, f"{tag}-dialog.png"))

            # open the scheduling row
            try:
                row = page.locator('text=Schedule time to email and publish').first
                row.click(timeout=5000)
                page.wait_for_timeout(1500)
            except Exception as e:
                step("WARN scheduling row click: " + str(e)[:120])

            # set datetime-local value with events
            setok = page.evaluate("""(val) => {
                const dlg = document.querySelector('[role=dialog]') || document.body;
                const inp = dlg.querySelector('input[type=datetime-local]');
                if (!inp) return 'no-input';
                const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
                setter.call(inp, val);
                inp.dispatchEvent(new Event('input', {bubbles: true}));
                inp.dispatchEvent(new Event('change', {bubbles: true}));
                return inp.value;
            }""", when)
            step("datetime set: %s (wanted %s)" % (setok, when))
            page.wait_for_timeout(1200)
            page.screenshot(path=os.path.join(SHOTS, f"{tag}-schedset.png"))

            # confirm button
            btn = page.locator('button:has-text("Send to everyone")').first
            try:
                label = btn.inner_text(timeout=3000)
            except Exception:
                label = "??"
            step("confirm button label: %s" % label)
            btn.click()
            page.wait_for_timeout(5000)
            page.screenshot(path=os.path.join(SHOTS, f"{tag}-after-confirm.png"))

            # possible subscribe-buttons modal
            try:
                nobtn = page.locator('button:has-text("Publish without buttons")').first
                if nobtn.is_visible(timeout=2500):
                    nobtn.click()
                    page.wait_for_timeout(4000)
                    step("chose publish-without-buttons")
            except Exception:
                pass
            page.screenshot(path=os.path.join(SHOTS, f"{tag}-final.png"))
            step("post-confirm url: " + page.url)

            # verify in scheduled tab
            page.goto("https://ahmedredwan.substack.com/publish/posts", wait_until="domcontentloaded")
            page.wait_for_timeout(5000)
            try:
                tab = page.locator('text=Scheduled').first
                if tab.is_visible(timeout=3000):
                    tab.click()
                    page.wait_for_timeout(3000)
            except Exception:
                pass
            body_text = page.evaluate("() => document.body.innerText")
            verified = title[:30] in body_text
            step("VERIFY scheduled list contains title: %s" % verified)
            page.screenshot(path=os.path.join(SHOTS, f"{tag}-verify.png"))
            step("DONE " + ("OK" if verified else "UNVERIFIED"))
        except Exception as e:
            step("ERROR: " + str(e)[:300])
            try:
                page.screenshot(path=os.path.join(SHOTS, f"{tag}-error.png"))
            except Exception:
                pass
        finally:
            try:
                page.close()
            except Exception:
                pass
            browser.close()

if __name__ == "__main__":
    main()
