# Test: what does h2 paste become in the LinkedIn article editor?
import os, sys, time
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding="utf-8")
PROFILE = os.path.join(os.environ["LOCALAPPDATA"], "ms-playwright-mcp", "kme-daily")

TEST_HTML = """
<p>para before</p>
<h2>Section Heading Test</h2>
<h3>Sub heading test</h3>
<p>normal <strong>bold</strong> text</p>
<blockquote>a quote line</blockquote>
<hr>
<p>after divider</p>
"""

with sync_playwright() as pw:
    ctx = pw.chromium.launch_persistent_context(
        PROFILE, channel="chrome", headless=False,
        args=["--disable-blink-features=AutomationControlled"],
        viewport={"width": 1400, "height": 900})
    ctx.grant_permissions(["clipboard-read", "clipboard-write"], origin="https://www.linkedin.com")
    page = ctx.pages[0] if ctx.pages else ctx.new_page()
    page.goto("https://www.linkedin.com/article/new/", wait_until="domcontentloaded", timeout=60000)
    time.sleep(7)
    page.evaluate("""async ([h, t]) => {
      const item = new ClipboardItem({
        'text/html': new Blob([h], {type:'text/html'}),
        'text/plain': new Blob([t], {type:'text/plain'})
      });
      await navigator.clipboard.write([item]);
    }""", [TEST_HTML, "plain fallback"])
    body = page.locator('div[aria-label="Article editor content"][contenteditable="true"]')
    body.click(); time.sleep(1)
    page.keyboard.press("Control+v")
    time.sleep(4)
    print(body.inner_html())
    page.screenshot(path="li_shots/probe_h2paste.png")
    time.sleep(5)
    ctx.close()
