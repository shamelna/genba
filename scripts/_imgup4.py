from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    b = p.chromium.connect_over_cdp("http://localhost:9444")
    ctx = b.contexts[0]
    page = next(pg for pg in ctx.pages if "site/pages" in pg.url)

    page.get_by_text("Upload 1 file", exact=True).click()
    page.wait_for_timeout(10000)
    print("BG:", page.evaluate(
        "document.querySelector('div[data-name=\"imageUrl____data____imageUpload\"]')?.style.backgroundImage"))

    # set pricing plan for the checkout button
    sels = page.locator("select")
    for i in range(sels.count()):
        opts = sels.nth(i).locator("option").all_inner_texts()
        print(i, opts)
        if any("$999" in o for o in opts):
            sels.nth(i).select_option(label="$999")
            print("selected $999")
    # ensure button text
    bt = page.locator('input[name="buttonText____data____string"]')
    print("buttonText value:", bt.input_value())
    if bt.input_value() in ("", "[Set a button action]"):
        bt.fill("Enrol Now")
    page.wait_for_timeout(3000)
    print(page.evaluate("document.body.innerText")[:400])
