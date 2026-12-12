from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.connect_over_cdp("http://localhost:9444")
    ctx = b.contexts[0]
    page = next(pg for pg in ctx.pages if "site/pages" in pg.url)
    print(page.evaluate("""() =>
      [...document.querySelectorAll('[data-testid]')].map(e => e.dataset.testid)
        .filter(t => /block|cell|image|text/i.test(t)).join('\\n')"""))
    # click the first cell button
    page.locator('[data-testid^="block-item-"]').first.click()
    page.wait_for_timeout(2000)
    print("=== after click ===")
    print(page.evaluate("document.body.innerText")[:1500])
