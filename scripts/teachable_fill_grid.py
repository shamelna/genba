"""Fill the 3 cells of the Text with Image Grid block with the differentiators."""
from playwright.sync_api import sync_playwright

CELLS = [
    {
        "heading": "Self-Awareness First",
        "text": ("Hansei — honest daily self-examination — is the starting "
                 "point of every other habit. Without it, no learning and "
                 "no change."),
        "img": r"C:\Users\eng_a\Documents\Genba Ikigai\design-system\imagery\illustrations\ikigai-cairn-illustration.jpg",
        "alt": "Cairn of stones — balance through daily reflection",
    },
    {
        "heading": "People Before Tools",
        "text": ("Lean tools work when people use them well. This programme "
                 "develops the social and behavioural skills that make "
                 "tools stick."),
        "img": r"C:\Users\eng_a\Documents\Genba Ikigai\design-system\imagery\illustrations\four-pillars-illustration.png",
        "alt": "Four pillars supporting the Genba Ikigai house",
    },
    {
        "heading": "Habits, Not Events",
        "text": ("Culture change is not a project. It is the cumulative "
                 "result of 16 habits practised by every leader, every day, "
                 "over time."),
        "img": r"C:\Users\eng_a\Documents\Genba Ikigai\design-system\imagery\illustrations\pdca-cycle.png",
        "alt": "PDCA cycle — plan, do, check, act",
    },
]

with sync_playwright() as p:
    b = p.chromium.connect_over_cdp("http://localhost:9444")
    ctx = b.contexts[0]
    page = next(pg for pg in ctx.pages if "site/pages" in pg.url)

    items = page.locator('[data-testid="draggable-item"]')
    print("cells:", items.count())

    for i, cell in enumerate(CELLS):
        print(f"--- cell {i} ---")
        # expand only if this cell's fields aren't in the DOM yet
        if page.locator(
                f'div[data-name="headingText____data____{i}____richText"]').count() == 0:
            items.nth(i).click()
            page.wait_for_timeout(1500)

        # heading rich text
        h = page.locator(f'div[data-name="headingText____data____{i}____richText"] .ql-editor')
        h.click(); page.keyboard.press("ControlOrMeta+a")
        page.keyboard.insert_text(cell["heading"])
        page.wait_for_timeout(600)

        # description rich text
        d = page.locator(f'div[data-name="descriptionText____data____{i}____richText"] .ql-editor')
        d.click(); page.keyboard.press("ControlOrMeta+a")
        page.keyboard.insert_text(cell["text"])
        page.wait_for_timeout(600)

        # alt text
        page.locator(f'input[name="imageAltText____data____{i}____string"]').fill(cell["alt"])

        # image upload: open the uploader widget, then set the file input
        up = page.locator(
            f'div[data-name="imageUrl____data____{i}____imageUpload"]')
        up.hover()
        page.wait_for_timeout(600)
        up.locator('button[data-testid="action"]').click(force=True)
        page.wait_for_timeout(3500)
        fi = page.locator('input[type=file][name="files[]"]:not([webkitdirectory])')
        print("  file inputs:", fi.count())
        if fi.count():
            fi.first.set_input_files(cell["img"])
            page.wait_for_timeout(3000)
            try:
                page.get_by_text("Upload 1 file", exact=True).click(timeout=8000)
                print("  uploaded")
            except Exception as e:
                print("  upload confirm missing:", str(e)[:80])
            page.wait_for_timeout(8000)
        # collapse cell
        items.nth(i).click()
        page.wait_for_timeout(800)

    print("done")
