from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.connect_over_cdp("http://localhost:9444")
    ctx = b.contexts[0]
    page = next(pg for pg in ctx.pages if "site/pages" in pg.url)
    page.goto("https://academy.continuousimprovement.education/admin/site/pages/20207690/edit",
              wait_until="domcontentloaded", timeout=60000)
    page.wait_for_timeout(5000)
    print(page.evaluate("""() => {
      const drags = [...document.querySelectorAll('[draggable]')].map(e => ({
        tag: e.tagName, drag: e.draggable, cls: String(e.className).slice(0,80),
        txt: (e.innerText||'').slice(0,40)}));
      return JSON.stringify(drags, null, 1);
    }"""))
