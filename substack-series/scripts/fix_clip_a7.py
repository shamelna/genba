from playwright.sync_api import sync_playwright
PROFILE = r"C:\Users\eng_a\AppData\Local\ms-playwright-mcp\substack-daily"
VIDEO = r"D:\junctions\genba-ikigai\promo\webinar-clips\clip-a-final.mp4"
with sync_playwright() as p:
    ctx = p.chromium.launch_persistent_context(PROFILE, channel="chrome", headless=False,
        args=["--disable-blink-features=AutomationControlled"])
    page = ctx.new_page()
    page.goto("https://ahmedredwan.substack.com/publish/post/231599890", wait_until="domcontentloaded")
    page.wait_for_timeout(9000)
    # click into the empty paragraph after "Not the software. You."
    ed = page.locator('[data-testid="editor"]')
    ed.click()
    page.keyboard.press("Control+Home"); page.wait_for_timeout(400)
    page.keyboard.press("End"); page.wait_for_timeout(300)
    page.keyboard.press("Enter"); page.wait_for_timeout(400)
    page.locator('button:has(svg.lucide-video), button[aria-label*="ideo"], button[title*="ideo"]').first.click()
    page.wait_for_timeout(1800)
    inputs = page.locator('input[type="file"]')
    target = None
    for i in range(inputs.count()):
        acc = (inputs.nth(i).get_attribute("accept") or "").lower()
        if "video" in acc: target = inputs.nth(i)
    if target is None: target = inputs.nth(inputs.count()-1)
    target.set_input_files(VIDEO)
    print("upload started", flush=True)
    for _ in range(40):
        ins = page.locator('button:has-text("Insert")')
        if ins.count() and ins.first.is_enabled():
            ins.first.click(); print("Insert clicked", flush=True); break
        page.wait_for_timeout(2000)
    # wait for video element with transcoded poster in editor
    for _ in range(30):
        st = page.evaluate("""() => {
            const v = document.querySelector('[data-testid=editor] video');
            return v ? {vid: v.dataset.videoId || null, poster: (v.poster||'').slice(0,60)} : null;
        }""")
        if st and st["vid"]: break
        page.wait_for_timeout(2000)
    print("video state:", st, flush=True)
    page.wait_for_timeout(5000)   # let autosave commit the node
    page.screenshot(path="fx9-video.png")
    # now Update -> Update now
    page.locator('[data-testid="editor"]').click()
    page.keyboard.press("Escape")
    page.locator('button:has-text("Update")').first.click()
    page.wait_for_timeout(3500)
    page.locator('button:has-text("Update now")').first.click()
    print("update now", flush=True)
    page.wait_for_timeout(9000)
    print("url:", page.url, flush=True)
    ctx.close()
