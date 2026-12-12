from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.connect_over_cdp("http://localhost:9444")
    ctx = b.contexts[0]
    page = next(pg for pg in ctx.pages if "site/pages" in pg.url)
    page.locator('[data-testid="draggable-item"]').first.click()
    page.wait_for_timeout(2000)
    print(page.evaluate("document.body.innerText")[:2500])
    print("=== named inputs ===")
    print(page.evaluate(
        "[...document.querySelectorAll('input[name],select[name]')].map(i=>i.name+'='+i.value)"))
