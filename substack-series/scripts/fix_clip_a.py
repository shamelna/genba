import os
from playwright.sync_api import sync_playwright
PROFILE = r"C:\Users\eng_a\AppData\Local\ms-playwright-mcp\substack-daily"
VIDEO = r"D:\junctions\genba-ikigai\promo\webinar-clips\clip-a-final.mp4"

with sync_playwright() as p:
    ctx = p.chromium.launch_persistent_context(PROFILE, channel="chrome", headless=False,
        args=["--disable-blink-features=AutomationControlled"])
    page = ctx.new_page()
    # open the published post in the editor
    page.goto("https://ahmedredwan.substack.com/publish/post/231599890", wait_until="domcontentloaded")
    page.wait_for_timeout(7000)
    page.screenshot(path="fx1-editor.png")
    print("url:", page.url, flush=True)

    # place cursor after second paragraph (where video should go): put at doc start region
    ed = page.locator('[data-testid="editor"]')
    ed.click()
    # go to end of the intro block: use keyboard - Ctrl+Home then down twice
    page.keyboard.press("Control+Home"); page.wait_for_timeout(300)
    page.keyboard.press("End"); page.wait_for_timeout(200)
    page.keyboard.press("Enter"); page.wait_for_timeout(300)

    # video toolbar button -> file input
    vid_btn = page.locator('button[aria-label*="ideo"], button[title*="ideo"], button:has(svg.lucide-video), button:has(svg.lucide-film)')
    print("video buttons:", vid_btn.count(), flush=True)
    if vid_btn.count():
        vid_btn.first.click()
        page.wait_for_timeout(1500)
    # find any file input and upload
    fi = page.locator('input[type="file"]')
    print("file inputs:", fi.count(), flush=True)
    if fi.count():
        fi.first.set_input_files(VIDEO)
        page.wait_for_timeout(15000)
    ok = page.evaluate("""() => !!document.querySelector('[data-testid="editor"] video, .ProseMirror video, [data-testid="editor"] .video, .ProseMirror iframe')""")
    print("video now present:", ok, flush=True)
    page.screenshot(path="fx2-video.png")

    # real @mention: go to end, newline, type @Mark Forkun, pick suggestion
    page.keyboard.press("Control+End"); page.wait_for_timeout(300)
    page.keyboard.press("Enter"); page.wait_for_timeout(300)
    page.keyboard.type("With thanks to ", delay=20)
    page.keyboard.type("@", delay=20)
    page.wait_for_timeout(1200)
    page.keyboard.type("Mark Forkun", delay=30)
    page.wait_for_timeout(3000)
    page.screenshot(path="fx3-mention.png")
    picked = False
    for sel in ['.mention-list button', '[data-testid*="mention"] button', '.popover-menu button',
                '[role="listbox"] [role="option"]', '.mentions-menu button', '[class*="mention"] li', '[class*="suggestion"]']:
        try:
            el = page.locator(sel).first
            if el.is_visible(timeout=700):
                el.click(); picked = True; print("mention via", sel, flush=True); break
        except Exception:
            pass
    if not picked:
        page.keyboard.press("Enter"); page.wait_for_timeout(500)
    print("mention picked:", picked, flush=True)

    # update/save the published post
    page.screenshot(path="fx4-final.png")
    for label in ["Update", "Save", "Continue"]:
        b = page.locator(f'button:has-text("{label}")')
        if b.count():
            b.first.click(); print("clicked:", label, flush=True); break
    page.wait_for_timeout(4000)
    page.screenshot(path="fx5-saved.png")
    print("final url:", page.url, flush=True)
    ctx.close()
