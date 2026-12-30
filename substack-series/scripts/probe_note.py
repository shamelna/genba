import sys
sys.stdout.reconfigure(encoding='utf-8')
from playwright.sync_api import sync_playwright
PROFILE = r"C:\Users\eng_a\AppData\Local\ms-playwright-mcp\substack-daily"
with sync_playwright() as p:
    ctx = p.chromium.launch_persistent_context(PROFILE, channel="chrome", headless=False,
        args=["--disable-blink-features=AutomationControlled"])
    page = ctx.new_page()
    page.goto("https://substack.com/home", wait_until="domcontentloaded")
    page.wait_for_timeout(7000)
    page.locator('text=What\'s on your mind').first.click()
    page.wait_for_timeout(3000)
    info = page.evaluate("""() => {
        const ces = [...document.querySelectorAll('[contenteditable]')].map(e => ({
            tag: e.tagName, ce: e.getAttribute('contenteditable'),
            ph: e.getAttribute('data-placeholder') || e.getAttribute('aria-label') || '',
            cls: (e.className||'').slice(0,60), visible: e.offsetParent !== null
        }));
        const tas = [...document.querySelectorAll('textarea')].map(e => ({
            ph: e.placeholder, vis: e.offsetParent !== null
        }));
        const pms = [...document.querySelectorAll('.ProseMirror')].map(e => ({
            cls: e.className.slice(0,80), vis: e.offsetParent !== null
        }));
        return {ces, tas, pms};
    }""")
    for k,v in info.items(): print(k, v, flush=True)
    ctx.close()
