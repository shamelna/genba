"""Assemble + optionally publish a Substack post in the substack-daily profile.

Usage: python publish_post.py <post.md> [--publish]
"""
import re, sys, time, os
from playwright.sync_api import sync_playwright

PROFILE = r"C:\Users\eng_a\AppData\Local\ms-playwright-mcp\substack-daily"
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)

def md_to_html(md):
    out = []
    for block in md.strip().split("\n\n"):
        block = block.strip()
        if not block:
            continue
        def inline(t):
            t = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", t)
            t = re.sub(r"\*(.+?)\*", r"<em>\1</em>", t)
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
    do_publish = "--publish" in sys.argv
    title, subtitle, video, image, body_md = parse_post(path)
    parts = body_md.split(f"[EMBED: {video}]")
    pre_html = md_to_html(parts[0])
    post_html = md_to_html(parts[1]) if len(parts) > 1 else ""
    # link Mark Forkun's first mention to his substack
    mark_link = '<a href="https://substack.com/@markforkun">Mark Forkun</a>'
    pre_html = pre_html.replace("Mark Forkun", mark_link, 1)

    with sync_playwright() as p:
        ctx = p.chromium.launch_persistent_context(
            PROFILE, channel="chrome", headless=False,
            args=["--disable-blink-features=AutomationControlled"],
        )
        try:
            ctx.grant_permissions(["clipboard-read", "clipboard-write", "clipboard-sanitized-write"])
        except Exception:
            pass
        page = ctx.new_page()
        page.goto("https://ahmedredwan.substack.com/publish/post/new", wait_until="domcontentloaded")
        page.wait_for_timeout(6000)
        if "sign-in" in page.url:
            print("LOGIN-WALL"); ctx.close(); sys.exit(5)
        print("editor:", page.url, flush=True)

        page.fill('textarea[data-testid="post-title"]', title)
        page.fill('textarea.subtitle', subtitle)
        print("title+subtitle done", flush=True)

        editor = page.locator('[data-testid="editor"]')
        editor.click()
        page.wait_for_timeout(400)

        # 1. header image via paste event carrying the file
        if image and os.path.exists(image):
            try:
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
                ok = page.evaluate("""() => !!document.querySelector('[data-testid="editor"] img')""")
                print("image inserted:", ok, flush=True)
                page.keyboard.press("Control+End")
                page.wait_for_timeout(300)
                page.keyboard.press("Enter")
            except Exception as e:
                print("image insert failed:", str(e)[:200], flush=True)
        page.screenshot(path="step2-image.png")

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

        # 2. pre-video body
        paste_html(pre_html)
        print("pre-video pasted", flush=True)

        # 3. video embed: paste bare URL on its own line, wait for conversion
        page.keyboard.press("Enter")
        paste_text(video)
        page.wait_for_timeout(500)
        page.keyboard.press("Enter")
        page.wait_for_timeout(6000)
        page.screenshot(path="step3-embed.png")
        has_iframe = page.evaluate("""() => !!document.querySelector('[data-testid="editor"] iframe, .ProseMirror iframe')""")
        print("embed iframe present:", has_iframe, flush=True)

        # 4. post-video body
        if post_html:
            paste_html(post_html)
        page.wait_for_timeout(600)
        page.screenshot(path="step4-full.png")
        print("assembled; url:", page.url, flush=True)

        # 5. Mark Forkun mention in the footer: find footer text, append mention at end of doc
        # type at document end: newline + mention attempt
        page.keyboard.press("Control+End")
        # attempt @mention inline at end of footer: simpler - separate line
        page.keyboard.press("Enter")
        page.keyboard.type("With thanks to ", delay=20)
        page.keyboard.type("@", delay=20)
        page.wait_for_timeout(1200)
        page.keyboard.type("Mark Forkun", delay=30)
        page.wait_for_timeout(2500)
        page.screenshot(path="step5-mention.png")
        # try to pick the first mention suggestion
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
            # fallback: Enter key to pick first suggestion if popup open
            page.keyboard.press("Enter")
            page.wait_for_timeout(400)
        print("mention picked:", picked, flush=True)
        page.screenshot(path="step6-final.png")

        if do_publish:
            page.locator('button:has-text("Continue")').first.click()
            page.wait_for_timeout(3500)
            page.screenshot(path="step7-publish-dialog.png")
            btn = page.locator('button:has-text("Send to everyone now"), button:has-text("Publish")').first
            btn.click()
            page.wait_for_timeout(6000)
            page.screenshot(path="step8-published.png")
            print("PUBLISHED; url:", page.url, flush=True)
        else:
            print("DRAFT ONLY (no --publish)", flush=True)
        time.sleep(1)
        ctx.close()

if __name__ == "__main__":
    main()
