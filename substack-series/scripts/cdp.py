"""Step driver for the live CDP chrome. Usage: python cdp.py <step> [args]"""
import sys, time, json
from playwright.sync_api import sync_playwright

def connect():
    p = sync_playwright().start()
    browser = p.chromium.connect_over_cdp("http://127.0.0.1:9445")
    ctx = browser.contexts[0]
    page = ctx.pages[0] if ctx.pages else ctx.new_page()
    return p, browser, page

def shot(page, name):
    page.screenshot(path=f"cdp-{name}.png")
    print("shot:", name, "| url:", page.url[:90], flush=True)

step = sys.argv[1]
p, browser, page = connect()

if step == "drafts":
    page.bring_to_front()
    page.goto("https://ahmedredwan.substack.com/publish/posts/published", wait_until="domcontentloaded")
    page.wait_for_timeout(4000)
    try:
        page.locator('div[role="tab"]:has-text("Drafts"), button:has-text("Drafts")').first.click()
        page.wait_for_timeout(2500)
    except Exception as e:
        print("tab click issue:", str(e)[:120])
    shot(page, "drafts")
elif step == "open":
    page.locator('a:has-text("Before You Fix the Process")').first.click()
    page.wait_for_timeout(5000)
    shot(page, "open")
elif step == "continue":
    # close the settings sidebar if open, then click Continue
    try:
        kb = page.locator('button:has-text("Done")')
        if kb.first.is_visible(timeout=800):
            kb.first.click(); page.wait_for_timeout(800)
    except Exception: pass
    page.locator('button:has-text("Continue")').first.click()
    page.wait_for_timeout(3000)
    shot(page, "continue")
elif step == "send":
    page.locator('button:has-text("Send to everyone now")').first.click()
    page.wait_for_timeout(3000)
    shot(page, "send")
elif step == "nobuttons":
    try:
        nb = page.locator('button:has-text("Publish without buttons")')
        if nb.is_visible(timeout=2500):
            nb.click()
            print("clicked publish-without-buttons")
            page.wait_for_timeout(2500)
    except Exception as e:
        print("no nb modal:", str(e)[:100])
    shot(page, "nobuttons")
elif step == "code":
    code = sys.argv[2]
    boxes = page.locator('[role=dialog] input, input[inputmode="numeric"], input[maxlength="1"]')
    n = boxes.count()
    print("code inputs found:", n)
    try:
        boxes.first.click()
        page.keyboard.type(code, delay=100)
        print("typed", code)
    except Exception as e:
        print("type fail:", str(e)[:150])
    page.wait_for_timeout(6000)
    shot(page, "code-done")
elif step == "state":
    info = page.evaluate("""() => ({
        url: location.href,
        dialogs: [...document.querySelectorAll('[role=dialog]')].map(d => (d.innerText||'').slice(0,150)),
        inputs: [...document.querySelectorAll('[role=dialog] input')].length
    })""")
    print(json.dumps(info, indent=1)[:800])
    shot(page, "state")

pass  # keep browser alive
