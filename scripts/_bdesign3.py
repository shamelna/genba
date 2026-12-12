from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.connect_over_cdp("http://localhost:9444")
    ctx = b.contexts[0]
    page = next(pg for pg in ctx.pages if "site/pages" in pg.url)
    print(page.evaluate("""() => {
      const sel = [...document.querySelectorAll('select')].map(s=>s.value).join(',');
      const nums = [...document.querySelectorAll('input[type=number],input[type=range]')].map(i=>i.value).join(',');
      const cols = [...document.querySelectorAll('input')].filter(i=>/color|#/.test(i.value)).map(i=>i.value).join(',');
      return 'sel:'+sel+' nums:'+nums+' colors:'+cols;
    }"""))
    # back button
    page.locator('[data-testid="back-button"]').click()
    page.wait_for_timeout(2000)
    print(page.evaluate("document.body.innerText")[:300])
