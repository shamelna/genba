# check_sched_link.py — composer as KME -> schedule icon -> "View all scheduled posts"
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
    page.goto("https://www.linkedin.com/feed/", wait_until="domcontentloaded")
    time.sleep(8)

    # open composer
    page.locator('button:has-text("Start a post")').first.click()
    time.sleep(3)
    page.screenshot(path=str(SHOTS / "comp_open.png"))

    # switch identity to KAIZEN Made Easy if there's an identity selector
    idsel = page.locator('[data-test-modal-container] button[aria-label*="Post as" i], [role="dialog"] button:has-text("Ahmed Radwan")')
    if idsel.count():
        idsel.first.click()
        time.sleep(2)
        opt = page.locator('li:has-text("KAIZEN Made Easy"), button:has-text("KAIZEN Made Easy"), [role="option"]:has-text("KAIZEN")')
        log("kme option count: " + str(opt.count()))
        if opt.count():
            opt.first.click()
            time.sleep(2)

    # schedule clock
    clk = page.locator('button[aria-label*="chedule" i]')
    log("schedule icon count: " + str(clk.count()))
    clk.first.click()
    time.sleep(3)
    page.screenshot(path=str(SHOTS / "comp_sched.png"))

    # read the "View all scheduled posts" link href, then open it
    href = page.evaluate(
        "([...document.querySelectorAll('a')].find(a => /scheduled/i.test(a.innerText||'')) || {}).href || ''")
    log("scheduled-posts link: " + href)
    if href:
        page.goto(href, wait_until="domcontentloaded")
        time.sleep(8)
        page.screenshot(path=str(SHOTS / "comp_sched_list.png"))
        log("=== SCHEDULED POSTS PAGE ===")
        log(page.evaluate("document.body.innerText.slice(0, 3500)"))
    time.sleep(5)
    ctx.close()
log("done")
