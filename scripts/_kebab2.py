from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.connect_over_cdp("http://localhost:9444")
    ctx = b.contexts[0]
    page = next(pg for pg in ctx.pages if "site/pages" in pg.url)
    page.wait_for_timeout(1500)
    btn = page.locator('[data-testid="block-item-Pricing"]'
                       ).locator("xpath=../..").locator(
                           '[data-test="menu-dropdown-button"], '
                           '[data-testid="menu-dropdown-button"]').first
    print("btn count:", btn.count())
    btn.click()
    page.wait_for_timeout(1500)
    print(page.evaluate("""() => {
      const menus = [...document.querySelectorAll(
        '[role=menu], [role=listbox], [class*=dropdown], [class*=menu], [class*=popover]')]
        .filter(e => e.offsetHeight > 0)
        .map(e => (String(e.className).slice(0,60) + ' :: ' + (e.innerText||'').slice(0,150)));
      return menus.join('\\n') || 'no menu found';
    }"""))
