"""Upload the 3 cell images only (text already filled)."""
from playwright.sync_api import sync_playwright

IMGS = [
    r"C:\Users\eng_a\Documents\Genba Ikigai\design-system\imagery\illustrations\ikigai-cairn-illustration.jpg",
    r"C:\Users\eng_a\Documents\Genba Ikigai\design-system\imagery\illustrations\four-pillars-illustration.png",
    r"C:\Users\eng_a\Documents\Genba Ikigai\design-system\imagery\illustrations\pdca-cycle.png",
]

with sync_playwright() as p:
    b = p.chromium.connect_over_cdp("http://localhost:9444")
    ctx = b.contexts[0]
    page = next(pg for pg in ctx.pages if "site/pages" in pg.url)
    items = page.locator('[data-testid="draggable-item"]')

    for i, img in enumerate(IMGS):
        if page.locator(
                f'div[data-name="headingText____data____{i}____richText"]').count() == 0:
            items.nth(i).click()
            page.wait_for_timeout(1500)
        up = page.locator(f'div[data-name="imageUrl____data____{i}____imageUpload"]')
        up.hover(); page.wait_for_timeout(600)
        up.locator('button[data-testid="action"]').click(force=True)
        page.wait_for_timeout(3500)
        fi = page.locator('input[type=file][name="files[]"]:not([webkitdirectory])')
        if not fi.count():
            print(f"cell {i}: no file input"); continue
        fi.first.set_input_files(img)
        page.wait_for_timeout(2500)
        page.get_by_text("Upload 1 file", exact=True).click(timeout=10000)
        page.wait_for_timeout(9000)
        print(f"cell {i}: uploaded")
        # collapse to reset for next
        items.nth(i).click()
        page.wait_for_timeout(800)
    print("done")
