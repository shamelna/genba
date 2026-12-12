import json
from playwright.sync_api import sync_playwright

PROFILE = r"C:\Users\eng_a\AppData\Local\ms-playwright-mcp\substack-daily"
with sync_playwright() as p:
    ctx = p.chromium.launch_persistent_context(PROFILE, channel="chrome", headless=True)
    page = ctx.new_page()
    page.goto("https://ahmedredwan.substack.com/publish/post/new", wait_until="domcontentloaded")
    page.wait_for_timeout(6000)
    btns = page.evaluate("""() => [...document.querySelectorAll('button')].map((b,i) => ({
        i, aria: b.getAttribute('aria-label') || '', title: b.title || '', txt: (b.innerText||'').trim().slice(0,15)
    })).filter(b => b.aria || b.title)""")
    media = [b for b in btns if any(k in (b['aria']+b['title']).lower() for k in ['image','video','embed','media','audio'])]
    print("MEDIA BUTTONS:", json.dumps(media))

    page.locator('[data-testid="editor"]').click()
    img = page.locator('button[aria-label="Image"], button[title="Image"]').first
    img.click()
    page.wait_for_timeout(1200)
    # what appeared?
    dlg = page.evaluate("""() => {
        const cands = [...document.querySelectorAll('[role=dialog], [class*=popover], [class*=Popover], [class*=menu], [class*=Menu], [class*=modal]')]
            .filter(e => e.offsetParent !== null)
            .map(e => ({cls: (e.className||'').toString().slice(0,60), txt: (e.innerText||'').slice(0,200)}));
        const inputs = [...document.querySelectorAll('input')].filter(e => e.offsetParent !== null).map(e => ({type: e.type, ph: e.placeholder||'', cls: (e.className||'').slice(0,50)}));
        return {cands: cands.slice(0,5), inputs: inputs.slice(0,8)};
    }""")
    print("AFTER-CLICK:", json.dumps(dlg, indent=1)[:1500])
    # check hidden file inputs anywhere
    fi = page.evaluate("() => [...document.querySelectorAll('input[type=file]')].map(e => ({accept: e.accept, vis: e.offsetParent !== null, cls: (e.className||'').slice(0,60)}))")
    print("FILE INPUTS:", json.dumps(fi))
    ctx.close()
