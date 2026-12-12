from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.connect_over_cdp("http://localhost:9444")
    ctx = b.contexts[0]
    page = next(pg for pg in ctx.pages if "site/pages" in pg.url)
    print(page.evaluate("""() => {
      const h = document.querySelector('div[data-name="headingText____data____0____richText"]');
      return h ? h.outerHTML.slice(0, 1500) : 'not found';
    }"""))
