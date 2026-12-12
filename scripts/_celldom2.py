from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.connect_over_cdp("http://localhost:9444")
    ctx = b.contexts[0]
    page = next(pg for pg in ctx.pages if "site/pages" in pg.url)
    if page.locator('div[data-name="headingText____data____0____richText"]').count() == 0:
        page.locator('[data-testid="draggable-item"]').nth(0).click()
        page.wait_for_timeout(1500)
    print(page.evaluate("""() => {
      const h = document.querySelector('div[data-name="headingText____data____0____richText"]');
      return h ? h.outerHTML.slice(0, 1200) : 'not found';
    }"""))
