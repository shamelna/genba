"""Open the top Banner on a page editor and configure CTA: Enrol Now -> checkout, first plan."""
import sys
sys.path.insert(0, r"C:\Users\eng_a\Documents\Genba Ikigai\scripts")
from playwright.sync_api import sync_playwright

EDIT = sys.argv[1] if len(sys.argv) > 1 else \
    "https://academy.continuousimprovement.education/admin/site/pages/15701947/edit"
BTN_TEXT = sys.argv[2] if len(sys.argv) > 2 else "Enrol Now"

with sync_playwright() as p:
    b = p.chromium.connect_over_cdp("http://localhost:9444")
    ctx = b.contexts[0]
    page = ctx.new_page()
    page.goto(EDIT, wait_until="domcontentloaded", timeout=90000)
    page.wait_for_timeout(9000)
    page.locator("li.BlockList-block").nth(0).click()
    page.wait_for_timeout(2500)
    # dump banner fields
    names = page.evaluate(
        "[...document.querySelectorAll('[data-name]')]"
        ".map(d => d.getAttribute('data-name'))")
    print("fields:", sorted(set(names)))
    # find show-button / action / text / plan controls
    print(page.evaluate("""() => {
      const labs = [...document.querySelectorAll('label,legend,div,span,h3,h4')]
        .filter(e => e.childElementCount === 0 && e.innerText.trim().length < 60)
        .map(e => e.innerText.trim()).filter(Boolean);
      return [...new Set(labs)].slice(0, 40);
    }"""))
