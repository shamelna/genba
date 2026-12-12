"""Set native Design colors on all 3 blocks of the sales page."""
from playwright.sync_api import sync_playwright

EDITOR = "https://academy.continuousimprovement.education/admin/site/pages/20207690/edit"
BACK = """() => {
  const c = [...document.querySelectorAll('button, a')].filter(e => {
    const r = e.getBoundingClientRect();
    return r.top < 60 && r.left < 60 && r.width < 60; });
  if (c[0]) c[0].click();
}"""

def set_color(page, label, value, occurrence=0):
    labs = page.get_by_text(label, exact=True)
    lab = labs.nth(occurrence)
    inp = lab.locator("xpath=following::input[1]")
    inp.click()
    inp.fill(value)
    inp.press("Enter")
    page.wait_for_timeout(900)
    print(f"  {label}[{occurrence}] -> {value}")

with sync_playwright() as p:
    b = p.chromium.connect_over_cdp("http://localhost:9444")
    ctx = b.contexts[0]
    page = next(pg for pg in ctx.pages if "site/pages" in pg.url)
    page.goto(EDITOR, wait_until="domcontentloaded", timeout=60000)
    page.wait_for_timeout(5000)

    def open_design(name):
        page.get_by_text(name, exact=True).first.click()
        page.wait_for_timeout(2200)
        page.get_by_text("Design", exact=True).first.click()
        page.wait_for_timeout(1500)

    print("== Course Curriculum ==")
    open_design("Course Curriculum")
    set_color(page, "Background Color", "#0F172A")
    set_color(page, "Heading Text Color", "#FCD34D")
    set_color(page, "Section Name Background Color", "#0F172A")
    set_color(page, "Lecture Name Background Color", "#1E293B")
    page.evaluate(BACK); page.wait_for_timeout(2000)

    print("== Pricing ==")
    open_design("Pricing")
    set_color(page, "Background Color", "#0F172A")
    set_color(page, "Heading Text Color", "#FCD34D")
    page.evaluate(BACK); page.wait_for_timeout(2000)

    print("== Featured Products ==")
    open_design("Featured Products")
    set_color(page, "Background Color", "#0F172A")          # BLOCK
    set_color(page, "Heading Text Color", "#FCD34D")
    set_color(page, "Background Color", "#1E293B", 1)       # CARD (2nd)
    page.evaluate(BACK); page.wait_for_timeout(2000)

    page.screenshot(path=r"C:\Users\eng_a\AppData\Local\Temp\gi_blocks_done.png")
    print("done")
