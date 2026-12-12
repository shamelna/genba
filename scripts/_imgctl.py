from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.connect_over_cdp("http://localhost:9444")
    ctx = b.contexts[0]
    page = next(pg for pg in ctx.pages if "site/pages" in pg.url)
    print(page.evaluate("""() => {
      const lab = [...document.querySelectorAll('*')].find(e =>
        e.children.length === 0 && e.innerText?.trim() === 'Background Image');
      if (!lab) return 'label not found';
      let n = lab;
      for (let i = 0; i < 5; i++) { n = n.parentElement; if (!n) break; }
      return n ? n.outerHTML.slice(0, 2500) : 'no parent';
    }"""))
