# Probe: author dropdown options + YouTube URL unfurl test in body.
import os, sys, time
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding="utf-8")

PROFILE = os.path.join(os.environ["LOCALAPPDATA"], "ms-playwright-mcp", "kme-daily")

def dump_menu(p, label):
    txt = p.evaluate("""() => {
      const roots = [...document.querySelectorAll('[role=menu],[role=listbox],.artdeco-dropdown__content,[class*=dropdown]')];
      const els = roots.flatMap(r => [...r.querySelectorAll('*')])
        .filter(e => { const b = e.getBoundingClientRect(); return b.width>4 && b.height>4 && e.children.length===0 && (e.innerText||'').trim(); })
        .map(e => `${e.tagName} "${(e.innerText||'').trim().slice(0,80)}"`);
      return [...new Set(els)].slice(0,60).join('\\n');
    }""")
    print(f"==== {label} ====\n{txt}\n", flush=True)

with sync_playwright() as pw:
    ctx = pw.chromium.launch_persistent_context(
        PROFILE, channel="chrome", headless=False,
        args=["--disable-blink-features=AutomationControlled"],
        viewport={"width": 1400, "height": 900})
    page = ctx.pages[0] if ctx.pages else ctx.new_page()
    page.goto("https://www.linkedin.com/article/new/", wait_until="domcontentloaded", timeout=60000)
    time.sleep(7)

    # 1. author dropdown — the button whose text includes "Newsletters" or "Radwan"
    btn = page.locator('button.artdeco-dropdown__trigger').filter(has_text="Radwan").first
    btn.click()
    time.sleep(2)
    page.screenshot(path="li_shots/probe_author_menu2.png")
    dump_menu(page, "author dropdown options")
    # close: click trigger again
    try:
        btn.click(); time.sleep(1)
    except Exception:
        pass

    # 2. YouTube unfurl test: type URL on its own line in body
    body = page.locator('div[aria-label="Article editor content"][contenteditable="true"]')
    body.click()
    page.keyboard.insert_text("test youtube embed")
    page.keyboard.press("Enter")
    page.keyboard.insert_text("https://youtu.be/49dsRSN_77Y")
    page.keyboard.press("Enter")
    time.sleep(4)
    page.screenshot(path="li_shots/probe_yt_unfurl.png")
    html = body.inner_html()
    print("body html after yt url:", html[:1200], flush=True)

    time.sleep(8)
    ctx.close()
