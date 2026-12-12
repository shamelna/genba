# check_page_posts.py — open KME page admin -> Page posts -> Scheduled tab, dump what's queued
import sys, time, pathlib
sys.stdout.reconfigure(encoding="utf-8", errors="replace")
from playwright.sync_api import sync_playwright

PROFILE = pathlib.Path.home() / "AppData/Local/ms-playwright-mcp/kme-daily"
SHOTS = pathlib.Path(__file__).parent / "li_shots"

def log(m): print(f"[{time.strftime('%H:%M:%S')}] {m}", flush=True)

with sync_playwright() as pw:
    ctx = pw.chromium.launch_persistent_context(
        str(PROFILE), headless=False, channel="chrome",
        viewport={"width": 1400, "height": 900},
        args=["--disable-blink-features=AutomationControlled", "--start-maximized"])
    page = ctx.new_page()
    page.goto("https://www.linkedin.com/company/70029996/admin/page-posts/", wait_until="domcontentloaded")
    time.sleep(9)
    page.screenshot(path=str(SHOTS / "pp_landing.png"))

    # look for a Scheduled tab/filter
    txt = page.evaluate("document.body.innerText")
    for needle in ["Scheduled", "scheduled", "Draft", "Published"]:
        log(f"page mentions '{needle}': {needle in txt}")

    tabs = page.locator('button:has-text("Scheduled"), a:has-text("Scheduled"), [role="tab"]:has-text("Scheduled")')
    log("scheduled tab count: " + str(tabs.count()))
    if tabs.count():
        tabs.first.click()
        time.sleep(6)
        page.screenshot(path=str(SHOTS / "pp_scheduled.png"))
        log("=== SCHEDULED POSTS ===")
        log(page.evaluate("document.body.innerText.slice(0, 3500)"))
    else:
        # maybe a dropdown filter — dump visible filter-ish buttons
        labels = page.evaluate("[...document.querySelectorAll('button, a')].map(e=>e.innerText.trim()).filter(t=>t && t.length<40).slice(0,60)")
        log("buttons/links: " + " | ".join(labels))
    time.sleep(5)
    ctx.close()
log("done")
