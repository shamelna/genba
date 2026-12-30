import time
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
        mention: document.querySelector('[data-testid=editor]').innerText.includes('With thanks to'),
        saved: document.body.innerText.includes('Saved')
    })""")
    print("editor state:", st, flush=True)
    # force dirty state: click into editor, type a space + backspace
    page.locator('[data-testid="editor"]').click()
    page.keyboard.press("Control+End")
    page.keyboard.type(" ", delay=10)
    page.keyboard.press("Backspace")
    page.wait_for_timeout(1500)
    btn = page.locator('button:has-text("Update")')
    print("update btn count:", btn.count(), "enabled:", btn.first.is_enabled() if btn.count() else None, flush=True)
    btn.first.click()
    page.wait_for_timeout(6000)
    page.screenshot(path="fx8-after-update.png")
    # check for any dialog after Update
    print("url:", page.url, flush=True)
    ctx.close()
