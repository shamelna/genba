# verify_schedule.py — check the scheduled articles + scheduled posts under KME page
import sys, time, pathlib
sys.stdout.reconfigure(encoding="utf-8", errors="replace")
from playwright.sync_api import sync_playwright

PROFILE = pathlib.Path.home() / "AppData/Local/ms-playwright-mcp/kme-daily"
SHOTS = pathlib.Path(__file__).parent / "li_shots"
SHOTS.mkdir(exist_ok=True)
KME_URN = "urn%3Ali%3Afsd_company%3A70029996"

def log(m): print(f"[{time.strftime('%H:%M:%S')}] {m}", flush=True)
def shot(p, n): p.screenshot(path=str(SHOTS / f"{n}.png")); log("shot " + n)

with sync_playwright() as pw:
    ctx = pw.chromium.launch_persistent_context(
        str(PROFILE), headless=False, channel="chrome",
        viewport={"width": 1400, "height": 900},
        args=["--disable-blink-features=AutomationControlled", "--start-maximized"])
    page = ctx.new_page()

    # 1. Scheduled ARTICLES via article editor Manage menu (KME identity)
    page.goto(f"https://www.linkedin.com/article/new/?author={KME_URN}", wait_until="domcontentloaded")
    time.sleep(8)
    try:
        page.locator('button[aria-label="Manage menu"]').first.click()
        time.sleep(2)
        page.locator('li').filter(has_text="Scheduled").first.click()
        time.sleep(6)
        shot(page, "verify_sched_articles")
        txt = page.evaluate("document.body.innerText.slice(0, 4000)")
        log("=== SCHEDULED ARTICLES ===")
        log(txt)
    except Exception as e:
        log("articles list failed: " + str(e)[:150])
        shot(page, "verify_sched_articles_fail")

    # 2. Scheduled POSTS for the company page
    for url in [
        "https://www.linkedin.com/company/70029996/admin/page-posts/scheduled/",
        "https://www.linkedin.com/company/kaizen-made-easy/admin/page-posts/scheduled/",
    ]:
        try:
            page.goto(url, wait_until="domcontentloaded")
            time.sleep(8)
            if "404" in page.title() or "not found" in page.evaluate("document.body.innerText.slice(0,500)").lower():
                log(url + " -> not found")
                continue
            shot(page, "verify_sched_posts")
            txt = page.evaluate("document.body.innerText.slice(0, 4000)")
            log("=== SCHEDULED POSTS @ " + url + " ===")
            log(txt)
            break
        except Exception as e:
            log(url + " failed: " + str(e)[:120])

    time.sleep(5)
    ctx.close()
log("done")
