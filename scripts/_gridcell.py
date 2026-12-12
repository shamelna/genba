from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.connect_over_cdp("http://localhost:9444")
    ctx = b.contexts[0]
    page = next(pg for pg in ctx.pages if "site/pages" in pg.url)
    page.get_by_text("Text With Image 1", exact=True).first.click()
    page.wait_for_timeout(2500)
    print(page.evaluate("document.body.innerText")[:2000])
    print("=== inputs ===")
    print(page.evaluate(
        "[...document.querySelectorAll('input,select,textarea')].map(i=>i.tagName+':'+(i.name||'')+':'+(i.value||''))"))
    print("=== ql editors ===")
    print(page.evaluate("[...document.querySelectorAll('.ql-editor')].map(e=>e.innerText.slice(0,40))"))
