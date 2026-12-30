from playwright.sync_api import sync_playwright
PROFILE = r"C:\Users\eng_a\AppData\Local\ms-playwright-mcp\substack-daily"
VIDEO = r"D:\junctions\genba-ikigai\promo\webinar-clips\clip-a-final.mp4"
CAPTION = """AI just gave you back an hour every week. Who decides where it goes?

Join me and Mark Forkun live — Thursday 7 January, 21:00 CET, one hour on leading people through AI uncertainty and the role of the 16 Habits.

Recording and a certificate of attendance signed by Mark for every registrant.

Seats: https://genba.kaizenacademy.education/course/webinar/"""

with sync_playwright() as p:
    ctx = p.chromium.launch_persistent_context(PROFILE, channel="chrome", headless=False,
        args=["--disable-blink-features=AutomationControlled"])
    page = ctx.new_page()
    page.goto("https://ahmedredwan.substack.com/", wait_until="domcontentloaded")
    page.wait_for_timeout(7000)
    page.screenshot(path="nt1-home.png")
    # open the note composer
    page.locator('text=What\'s on your mind').first.click()
    page.wait_for_timeout(2500)
    page.screenshot(path="nt2-composer.png")
    # attach video via the circled video button
    vid = page.locator('button:has(svg.lucide-video), [aria-label*="ideo"], [title*="ideo"]')
    print("video buttons:", vid.count(), flush=True)
    if vid.count():
        vid.first.click(); page.wait_for_timeout(1500)
    inputs = page.locator('input[type="file"]')
    tgt = None
    for i in range(inputs.count()):
        acc = (inputs.nth(i).get_attribute("accept") or "").lower()
        if "video" in acc or "mp4" in acc: tgt = inputs.nth(i)
    if tgt is None and inputs.count(): tgt = inputs.first
    tgt.set_input_files(VIDEO)
    print("uploading", flush=True)
    page.wait_for_timeout(15000)
    page.screenshot(path="nt3-upload.png")
    # type caption
    ed = page.locator('[contenteditable="true"]').first
    ed.click()
    page.keyboard.type(CAPTION, delay=5)
    page.wait_for_timeout(800)
    page.screenshot(path="nt4-caption.png")
    # post
    btn = page.locator('button:has-text("Post")')
    print("post enabled:", btn.first.is_enabled() if btn.count() else None, flush=True)
    ctx.close()
