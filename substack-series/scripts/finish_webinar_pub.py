import time
from playwright.sync_api import sync_playwright
PROFILE = r"C:\Users\eng_a\AppData\Local\ms-playwright-mcp\substack-daily"

with sync_playwright() as p:
    ctx = p.chromium.launch_persistent_context(PROFILE, channel="chrome", headless=False,
        args=["--disable-blink-features=AutomationControlled"])
    page = ctx.new_page()
    page.goto("https://ahmedredwan.substack.com/publish/posts/drafts", wait_until="domcontentloaded")
    page.wait_for_timeout(5000)
    page.screenshot(path="fw1-drafts.png")
    # open newest draft (top of list)
    page.locator('a:has-text("The hour AI gives back")').first.click()
    page.wait_for_timeout(5000)
    page.screenshot(path="fw2-editor.png")
    print("editor url:", page.url, flush=True)
    page.locator('button:has-text("Continue")').first.click()
    page.wait_for_timeout(3000)
    page.screenshot(path="fw3-dialog.png")
    # visibility -> Everyone
    page.get_by_text("Who can see your full post").scroll_into_view_if_needed()
    page.wait_for_timeout(400)
    vis = page.get_by_text("Who can see your full post").locator("xpath=ancestor::*[contains(@class,'container') or position()=1][1]")
    # fallback: click the Everyone label under that heading
    page.locator("xpath=//*[contains(text(),'Who can see your full post')]/following::*[text()='Everyone'][1]").click()
    page.wait_for_timeout(800)
    # comments -> Free and paid subscribers
    page.locator("xpath=//*[contains(text(),'Who can comment')]/following::*[text()='Free and paid subscribers'][1]").click()
    page.wait_for_timeout(800)
    page.screenshot(path="fw4-audience.png")
    # button label should now read Send to everyone now
    for label in ["Send to everyone now", "Send now", "Publish now", "Publish"]:
        btn = page.locator(f'button:has-text("{label}")')
        if btn.count():
            btn.first.click()
            print("clicked:", label, flush=True)
            break
    page.wait_for_timeout(6000)
    page.screenshot(path="fw5-published.png")
    print("final url:", page.url, flush=True)
    ctx.close()
