# Probe LinkedIn article/newsletter editor entry points + DOM map.
import os, sys, time
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding="utf-8")

PROFILE = os.path.join(os.environ["LOCALAPPDATA"], "ms-playwright-mcp", "kme-daily")

def shot(p, name):
    p.screenshot(path=f"li_shots/{name}.png")
    print("shot:", name)

def dump(p, label):
    txt = p.evaluate("""() => {
      const els = [...document.querySelectorAll('button,[role=button],a[href],input,[contenteditable]')]
        .filter(e => { const r = e.getBoundingClientRect(); return r.width>2 && r.height>2; })
        .map(e => `${e.tagName} aria="${e.getAttribute('aria-label')||''}" href="${e.getAttribute('href')||''}" ph="${e.getAttribute('placeholder')||''}" ce="${e.getAttribute('contenteditable')||''}" txt="${(e.innerText||'').trim().slice(0,50)}"`)
        .filter(s => !/txt=""$/.test(s) || /aria="[^"]/.test(s));
      return els.slice(0, 120).join('\\n');
    }""")
    print(f"==== {label} ====\n{txt}\n")

with sync_playwright() as pw:
    ctx = pw.chromium.launch_persistent_context(
        PROFILE, channel="chrome", headless=False,
        args=["--disable-blink-features=AutomationControlled"],
        viewport={"width": 1400, "height": 900})
    ctx.grant_permissions(["clipboard-read", "clipboard-write"],
                          origin="https://www.linkedin.com")
    page = ctx.pages[0] if ctx.pages else ctx.new_page()

    page.goto("https://www.linkedin.com/feed/", wait_until="domcontentloaded", timeout=60000)
    time.sleep(6)
    shot(page, "probe_feed")
    dump(page, "feed")

    # look for Write article entries
    hits = page.evaluate("""() => {
      const els = [...document.querySelectorAll('a,button,[role=button],span,div')]
        .filter(e => /write article|article/i.test(e.innerText||'') && (e.innerText||'').length < 80);
      return els.slice(0,10).map(e => `${e.tagName} "${(e.innerText||'').trim()}"`);
    }""")
    print("article entries:", hits)

    # try the pulse editor URL
    page.goto("https://www.linkedin.com/pulse/article/new/", wait_until="domcontentloaded", timeout=60000)
    time.sleep(6)
    print("url:", page.url)
    shot(page, "probe_pulse_new")
    dump(page, "pulse new")

    time.sleep(20)
    ctx.close()
