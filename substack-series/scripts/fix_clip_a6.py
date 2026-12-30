from playwright.sync_api import sync_playwright
PROFILE = r"C:\Users\eng_a\AppData\Local\ms-playwright-mcp\substack-daily"
with sync_playwright() as p:
    ctx = p.chromium.launch_persistent_context(PROFILE, channel="chrome", headless=False,
        args=["--disable-blink-features=AutomationControlled"])
    page = ctx.new_page()
    page.goto("https://ahmedredwan.substack.com/publish/post/231599890", wait_until="domcontentloaded")
    page.wait_for_timeout(9000)
    st = page.evaluate("""() => ({
        videos: document.querySelectorAll('[data-testid=editor] video').length,
        mention: document.querySelector('[data-testid=editor]').innerText.includes('With thanks to')
    })""")
    print("editor:", st, flush=True)
    page.locator('[data-testid="editor"]').click()
    page.keyboard.press("Control+End"); page.keyboard.type(" ", delay=10); page.keyboard.press("Backspace")
    page.wait_for_timeout(1500)
    page.locator('button:has-text("Update")').first.click()
    page.wait_for_timeout(3500)
    page.locator('button:has-text("Update now")').first.click()
    print("update now clicked", flush=True)
    page.wait_for_timeout(8000)
    page.screenshot(path="fx9-updated.png")
    print("url:", page.url, flush=True)
    ctx.close()
