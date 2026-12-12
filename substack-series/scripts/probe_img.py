import base64, os
from playwright.sync_api import sync_playwright

PROFILE = r"C:\Users\eng_a\AppData\Local\ms-playwright-mcp\substack-daily"
IMG = r"D:\junctions\genba-ikigai\substack-series\01-header.png"
b64 = base64.b64encode(open(IMG, "rb").read()).decode()

with sync_playwright() as p:
    ctx = p.chromium.launch_persistent_context(PROFILE, channel="chrome", headless=True)
    page = ctx.new_page()
    page.goto("https://ahmedredwan.substack.com/publish/post/new", wait_until="domcontentloaded")
    page.wait_for_timeout(6000)
    page.locator('[data-testid="editor"]').click()

    # METHOD A: paste event carrying an actual image File
    page.evaluate("""async (b64) => {
        const ed = document.querySelector('[data-testid="editor"]');
        ed.focus();
        const res = await fetch('data:image/png;base64,' + b64);
        const blob = await res.blob();
        const file = new File([blob], 'header.png', {type: 'image/png'});
        const dt = new DataTransfer();
        dt.items.add(file);
        const ev = new ClipboardEvent('paste', {clipboardData: dt, bubbles: true, cancelable: true});
        if (!ev.clipboardData) Object.defineProperty(ev, 'clipboardData', {value: dt});
        ed.dispatchEvent(ev);
    }""", b64)
    page.wait_for_timeout(9000)
    state = page.evaluate("""() => ({
        img: !!document.querySelector('[data-testid="editor"] img'),
        html: (document.querySelector('[data-testid="editor"]')||{}).innerHTML?.slice(0, 300)
    })""")
    print("METHOD A paste-file: img present:", state["img"])
    print("html head:", state["html"][:200])
    ctx.close()
