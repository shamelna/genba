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
    page.goto("https://substack.com/home", wait_until="domcontentloaded")
    page.wait_for_timeout(7000)
    page.locator('text=What\'s on your mind').first.click()
    page.wait_for_timeout(3000)
    page.screenshot(path="nb1-composer.png")
    # enumerate buttons inside the open dialog/composer
    dlg = page.locator('[role="dialog"], [data-modal-role], .modal, [class*="composer"]').last
    btns = page.locator('button')
    n = btns.count()
    print("buttons:", n, flush=True)
    labels = []
    for i in range(n):
        try:
            b = btns.nth(i)
            lab = b.get_attribute("aria-label") or b.get_attribute("title") or (b.inner_text() or "")[:20]
            svg = b.inner_html()[:80]
            labels.append((i, lab, 'video' in svg.lower() or 'lucide-video' in svg))
        except Exception: pass
    for i,lab,isv in labels:
        if lab or isv: print(i, repr(lab), isv, flush=True)
    # file inputs
    fi = page.locator('input[type="file"]')
    print("file inputs:", fi.count(), flush=True)
    for i in range(fi.count()):
        print(" accept:", fi.nth(i).get_attribute("accept"), flush=True)
    page.screenshot(path="nb2-inspect.png")
    ctx.close()
