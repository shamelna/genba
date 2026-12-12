# delete_dup.py — scheduled list -> delete the plain feed post at 11:45 (keep article post)
import sys, time, pathlib
sys.stdout.reconfigure(encoding="utf-8", errors="replace")
from playwright.sync_api import sync_playwright

PROFILE = pathlib.Path.home() / "AppData/Local/ms-playwright-mcp/kme-daily"
SHOTS = pathlib.Path(__file__).parent / "li_shots"
KME_URN = "urn%3Ali%3Afsd_company%3A70029996"

def log(m): print(f"[{time.strftime('%H:%M:%S')}] {m}", flush=True)

with sync_playwright() as pw:
    ctx = pw.chromium.launch_persistent_context(
        str(PROFILE), headless=False, channel="chrome",
        viewport={"width": 1400, "height": 900},
        args=["--disable-blink-features=AutomationControlled", "--start-maximized"])
    page = ctx.new_page()
    page.goto(f"https://www.linkedin.com/article/new/?author={KME_URN}", wait_until="domcontentloaded")
    time.sleep(8)
    page.locator('button[aria-label="Manage menu"]').first.click(); time.sleep(2)
    page.locator('li').filter(has_text="Drafts").first.click(); time.sleep(5)
    page.locator('li:has-text("Genba Ikigai Foundations"), div:has-text("Genba Ikigai Foundations")').last.click()
    time.sleep(6)
    page.locator('button.article-editor-nav__publish').first.click(); time.sleep(4)
    page.locator('button[aria-label="Schedule post"]').first.click(); time.sleep(3)
    page.locator('a:has-text("scheduled"), button:has-text("scheduled"), li:has-text("scheduled"), div[role="button"]:has-text("scheduled")').first.click()
    time.sleep(4)
    disc = page.locator('button:has-text("Discard")').filter(visible=True)
    if disc.count():
        disc.first.click(); time.sleep(8)

    # mark the top "..." button of the plain-post entry (offer text, no article card)
    found = page.evaluate("""() => {
      const scope = document.querySelector('[data-test-modal-container]') || document;
      const cands = [...scope.querySelectorAll('li,article,div')].filter(el => {
        const it = el.innerText || '';
        return it.split('Scheduled by').length - 1 === 1
          && /11:45 PM/.test(it) && /48-hour offer/.test(it);
      });
      if (!cands.length) return 'no-entries';
      const plain = cands.filter(el => !/min read/.test(el.innerText||''));
      if (!plain.length) return 'plain-count-0';
      const entry = plain.sort((a,b) => (b.innerText||'').length - (a.innerText||'').length)[0];
      const btns = [...entry.querySelectorAll('button')]
        .filter(b => b.getBoundingClientRect().width > 5)
        .sort((a,b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top);
      if (!btns.length) return 'no-btn';
      const b = btns[0];
      b.scrollIntoView({block:'center'});
      b.setAttribute('data-del-target','1');
      return 'ok:' + (b.getAttribute('aria-label')||'') + '|' + entry.innerText.slice(0,60).replace(/\\n/g,' / ');
    }""")
    log("target: " + found)
    if not found.startswith("ok"):
        log("ABORT: could not isolate plain-post entry"); page.screenshot(path=str(SHOTS / "del_notarget.png")); ctx.close(); sys.exit(1)
    page.locator('button[data-del-target="1"]').click()
    time.sleep(4)
    page.screenshot(path=str(SHOTS / "del_detail.png"))
    # detail view opened — click the "..." actions button in its header
    ok = page.evaluate("""() => {
      const mods = [...document.querySelectorAll('[data-test-modal-container]')]
        .filter(m => m.getBoundingClientRect().width > 10);
      const top = mods[mods.length-1];
      const btns = [...top.querySelectorAll('button[aria-label]')]
        .filter(b => /more|option|action|menu|ellipsis/i.test(b.getAttribute('aria-label')||''));
      if (!btns.length) return 'no-menu:' + [...top.querySelectorAll('button[aria-label]')].map(b=>b.getAttribute('aria-label')).join('~');
      btns[0].setAttribute('data-del-target','1');
      return 'ok:' + btns[0].getAttribute('aria-label');
    }""")
    log("actions btn: " + ok)
    if not ok.startswith("ok"):
        ctx.close(); sys.exit(1)
    page.locator('button[data-del-target="1"]').click()
    time.sleep(3)
    page.screenshot(path=str(SHOTS / "del_menu.png"))
    log("menu: " + str(page.evaluate("[...document.querySelectorAll('[role=menu] *, li[role=option], [role=menuitem]')].map(e=>e.innerText.trim()).filter(t=>t && t.length<40).slice(0,10)")))

    d = page.get_by_text("Delete post", exact=True).filter(visible=True)
    if not d.count():
        log("ABORT: no Delete in menu"); page.screenshot(path=str(SHOTS / "del_nodelete.png")); ctx.close(); sys.exit(1)
    d.first.click(); time.sleep(3)
    page.screenshot(path=str(SHOTS / "del_confirm.png"))
    # confirm dialog
    c = page.locator('[data-test-modal-container] button:has-text("Delete"), [role="dialog"] button:has-text("Delete")').filter(visible=True)
    if c.count():
        c.last.click(); time.sleep(5)
    page.screenshot(path=str(SHOTS / "del_after.png"))
    txt = page.evaluate("document.body.innerText")
    n1145 = txt.count("11:45 PM")
    log("entries at 11:45 PM now: " + str(n1145))
    log("card still present: " + str("2 min read" in txt))
    time.sleep(5)
    ctx.close()
log("done")
