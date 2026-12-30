from playwright.sync_api import sync_playwright
PROFILE = r"C:\Users\eng_a\AppData\Local\ms-playwright-mcp\substack-daily"
VIDEO = r"D:\junctions\genba-ikigai\promo\webinar-clips\clip-a-final.mp4"

with sync_playwright() as p:
    ctx = p.chromium.launch_persistent_context(PROFILE, channel="chrome", headless=False,
        args=["--disable-blink-features=AutomationControlled"])
    page = ctx.new_page()
    page.goto("https://ahmedredwan.substack.com/publish/post/231599890", wait_until="domcontentloaded")
    page.wait_for_timeout(7000)

    ed = page.locator('[data-testid="editor"]')
    ed.click()
    # cursor after first paragraph ("Not the software. You." end): Ctrl+Home, End, Enter
    page.keyboard.press("Control+Home"); page.wait_for_timeout(300)
    page.keyboard.press("End"); page.wait_for_timeout(200)
    page.keyboard.press("Enter"); page.wait_for_timeout(400)

    page.locator('button:has(svg.lucide-video), button[aria-label*="ideo"], button[title*="ideo"]').first.click()
    page.wait_for_timeout(1800)
    page.screenshot(path="fx2b-modal.png")

    # the modal's own file input — pick by accept attr or last input
    inputs = page.locator('input[type="file"]')
    print("file inputs:", inputs.count(), flush=True)
    target = None
    for i in range(inputs.count()):
        acc = inputs.nth(i).get_attribute("accept") or ""
        print(" input", i, "accept:", acc[:60], flush=True)
        if "video" in acc or "mp4" in acc or "MOV" in acc.upper() or "mov" in acc.lower():
            target = inputs.nth(i)
    if target is None and inputs.count():
        target = inputs.nth(inputs.count()-1)
    target.set_input_files(VIDEO)
    print("uploading...", flush=True)
    page.wait_for_timeout(4000)
    # wait for Insert enabled then click
    for _ in range(30):
        ins = page.locator('button:has-text("Insert")')
        if ins.count() and ins.first.is_enabled():
            ins.first.click(); print("Insert clicked", flush=True); break
        page.wait_for_timeout(2000)
    page.wait_for_timeout(8000)
    ok = page.evaluate("""() => !!document.querySelector('[data-testid="editor"] video, .ProseMirror video, .ProseMirror [class*="video"]')""")
    print("video present:", ok, flush=True)
    page.screenshot(path="fx2b-inserted.png")

    # mention
    page.keyboard.press("Control+End"); page.wait_for_timeout(300)
    page.keyboard.press("Enter"); page.wait_for_timeout(300)
    page.keyboard.type("With thanks to ", delay=20)
    page.keyboard.type("@", delay=20)
    page.wait_for_timeout(1500)
    page.keyboard.type("Mark Forkun", delay=30)
    page.wait_for_timeout(3500)
    page.screenshot(path="fx3b-mention.png")
    picked = False
    for sel in ['.mention-list button', '[data-testid*="mention"] button', '.popover-menu button',
                '[role="listbox"] [role="option"]', '[class*="mention"] li',
                '[class*="suggestion"] [role="option"]', 'ul[role="listbox"] li']:
        try:
            el = page.locator(sel).first
            if el.is_visible(timeout=700):
                el.click(); picked = True; print("mention via", sel, flush=True); break
        except Exception:
            pass
    if not picked:
        page.keyboard.press("Enter"); page.wait_for_timeout(500)
    print("mention picked:", picked, flush=True)
    page.screenshot(path="fx4b-final.png")

    page.locator('button:has-text("Update")').first.click()
    page.wait_for_timeout(5000)
    page.screenshot(path="fx5b-saved.png")
    print("done; url:", page.url, flush=True)
    ctx.close()
