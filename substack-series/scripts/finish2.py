import time
from playwright.sync_api import sync_playwright

PROFILE = r"C:\Users\eng_a\AppData\Local\ms-playwright-mcp\substack-daily"
with sync_playwright() as p:
    ctx = p.chromium.launch_persistent_context(PROFILE, channel="chrome", headless=False)
    page = ctx.new_page()
    page.goto("https://ahmedredwan.substack.com/publish/posts/published", wait_until="domcontentloaded")
    page.wait_for_timeout(4000)
    page.locator('div[role="tab"]:has-text("Drafts"), button:has-text("Drafts"), a:has-text("Drafts")').first.click()
    page.wait_for_timeout(3000)
    page.locator('a:has-text("Before You Fix the Process")').first.click()
    page.wait_for_timeout(5000)
    print("editor:", page.url, flush=True)
    page.locator('button:has-text("Continue")').first.click()
    page.wait_for_timeout(3000)
    page.locator('button:has-text("Send to everyone now")').first.click()
    page.wait_for_timeout(3000)
    # subscribe-buttons modal
    try:
        nb = page.locator('button:has-text("Publish without buttons")')
        if nb.is_visible(timeout=4000):
            nb.click()
            print("chose: publish without buttons", flush=True)
    except Exception as e:
        print("no modal?", str(e)[:100], flush=True)
    page.wait_for_timeout(6000)
    page.screenshot(path="fin4-after.png")
    print("url now:", page.url, flush=True)
    # look for confirmation / live link
    body = page.inner_text("body")[:400]
    print(body[:300], flush=True)
    ctx.close()
