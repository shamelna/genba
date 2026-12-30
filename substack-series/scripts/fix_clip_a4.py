from playwright.sync_api import sync_playwright
PROFILE = r"C:\Users\eng_a\AppData\Local\ms-playwright-mcp\substack-daily"
with sync_playwright() as p:
    ctx = p.chromium.launch_persistent_context(PROFILE, channel="chrome", headless=False,
        args=["--disable-blink-features=AutomationControlled"])
    page = ctx.new_page()
    page.goto("https://ahmedredwan.substack.com/publish/post/231599890", wait_until="domcontentloaded")
    page.wait_for_timeout(8000)
    info = page.evaluate("""() => {
        const ed = document.querySelector('[data-testid="editor"]');
        const v = ed.querySelector('video');
        const wrap = v ? v.closest('div') : null;
        return {
            src: v ? v.src : null,
            poster: v ? v.poster : null,
            outer: v ? v.outerHTML.slice(0,500) : null
        };
    }""")
    for k,v in info.items(): print(k, ":", v, flush=True)
    # click Update again in case the earlier save raced the transcode
    if page.locator('button:has-text("Update")').count():
        page.locator('button:has-text("Update")').first.click()
        print("update clicked", flush=True)
    page.wait_for_timeout(5000)
    page.screenshot(path="fx7-saved.png")
    ctx.close()
