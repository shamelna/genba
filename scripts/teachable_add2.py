"""Add Text + Image with Text blocks; dump editable field names of each."""
import sys
sys.path.insert(0, r"C:\Users\eng_a\Documents\Genba Ikigai\scripts")
from addblock_lib import add_block, back
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    b = p.chromium.connect_over_cdp("http://localhost:9444")
    page = next(pg for pg in b.contexts[0].pages if "site/pages" in pg.url)

    for name in ("Text", "Image with Text"):
        while not page.get_by_text("Add New Block", exact=True).count():
            page.locator('[data-testid="back-button"]').first.click()
            page.wait_for_timeout(2000)
        add_block(page, name)
        names = page.evaluate(
            """[...document.querySelectorAll('[data-name]')]
               .map(d => d.getAttribute('data-name'))"""
        )
        print("==", name, "==")
        for n in sorted(set(names)):
            print("  ", n)
        back(page)
