from playwright.sync_api import sync_playwright
import sys

URL = sys.argv[1] if len(sys.argv) > 1 else \
    "https://academy.continuousimprovement.education/admin/site"
SHOT = sys.argv[2] if len(sys.argv) > 2 else \
    r"C:\Users\eng_a\AppData\Local\Temp\gi_nav.png"

with sync_playwright() as p:
    b = p.chromium.connect_over_cdp("http://localhost:9444")
    ctx = b.contexts[0]
    page = ctx.new_page()
    page.goto(URL, wait_until="domcontentloaded", timeout=60000)
    page.wait_for_timeout(6000)
    print("URL:", page.url)
    print("BODY:", page.evaluate(
        "document.body ? document.body.innerText.slice(0,1500) : ''"))
    page.screenshot(path=SHOT)
