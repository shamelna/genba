# check_sched2.py — KME draft -> Next -> schedule dialog -> "View all scheduled posts"
import sys, time, pathlib
sys.stdout.reconfigure(encoding="utf-8", errors="replace")
from playwright.sync_api import sync_playwright

PROFILE = pathlib.Path.home() / "AppData/Local/ms-playwright-mcp/kme-daily"
SHOTS = pathlib.Path(__file__).parent / "li_shots"
KME_URN = "urn%3Ali%3Afsd_company%3A70029996"

def log(m): print(f"[{time.strftime('%H:%M:%S')}] {m}", flush=True)

with sync_playwright() as pw:
    ctx = pw.chromium.launch_persistent_context(
        str(PROFILE), headless=False, channel="chrome",
        viewport={"width": 1400, "height": 900},
        args=["--disable-blink-features=AutomationControlled", "--start-maximized"])
    page = ctx.new_page()
    page.goto(f"https://www.linkedin.com/article/new/?author={KME_URN}", wait_until="domcontentloaded")
    time.sleep(8)

    # Manage -> Drafts -> open newest Genba draft
    page.locator('button[aria-label="Manage menu"]').first.click()
    time.sleep(2)
    page.locator('li').filter(has_text="Drafts").first.click()
    time.sleep(5)
    page.screenshot(path=str(SHOTS / "c2_drafts.png"))
    row = page.locator('li:has-text("Genba Ikigai Foundations"), div:has-text("Genba Ikigai Foundations")').last
    n = page.evaluate("document.body.innerText.split('Genba Ikigai Foundations').length - 1")
    log("draft list mentions Genba title x" + str(n))
    row.click()
    time.sleep(6)
    page.screenshot(path=str(SHOTS / "c2_draftopen.png"))

    # Next -> sharebox -> schedule icon -> View all scheduled posts
    page.locator('button.article-editor-nav__publish').first.click()
    time.sleep(4)
    page.locator('button[aria-label="Schedule post"]').first.click()
    time.sleep(3)
    page.screenshot(path=str(SHOTS / "c2_schedview.png"))
    link = page.locator('a:has-text("scheduled"), button:has-text("scheduled")')
    log("view-scheduled links: " + str(link.count()))
    href = page.evaluate(
        "([...document.querySelectorAll('a')].find(a => /scheduled/i.test(a.innerText||'')) || {}).href || ''")
    log("href: " + href)
    link.first.click()
    time.sleep(4)
    # discard-draft guard appears when navigating away — confirm discard
    disc = page.locator('button:has-text("Discard")').filter(visible=True)
    if disc.count():
        disc.first.click()
        time.sleep(8)
    page.screenshot(path=str(SHOTS / "c2_schedlist.png"))
    log("=== SCHEDULED LIST ===")
    log(page.evaluate("document.body.innerText.slice(0, 3500)"))
    time.sleep(5)
    ctx.close()
log("done")
