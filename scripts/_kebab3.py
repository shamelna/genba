from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.connect_over_cdp("http://localhost:9444")
    ctx = b.contexts[0]
    page = next(pg for pg in ctx.pages if "site/pages" in pg.url)
    page.keyboard.press("Escape")
    page.wait_for_timeout(800)
    print(page.evaluate("""() => {
      const item = document.querySelector('[data-testid="block-item-Pricing"]');
      let row = item;
      for (let i = 0; i < 6 && row.parentElement; i++) row = row.parentElement;
      return row.outerHTML.slice(0, 3000);
    }"""))
