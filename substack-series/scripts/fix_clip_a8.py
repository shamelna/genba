from playwright.sync_api import sync_playwright
PROFILE = r"C:\Users\eng_a\AppData\Local\ms-playwright-mcp\substack-daily"
with sync_playwright() as p:
    ctx = p.chromium.launch_persistent_context(PROFILE, channel="chrome", headless=False,
        args=["--disable-blink-features=AutomationControlled"])
    page = ctx.new_page()
    page.goto("https://ahmedredwan.substack.com/publish/post/231599890", wait_until="domcontentloaded")
    page.wait_for_timeout(9000)
    ed = page.locator('[data-testid="editor"]')
    ed.click()
    page.keyboard.press("Control+Home"); page.wait_for_timeout(400)
    page.keyboard.press("End"); page.wait_for_timeout(300)
    page.keyboard.press("Enter"); page.wait_for_timeout(400)
    page.locator('button:has(svg.lucide-video), button[aria-label*="ideo"], button[title*="ideo"]').first.click()
    page.wait_for_timeout(2000)
    # trigger the previous-upload dialog path: click drop zone area first? Try direct: the modal's browse input may reuse.
    # If the "previous upload" dialog is already up:
    if page.locator('button:has-text("Use previous upload")').count():
        page.locator('button:has-text("Use previous upload")').first.click()
        print("used previous upload", flush=True)
    else:
        # set a dummy file to trigger the dialog then choose previous
        inputs = page.locator('input[type="file"]')
        tgt = None
        for i in range(inputs.count()):
            if "video" in ((inputs.nth(i).get_attribute("accept") or "").lower()): tgt = inputs.nth(i)
        tgt.set_input_files(r"D:\junctions\genba-ikigai\promo\webinar-clips\clip-a-final.mp4")
        page.wait_for_timeout(2500)
        if page.locator('button:has-text("Use previous upload")').count():
            page.locator('button:has-text("Use previous upload")').first.click()
            print("used previous upload (after re-pick)", flush=True)
        else:
            print("no previous-upload dialog", flush=True)
    page.wait_for_timeout(3000)
    for _ in range(30):
        ins = page.locator('button:has-text("Insert")')
        if ins.count() and ins.first.is_enabled():
            ins.first.click(); print("Insert clicked", flush=True); break
        page.wait_for_timeout(2000)
    for _ in range(30):
        st = page.evaluate("""() => {const v=document.querySelector('[data-testid=editor] video');return v?(v.dataset.videoId||'yes'):null;}""")
        if st: break
        page.wait_for_timeout(2000)
    print("video in editor:", st, flush=True)
    page.wait_for_timeout(6000)
    page.screenshot(path="fx10-video.png")
    page.keyboard.press("Escape")
    page.locator('button:has-text("Update")').first.click()
    page.wait_for_timeout(3500)
    page.locator('button:has-text("Update now")').first.click()
    print("update now", flush=True)
    page.wait_for_timeout(9000)
    print("url:", page.url, flush=True)
    ctx.close()
