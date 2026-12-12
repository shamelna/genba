from playwright.sync_api import sync_playwright
import sys

BLOCK = sys.argv[1] if len(sys.argv) > 1 else "Banner"

with sync_playwright() as p:
    b = p.chromium.connect_over_cdp("http://localhost:9444")
    ctx = b.contexts[0]
    page = next(pg for pg in ctx.pages if "site/pages" in pg.url)
    page.get_by_text("Add New Block", exact=True).first.click()
    page.wait_for_timeout(2000)
    page.get_by_text(BLOCK, exact=True).first.click()
    page.wait_for_timeout(3000)
    print("=== content after adding", BLOCK, "===")
    print(page.evaluate("document.body.innerText")[:3000])
    print("=== inputs ===")
    print(page.evaluate(
        "[...document.querySelectorAll('input,textarea')].map(i=>i.tagName+':'+(i.type||'')+':'+(i.placeholder||'')+':'+(i.value||''))"))
