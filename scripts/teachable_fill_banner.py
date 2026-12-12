from playwright.sync_api import sync_playwright

HEADING = "Master the 16 Leadership Habits That Change How You Lead"
SUB = ("A floor-based leadership development programme built on 45 years of "
       "real-world Lean experience across 140+ organisations. Four modules. "
       "16 habits. One permanent shift in how you lead.")
ALT = "Cairn of balanced stones on still water at dusk"
BTN = "Enrol Now"
IMG = r"C:\Users\eng_a\Documents\Genba Ikigai\design-system\imagery\photography\dusk-cairn-on-water.jpg"

with sync_playwright() as p:
    b = p.chromium.connect_over_cdp("http://localhost:9444")
    ctx = b.contexts[0]
    page = next(pg for pg in ctx.pages if "site/pages" in pg.url)

    # --- rich text fields (contenteditable divs in the left panel) ---
    eds = page.evaluate("""() =>
      [...document.querySelectorAll('.ql-editor')].map(e => (e.innerText||'').slice(0,50))""")
    print("editables:", eds)

    for i, text in enumerate([HEADING, SUB]):
        ed = page.locator('.ql-editor').nth(i)
        ed.click()
        page.keyboard.press("ControlOrMeta+a")
        page.keyboard.insert_text(text)
        page.wait_for_timeout(800)
        print("filled editable", i)

    # --- alt text ---
    page.locator('input[name="altText____data____string"]').fill(ALT)

    # --- button toggle + action ---
    chk = page.locator('input[name="showButton____toggles____checkbox"]')
    if not chk.is_checked():
        chk.check()
        page.wait_for_timeout(800)
    sel = page.locator('select[name="buttonPartial____data____select"]')
    opts = sel.locator("option").all_inner_texts()
    print("button action options:", opts)
    sel.select_option(label="Go to Checkout page")
    page.wait_for_timeout(800)
    page.locator('input[name="buttonText____data____string"]').fill(BTN)
    page.wait_for_timeout(500)

    # --- background image upload ---
    # find the upload control near "Background Image" label
    up = page.get_by_text("Background Image", exact=True)
    try:
        with page.expect_file_chooser(timeout=6000) as fc:
            up.locator("xpath=following::button[1]").click()
        fc.value.set_files(IMG)
        print("uploaded via button")
    except Exception as e:
        print("btn upload failed:", str(e)[:120])
        # try hidden file input
        fi = page.locator('input[type=file]')
        print("file inputs:", fi.count())
        if fi.count():
            fi.first.set_input_files(IMG)
            print("uploaded via file input")
    page.wait_for_timeout(6000)
    print(page.evaluate("document.body.innerText")[:300])
