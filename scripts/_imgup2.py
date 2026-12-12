from playwright.sync_api import sync_playwright

IMG = r"C:\Users\eng_a\Documents\Genba Ikigai\design-system\imagery\photography\dusk-cairn-on-water.jpg"
with sync_playwright() as p:
    b = p.chromium.connect_over_cdp("http://localhost:9444")
    ctx = b.contexts[0]
    page = next(pg for pg in ctx.pages if "site/pages" in pg.url)
    cont = page.locator('div[data-name="imageUrl____data____imageUpload"]')
    cont.hover()
    page.wait_for_timeout(800)
    btn = cont.locator('button[data-testid="action"]')
    try:
        with page.expect_file_chooser(timeout=8000) as fc:
            btn.click(force=True)
        fc.value.set_files(IMG)
        print("file chooser upload")
    except Exception as e:
        print("no chooser:", str(e)[:150])
        print(page.evaluate("document.body.innerText")[:1000])
    page.wait_for_timeout(10000)
    print("BG:", page.evaluate(
        "document.querySelector('div[data-name=\"imageUrl____data____imageUpload\"]')?.style.backgroundImage"))
