import json
from playwright.sync_api import sync_playwright

PROFILE = r"C:\Users\eng_a\AppData\Local\ms-playwright-mcp\substack-daily"
with sync_playwright() as p:
    ctx = p.chromium.launch_persistent_context(PROFILE, channel="chrome", headless=True)
    page = ctx.new_page()
    page.goto("https://ahmedredwan.substack.com/publish/post/new", wait_until="domcontentloaded")
    page.wait_for_timeout(6000)
    page.locator('[data-testid="editor"]').click()

    for label in ["Insert image", "Insert video"]:
        page.locator(f'button[aria-label="{label}"]').first.click()
        page.wait_for_timeout(1500)
        info = page.evaluate("""() => {
            const vis = e => e.offsetParent !== null || (e.getClientRects().length > 0);
            const dialogs = [...document.querySelectorAll('[role=dialog], [class*=popover], [class*=Popover], [class*=modal], [class*=Modal]')]
                .filter(vis).map(e => ({cls:(e.className||'').toString().slice(0,50), txt:(e.innerText||'').slice(0,300)}));
            const inputs = [...document.querySelectorAll('input')].filter(vis).map(e => ({type:e.type, ph:e.placeholder||'', accept: e.accept||''}));
            const files = [...document.querySelectorAll('input[type=file]')].map(e => ({accept: e.accept||'', vis: vis(e)}));
            return {dialogs: dialogs.slice(0,4), inputs, files};
        }""")
        print(label.upper(), json.dumps(info, indent=1)[:1400])
        page.keyboard.press("Escape")
        page.wait_for_timeout(600)
    ctx.close()
