from playwright.sync_api import sync_playwright

PROFILE = r"C:\Users\eng_a\AppData\Local\ms-playwright-mcp\substack-daily"
with sync_playwright() as p:
    ctx = p.chromium.launch_persistent_context(PROFILE, channel="chrome", headless=True)
    page = ctx.new_page()
    page.goto("https://substack.com/home", wait_until="domcontentloaded")
    page.wait_for_timeout(5000)
    print("URL:", page.url)
    html = page.content().lower()
    print("has-sign-in-link:", "sign in" in page.inner_text("body")[:400].lower())
    cookies = ctx.cookies("https://substack.com")
    names = [c["name"] for c in cookies]
    print("cookies:", len(cookies), "has substack.sid:", any("sid" in n for n in names), names[:12])
    ctx.close()
