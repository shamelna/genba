import json, time
from playwright.sync_api import sync_playwright

PROFILE = r"C:\Users\eng_a\AppData\Local\ms-playwright-mcp\substack-daily"
with sync_playwright() as p:
    ctx = p.chromium.launch_persistent_context(PROFILE, channel="chrome", headless=True)
    page = ctx.new_page()
    page.goto("https://ahmedredwan.substack.com/publish/post/new", wait_until="domcontentloaded")
    page.wait_for_timeout(6000)

    # 1. toolbar buttons
    btns = page.evaluate("""() => [...document.querySelectorAll('.editor-toolbar button, [class*=toolbar] button, header button, button')].map(b => ({
        aria: b.getAttribute('aria-label') || '', title: b.title || '', txt: (b.innerText||'').trim().slice(0,20),
        cls: (b.className||'').slice(0,50)
    })).filter(b => b.aria || b.title || b.txt).slice(0, 40)""")
    print("BUTTONS:", json.dumps(btns, indent=1)[:1800])

    # 2. test insertHTML
    page.locator('[data-testid="editor"]').click()
    page.evaluate("""() => {
        const ed = document.querySelector('[data-testid="editor"]');
        ed.focus();
        document.execCommand('insertHTML', false, '<h2>TESTHEADING</h2><p>testpara one</p>');
    }""")
    page.wait_for_timeout(800)
    html = page.evaluate("() => document.querySelector('[data-testid=\"editor\"]').innerHTML.slice(0, 500)")
    print("AFTER-INSERTHTML:", html)

    # 3. click image-ish button and watch DOM changes
    img_btn = page.locator('button[aria-label*="image" i], button[title*="image" i], button[aria-label*="Image" i]').first
    cnt = page.locator('button[aria-label*="image" i], button[title*="image" i]').count()
    print("image-btn count:", cnt)
    ctx.close()
