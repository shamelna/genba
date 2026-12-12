from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.connect_over_cdp("http://localhost:9444")
    ctx = b.contexts[0]
    page = next(pg for pg in ctx.pages if "site/pages" in pg.url)

    # Background Color -> deep navy
    lab = page.get_by_text("Background Color", exact=True).first
    inp = lab.locator("xpath=following::input[1]")
    inp.click(); inp.fill("#0F172A"); inp.press("Enter")
    page.wait_for_timeout(1000)

    # Center text alignment
    page.get_by_text("Center", exact=True).first.click()
    page.wait_for_timeout(800)

    # Button border radius -> 8 (number input in BUTTON section)
    page.evaluate("""() => {
      const lab = [...document.querySelectorAll('h5,label,div,span')].find(e =>
        e.children.length === 0 && e.innerText?.trim() === 'Border Radius');
      if (lab) {
        const sec = lab.closest('div');
        const inp = sec.parentElement.querySelector('input[type=number], input[type=range]');
        if (inp) { inp.value = '8'; inp.dispatchEvent(new Event('input', {bubbles:true}));
                   inp.dispatchEvent(new Event('change', {bubbles:true})); }
      }
    }""")
    page.wait_for_timeout(1200)
    print("design set")
    # back to block list
    page.evaluate("""() => {
      const c = [...document.querySelectorAll('button')].find(e => e.dataset.testid === 'back-button');
      if (c) c.click();
    }""")
    page.wait_for_timeout(2000)
    print(page.evaluate("document.body.innerText")[:400])
