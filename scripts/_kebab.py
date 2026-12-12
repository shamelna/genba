from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.connect_over_cdp("http://localhost:9444")
    ctx = b.contexts[0]
    page = next(pg for pg in ctx.pages if "site/pages" in pg.url)
    page.wait_for_timeout(1500)
    # find buttons in the left panel next to block names
    print(page.evaluate("""() => {
      const rows = [...document.querySelectorAll('*')].filter(e =>
        /Course Curriculum|Pricing|Featured Products/.test(e.innerText||'') &&
        e.querySelector('button') && (e.innerText||'').length < 60);
      const r = rows[rows.length-1];
      if (!r) return 'no row';
      const btns = [...r.querySelectorAll('button')].map(x => x.outerHTML.slice(0,150));
      return r.tagName + ' btns:' + btns.join(' || ');
    }"""))
    # click the kebab (last button in the Pricing row)
    row = page.get_by_text("Pricing", exact=True).first.locator("xpath=..")
    btn = row.locator("button").last
    btn.click()
    page.wait_for_timeout(1500)
    print("=== after kebab ===")
    print(page.evaluate("document.body.innerText").split("Kaizen Academy")[0][-400:])
