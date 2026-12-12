# Probe https://www.linkedin.com/article/new/ editor DOM
import os, sys, time
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding="utf-8")

PROFILE = os.path.join(os.environ["LOCALAPPDATA"], "ms-playwright-mcp", "kme-daily")

def dump(p, label):
    txt = p.evaluate("""() => {
      const els = [...document.querySelectorAll('button,[role=button],a[href],input,[contenteditable],textarea')]
        .filter(e => { const r = e.getBoundingClientRect(); return r.width>2 && r.height>2; })
        .map(e => `${e.tagName} aria="${e.getAttribute('aria-label')||''}" ph="${e.getAttribute('placeholder')||''}" ce="${e.getAttribute('contenteditable')||''}" type="${e.getAttribute('type')||''}" cls="${(e.className||'').toString().slice(0,60)}" txt="${(e.innerText||'').trim().slice(0,60)}"`)
        .filter(s => !/txt=""$/.test(s) || /aria="[^"]|ph="[^"]|ce="t/.test(s));
      return els.slice(0, 140).join('\\n');
    }""")
    print(f"==== {label} ====\n{txt}\n", flush=True)

with sync_playwright() as pw:
    ctx = pw.chromium.launch_persistent_context(
        PROFILE, channel="chrome", headless=False,
        args=["--disable-blink-features=AutomationControlled"],
        viewport={"width": 1400, "height": 900})
    ctx.grant_permissions(["clipboard-read", "clipboard-write"],
                          origin="https://www.linkedin.com")
    page = ctx.pages[0] if ctx.pages else ctx.new_page()

    page.goto("https://www.linkedin.com/article/new/", wait_until="domcontentloaded", timeout=60000)
    time.sleep(8)
    print("url:", page.url, flush=True)
    page.screenshot(path="li_shots/probe_editor.png")
    dump(page, "editor")

    # click into the body editor to reveal the toolbar
    try:
        page.locator('[contenteditable="true"]').last.click()
        time.sleep(2)
        page.screenshot(path="li_shots/probe_editor_body.png")
        dump(page, "editor after body click")
    except Exception as e:
        print("body click fail:", e)

    time.sleep(15)
    ctx.close()
