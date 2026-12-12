# Probe Manage menu -> drafts list in the article editor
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
    page.locator('button[aria-label="Manage menu"]').first.click()
    time.sleep(2)
    page.screenshot(path="li_shots/probe_manage2.png")
    print(page.evaluate("""() => {
      const els = [...document.querySelectorAll('[role=menu] *,[class*=dropdown__content] *,[class*=menu] *')]
        .filter(e => { const r=e.getBoundingClientRect(); return r.width>4&&r.height>4 && (e.innerText||'').trim(); })
        .map(e => `${e.tagName} href="${e.getAttribute('href')||''}" "${(e.innerText||'').trim().slice(0,70)}"`);
      return [...new Set(els)].slice(0,50).join('\\n');
    }"""))
    time.sleep(6)
    ctx.close()
