from playwright.sync_api import sync_playwright
import sys

PROFILE = r"C:\Users\eng_a\AppData\Local\ms-playwright-mcp\substack-daily"
with sync_playwright() as p:
    ctx = p.chromium.launch_persistent_context(PROFILE, channel="chrome", headless=True)
    page = ctx.new_page()
    page.goto("https://ahmedredwan.substack.com/publish/post/new", wait_until="domcontentloaded")
    page.wait_for_timeout(6000)
    info = page.evaluate("""() => {
        const out = {};
        out.titleEls = [...document.querySelectorAll('textarea, input, [contenteditable]')].map(e => ({
            tag: e.tagName, ph: e.placeholder || '', cls: (e.className||'').toString().slice(0,80),
            ce: e.contentEditable, testid: e.getAttribute('data-testid') || ''
        })).slice(0, 15);
        out.prosemirror = !!document.querySelector('.ProseMirror');
        const t = document.querySelector('textarea');
        out.firstTextareaHTML = t ? t.outerHTML.slice(0, 300) : null;
        return out;
    }""")
    import json
    print(json.dumps(info, indent=1)[:2500])
    ctx.close()
