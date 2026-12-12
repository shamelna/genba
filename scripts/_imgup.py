from playwright.sync_api import sync_playwright

IMG = r"C:\Users\eng_a\Documents\Genba Ikigai\design-system\imagery\photography\dusk-cairn-on-water.jpg"
with sync_playwright() as p:
    b = p.chromium.connect_over_cdp("http://localhost:9444")
    ctx = b.contexts[0]
    page = next(pg for pg in ctx.pages if "site/pages" in pg.url)
    btn = page.locator('div[data-name="imageUrl____data____imageUpload"] '
                       'button[data-testid="action"]')
    try:
        with page.expect_file_chooser(timeout=8000) as fc:
            btn.click()
        fc.value.set_files(IMG)
        print("file chooser upload")
    except Exception as e:
        print("no chooser:", str(e)[:100])
        btn.click()
        page.wait_for_timeout(3000)
        print(page.evaluate("document.body.innerText")[:1200])
    page.wait_for_timeout(8000)
    print("BG:", page.evaluate(
        "document.querySelector('div[data-name=\"imageUrl____data____imageUpload\"]')?.style.backgroundImage"))
