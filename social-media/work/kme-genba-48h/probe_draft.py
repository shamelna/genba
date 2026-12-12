# Reopen the saved draft, dump body tag histogram + heading text.
import os, sys, time
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding="utf-8")
PROFILE = os.path.join(os.environ["LOCALAPPDATA"], "ms-playwright-mcp", "kme-daily")

with sync_playwright() as pw:
    ctx = pw.chromium.launch_persistent_context(
        PROFILE, channel="chrome", headless=False,
        args=["--disable-blink-features=AutomationControlled"],
        viewport={"width": 1400, "height": 900})
    page = ctx.pages[0] if ctx.pages else ctx.new_page()
    page.goto("https://www.linkedin.com/article/new/", wait_until="domcontentloaded", timeout=60000)
    time.sleep(7)
    page.screenshot(path="li_shots/probe_reopen.png")
    body = page.locator('div[aria-label="Article editor content"][contenteditable="true"]')
    ih = body.inner_html()
    import re, collections
    tags = collections.Counter(re.findall(r"<(\w+)", ih))
    print("tag histogram:", dict(tags))
    for tag in ("h1","h2","h3","h4"):
        for m in re.findall(rf"<{tag}[^>]*>(.*?)</{tag}>", ih):
            print(tag, "->", re.sub(r"<[^>]+>","",m)[:70])
    # headings by class
    for m in re.findall(r'class="[^"]*heading[^"]*"[^>]*>([^<]{0,80})', ih):
        print("heading-class ->", m[:70])
    # scroll to top, screenshot top of body
    page.evaluate("window.scrollTo(0,0)")
    time.sleep(1)
    body.scroll_into_view_if_needed()
    page.screenshot(path="li_shots/probe_body_top.png")
    time.sleep(5)
    ctx.close()
