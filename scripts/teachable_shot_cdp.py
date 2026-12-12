from playwright.sync_api import sync_playwright
import base64, sys

OUT = sys.argv[1] if len(sys.argv) > 1 else r"C:\Users\eng_a\AppData\Local\Temp\gi_live2.png"
SCROLL_TO = int(sys.argv[2]) if len(sys.argv) > 2 else 0

with sync_playwright() as p:
    b = p.chromium.connect_over_cdp("http://localhost:9444")
    ctx = b.contexts[0]
    page = next(pg for pg in ctx.pages if "private_pages" in pg.url)
    page.evaluate(f"window.scrollTo(0, {SCROLL_TO})")
    page.wait_for_timeout(1200)
    s = ctx.new_cdp_session(page)
    shot = s.send("Page.captureScreenshot", {"format": "png"})
    open(OUT, "wb").write(base64.b64decode(shot["data"]))
    print("saved", OUT)
