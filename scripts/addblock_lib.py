"""Helpers for the Teachable page editor (reused across block scripts)."""

def add_block(page, name):
    """Open Add New Block -> click type -> click ADD."""
    page.get_by_text("Add New Block", exact=True).first.click()
    page.wait_for_timeout(1800)
    page.get_by_text(name, exact=True).first.click()
    page.wait_for_timeout(1200)
    page.get_by_text("ADD", exact=True).first.click()
    page.wait_for_timeout(3000)

def back(page):
    page.locator('[data-testid="back-button"]').click()
    page.wait_for_timeout(2000)

def set_color(page, label, value, occurrence=0):
    lab = page.get_by_text(label, exact=True).nth(occurrence)
    inp = lab.locator("xpath=following::input[1]")
    inp.click(); inp.fill(value); inp.press("Enter")
    page.wait_for_timeout(900)
