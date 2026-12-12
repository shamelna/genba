import os, time
from playwright.sync_api import sync_playwright

CODEFILE = r"D:\junctions\genba-ikigai\substack-series\code.txt"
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
    # resend a fresh code
    try:
        rs = page.locator('a:has-text("Resend code"), button:has-text("Resend code")')
        if rs.first.is_visible(timeout=3000):
            rs.first.click()
            print("resend clicked", flush=True)
            page.wait_for_timeout(2000)
    except Exception:
        pass
    print("waiting for code.txt ...", flush=True)
    code = None
    for _ in range(60):
        time.sleep(4)
        if os.path.exists(CODEFILE):
            code = open(CODEFILE).read().strip()
            if code:
                break
    if not code:
        print("NO CODE RECEIVED", flush=True)
        ctx.close()
        raise SystemExit(1)
    first_box = page.locator('input[inputmode="numeric"], input[maxlength="1"], input[autocomplete="one-time-code"], [role=dialog] input').first
    first_box.click()
    page.keyboard.type(code, delay=90)
    print("code entered:", code, flush=True)
    page.wait_for_timeout(9000)
    page.screenshot(path="fin6-final.png")
    print("url:", page.url, flush=True)
    body = page.inner_text("body")[:300]
    print(body[:280], flush=True)
    time.sleep(1)
    ctx.close()
