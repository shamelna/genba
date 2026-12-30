import sys
sys.stdout.reconfigure(encoding='utf-8')
from playwright.sync_api import sync_playwright
PROFILE = r"C:\Users\eng_a\AppData\Local\ms-playwright-mcp\substack-daily"
VIDEO = r"D:\junctions\genba-ikigai\promo\webinar-clips\clip-a-final.mp4"
CAPTION = "AI just gave you back an hour every week. Who decides where it goes?\n\nJoin me and Mark Forkun live — Thursday 7 January, 21:00 CET, one hour on leading people through AI uncertainty and the role of the 16 Habits.\n\nRecording and a certificate of attendance signed by Mark for every registrant.\n\nSeats: https://genba.kaizenacademy.education/course/webinar/"

with sync_playwright() as p:
    ctx = p.chromium.launch_persistent_context(PROFILE, channel="chrome", headless=False,
        args=["--disable-blink-features=AutomationControlled"])
    page = ctx.new_page()
    page.goto("https://substack.com/home", wait_until="domcontentloaded")
    page.wait_for_timeout(7000)
    page.locator('text=What\'s on your mind').first.click()
    page.wait_for_timeout(3000)
    comp = page.locator('div:has(> button:has-text("Post"))').last
    # attach video first (composer keeps media above text)
    svgs = comp.locator('svg')
    try:
        with page.expect_file_chooser(timeout=5000) as fc:
            svgs.nth(1).click()
        fc.value.set_files(VIDEO)
        print("video attached", flush=True)
    except Exception as e:
        print("fc fail:", str(e)[:100], flush=True)
    page.wait_for_timeout(25000)
    # caption
    ed = comp.locator('[contenteditable="true"], textarea').first
    ed.click()
    page.keyboard.type(CAPTION, delay=4)
    page.wait_for_timeout(1000)
    page.screenshot(path="nb4-ready.png")
    btn = page.locator('button:has-text("Post")')
    btn.first.click()
    print("POST clicked", flush=True)
    page.wait_for_timeout(8000)
    page.screenshot(path="nb5-posted.png")
    print("url:", page.url, flush=True)
    ctx.close()
