import sys
sys.stdout.reconfigure(encoding='utf-8')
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

    # the composer portal = element holding the Post button
    comp = page.locator('div:has(> button:has-text("Post"))').last
    svgs = comp.locator('svg')
    print("svgs in composer:", svgs.count(), flush=True)
    fis = comp.locator('input[type="file"]')
    print("file inputs in composer:", fis.count(), flush=True)
    for i in range(fis.count()):
        print(" accept:", fis.nth(i).get_attribute("accept"), flush=True)

    # try hidden inputs in whole page too
    allfis = page.locator('input[type="file"]')
    print("all file inputs:", allfis.count(), flush=True)
    for i in range(allfis.count()):
        print("  all accept:", allfis.nth(i).get_attribute("accept"), flush=True)

    # click 2nd toolbar icon (video) and catch the file chooser
    try:
        with page.expect_file_chooser(timeout=5000) as fc:
            svgs.nth(1).click()
        fc.value.set_files(VIDEO)
        print("video attached via filechooser", flush=True)
    except Exception as e:
        print("filechooser failed:", str(e)[:120], flush=True)
        # fallback: set on video-accepting input
        for i in range(allfis.count()):
            if "video" in (allfis.nth(i).get_attribute("accept") or "").lower():
                allfis.nth(i).set_input_files(VIDEO)
                print("set via input", i, flush=True)
                break
    page.wait_for_timeout(25000)
    page.screenshot(path="nb3-upload.png")
    ctx.close()
