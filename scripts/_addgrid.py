import sys
sys.path.insert(0, r"C:\Users\eng_a\Documents\Genba Ikigai\scripts")
from addblock_lib import add_block
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    b = p.chromium.connect_over_cdp("http://localhost:9444")
    ctx = b.contexts[0]
    page = next(pg for pg in ctx.pages if "site/pages" in pg.url)
    page.get_by_text("ADD", exact=True).first.click()
    page.wait_for_timeout(3000)
    print(page.evaluate("document.body.innerText")[:3000])
