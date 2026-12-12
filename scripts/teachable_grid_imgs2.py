"""Cells 1,2: open uploader, stage file, upload."""
from playwright.sync_api import sync_playwright

IMGS = {
    1: r"C:\Users\eng_a\Documents\Genba Ikigai\design-system\imagery\illustrations\four-pillars-illustration.png",
    2: r"C:\Users\eng_a\Documents\Genba Ikigai\design-system\imagery\illustrations\pdca-cycle.png",
}

with sync_playwright() as p:
    b = p.chromium.connect_over_cdp("http://localhost:9444")
    page = next(pg for pg in b.contexts[0].pages if "site/pages" in pg.url)
    items = page.locator('[data-testid="draggable-item"]')

    for i, img in IMGS.items():
        if page.locator(
                f'div[data-name="headingText____data____{i}____richText"]').count() == 0:
            items.nth(i).click()
            page.wait_for_timeout(1500)
        up = page.locator(f'div[data-name="imageUrl____data____{i}____imageUpload"]')
        up.hover(); page.wait_for_timeout(600)
        up.locator('button[data-testid="action"]').click(force=True)
        page.wait_for_timeout(3500)
        vis = page.locator(
            '.uppy-Dashboard-inner:visible '
            'input[type=file][name="files[]"]:not([webkitdirectory])')
        print(f"cell {i} inputs:", vis.count())
        if not vis.count():
            continue
        vis.first.set_input_files(img)
        page.wait_for_timeout(3000)
        page.get_by_text("Upload 1 file", exact=True).click(timeout=10000)
        page.wait_for_timeout(10000)
        print(f"cell {i} done; open dashboards:",
              page.evaluate("[...document.querySelectorAll('.uppy-Dashboard-inner')]"
                            ".filter(d=>d.offsetParent).length"))
    print("done")
