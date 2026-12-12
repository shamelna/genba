import sys
from playwright.sync_api import sync_playwright

PROFILE = r"C:\Users\eng_a\AppData\Local\ms-playwright-mcp\substack-daily"

with sync_playwright() as p:
    ctx = p.chromium.launch_persistent_context(
        PROFILE, channel="chrome", headless=False,
        args=["--disable-blink-features=AutomationControlled"],
    )
    page = ctx.pages[0] if ctx.pages else ctx.new_page()
    page.goto("https://substack.com/home", wait_until="domcontentloaded")
    page.wait_for_timeout(4000)
    url = page.url
    body = page.inner_text("body")[:500]
    print("URL:", url)
    signed_in = "sign in" not in body.lower()[:200] or "/home" in url
    print("SIGNED-IN" if "/home" in url or "publish" in body.lower() else "MAYBE-LOGGED-OUT")
    print(body[:300])
    ctx.close()
