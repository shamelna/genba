"""Open the most recent draft and publish it."""
import time
from playwright.sync_api import sync_playwright

PROFILE = r"C:\Users\eng_a\AppData\Local\ms-playwright-mcp\substack-daily"
with sync_playwright() as p:
    ctx = p.chromium.launch_persistent_context(PROFILE, channel="chrome", headless=False)
    page = ctx.new_page()
    page.goto("https://ahmedredwan.substack.com/publish/posts?filter=drafts", wait_until="domcontentloaded")
    page.wait_for_timeout(5000)
    print("drafts url:", page.url, flush=True)
    page.screenshot(path="fin1-drafts.png")
    # open the first (most recent) draft row
    # click the Drafts tab
    page.locator('div[role="tab"]:has-text("Drafts"), button:has-text("Drafts"), a:has-text("Drafts")').first.click()
    page.wait_for_timeout(3000)
    page.screenshot(path="fin1b-drafts-tab.png")
    row = page.locator('a:has-text("Before You Fix the Process")').first
    row.click()
    page.wait_for_timeout(5000)
    print("editor:", page.url, flush=True)
    # verify completeness
    state = page.evaluate("""() => ({
        iframe: !!document.querySelector('[data-testid="editor"] iframe, .ProseMirror iframe'),
        mention: !!document.querySelector('[data-testid="editor"] a[href*="markforkun"], .ProseMirror a[href*="markforkun"]'),
        img: !!document.querySelector('[data-testid="editor"] img, .ProseMirror img'),
        len: (document.querySelector('[data-testid="editor"]')||{innerText:''}).innerText.length
    })""")
    print("draft state:", state, flush=True)
    if not (state["iframe"] and state["img"]):
        print("INCOMPLETE DRAFT - aborting", flush=True)
        ctx.close()
        raise SystemExit(1)

    page.locator('button:has-text("Continue")').first.click()
    page.wait_for_timeout(3500)
    page.screenshot(path="fin2-dialog.png")
    send = page.locator('button:has-text("Send to everyone now")').first
    send.click()
    page.wait_for_timeout(6000)
    page.screenshot(path="fin3-after.png")
    print("after publish url:", page.url, flush=True)
    ctx.close()
