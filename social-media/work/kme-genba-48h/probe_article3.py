# Probe editor internals: author dropdown, media icon, Manage menu.
import os, sys, time
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding="utf-8")

PROFILE = os.path.join(os.environ["LOCALAPPDATA"], "ms-playwright-mcp", "kme-daily")

def dump(p, label):
    txt = p.evaluate("""() => {
      const els = [...document.querySelectorAll('button,[role=button],[role=option],[role=menuitem],[role=listbox] *,a[href],input,[contenteditable],li')]
        .filter(e => { const r = e.getBoundingClientRect(); return r.width>2 && r.height>2; })
        .map(e => `${e.tagName} aria="${e.getAttribute('aria-label')||''}" cls="${(e.className||'').toString().slice(0,50)}" txt="${(e.innerText||'').trim().slice(0,70)}"`)
        .filter(s => /txt="[^"]/.test(s) || /aria="[^"]/.test(s));
      return els.slice(0, 100).join('\\n');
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

    # 1. author / publish-as dropdown
    page.locator('button.artdeco-dropdown__trigger').first.click()
    time.sleep(2)
    page.screenshot(path="li_shots/probe_author_menu.png")
    dump(page, "author dropdown")

    # close dropdown: click its trigger again (never Escape per skill)
    try:
        page.locator('button.artdeco-dropdown__trigger').first.click()
        time.sleep(1)
    except Exception:
        pass

    # 2. last toolbar icon (media embed?)
    tb = page.locator('.article-editor-toolbar, [class*="toolbar"]').first
    icons = page.locator('button[class*="article-editor-toolbar"], .article-editor-toolbar button')
    print("toolbar buttons:", icons.count())
    for i in range(icons.count()):
        el = icons.nth(i)
        print("  ", i, el.get_attribute("aria-label"), "|", (el.inner_text() or "")[:30])

    # click the rightmost toolbar button
    n = icons.count()
    if n:
        icons.nth(n - 1).click()
        time.sleep(2)
        page.screenshot(path="li_shots/probe_last_icon.png")
        dump(page, "after last toolbar icon")

    # dismiss any dialog: click neutral top area
    page.mouse.click(700, 40)
    time.sleep(1)

    # 3. Manage menu
    page.locator('button:has-text("Manage")').filter(visible=True).first.click()
    time.sleep(2)
    page.screenshot(path="li_shots/probe_manage.png")
    dump(page, "manage menu")

    time.sleep(10)
    ctx.close()
