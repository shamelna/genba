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
    page.goto("https://ahmedredwan.substack.com/s/notes", wait_until="domcontentloaded")
    page.wait_for_timeout(6000)
    if "sign-in" in page.url or page.locator('text=What\'s on your mind').count()==0:
        page.goto("https://substack.com/home", wait_until="domcontentloaded")
        page.wait_for_timeout(6000)
    page.screenshot(path="nt1-home.png")
    comp = page.locator('text=What\'s on your mind')
    print("composer:", comp.count(), "url:", page.url, flush=True)
    comp.first.click()
    page.wait_for_timeout(2500)
    # video button
    vid = page.locator('button:has(svg.lucide-video), [aria-label*="ideo" i], [title*="ideo" i]')
    print("video buttons:", vid.count(), flush=True)
    if vid.count():
        vid.first.click(); page.wait_for_timeout(1800)
    page.screenshot(path="nt2b.png")
    inputs = page.locator('input[type="file"]')
    tgt = None
    for i in range(inputs.count()):
        acc = (inputs.nth(i).get_attribute("accept") or "").lower()
        print("input", i, acc[:50], flush=True)
        if "video" in acc or "mp4" in acc: tgt = inputs.nth(i)
    if tgt is None and inputs.count(): tgt = inputs.first
    tgt.set_input_files(VIDEO)
    print("uploading...", flush=True)
    page.wait_for_timeout(20000)
    page.screenshot(path="nt3-upload.png")
    ed = page.locator('[contenteditable="true"]').first
    ed.click()
    page.keyboard.type(CAPTION, delay=5)
    page.wait_for_timeout(800)
    page.screenshot(path="nt4-caption.png")
    btn = page.locator('button:has-text("Post")')
    print("post enabled:", btn.first.is_enabled() if btn.count() else None, flush=True)
    ctx.close()
