import sys, time
from playwright.sync_api import sync_playwright

CODE = sys.argv[1] if len(sys.argv) > 1 else "481768"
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
    page.locator('button:has-text("Continue")').first.click()
    page.wait_for_timeout(3000)
    page.locator('button:has-text("Send to everyone now")').first.click()
    page.wait_for_timeout(3000)
    try:
        nb = page.locator('button:has-text("Publish without buttons")')
        if nb.is_visible(timeout=3000):
            nb.click()
            page.wait_for_timeout(2500)
    except Exception:
        pass
    # verification code modal: digits go into separate inputs or one field
    try:
        first_box = page.locator('input[inputmode="numeric"], input[maxlength="1"], input[autocomplete="one-time-code"]').first
        if first_box.is_visible(timeout=4000):
            first_box.click()
            page.keyboard.type(CODE, delay=80)
            print("code entered", flush=True)
        else:
            alt = page.locator('[role=dialog] input').first
            alt.click()
            page.keyboard.type(CODE, delay=80)
            print("code entered (alt)", flush=True)
    except Exception as e:
        print("code entry failed:", str(e)[:150], flush=True)
    page.wait_for_timeout(8000)
    page.screenshot(path="fin5-after-code.png")
    print("url:", page.url, flush=True)
    print(page.inner_text("body")[:250], flush=True)
    time.sleep(1)
    ctx.close()
