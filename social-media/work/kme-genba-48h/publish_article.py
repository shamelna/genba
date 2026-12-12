# Open the saved KME draft and schedule it for tonight 23:45 local.
import os, sys, time
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding="utf-8")
PROFILE = os.path.join(os.environ["LOCALAPPDATA"], "ms-playwright-mcp", "kme-daily")
WHEN = "2026-11-19 23:45"

def log(m): print(f"[{time.strftime('%H:%M:%S')}] {m}", flush=True)
def shot(p, n): p.screenshot(path=f"li_shots/{n}.png"); log("shot " + n)

def dump_clickables(p, label):
    print(f"==== {label} ====")
    print(p.evaluate("""() => [...document.querySelectorAll('button,[role=button],[role=option],[role=menuitem],[role=listbox] *,a,input')]
      .filter(e=>{const r=e.getBoundingClientRect();return r.width>3&&r.height>3})
      .map(e=>`${e.tagName} "${(e.innerText||'').trim().slice(0,60)}" aria="${e.getAttribute('aria-label')||''}" val="${e.value||''}" ph="${e.getAttribute('placeholder')||''}"`)
      .filter(s=>/".+?"/.test(s))
      .slice(0,80).join('\\n')"""), flush=True)

with sync_playwright() as pw:
    ctx = pw.chromium.launch_persistent_context(
        PROFILE, channel="chrome", headless=False,
        args=["--disable-blink-features=AutomationControlled"],
        viewport={"width": 1400, "height": 900})
    page = ctx.pages[0] if ctx.pages else ctx.new_page()
    page.goto("https://www.linkedin.com/article/new/", wait_until="domcontentloaded", timeout=60000)
    time.sleep(7)

    # Manage -> Drafts (real click on the LI)
    page.locator('button[aria-label="Manage menu"]').first.click()
    time.sleep(2)
    page.locator('li').filter(has_text="Drafts").first.click()
    time.sleep(4)
    shot(page, "pub_drafts_list")
    dump_clickables(page, "drafts list")
    print("drafts url:", page.url, flush=True)

    # open the draft whose text mentions our title
    hit = page.evaluate("""() => {
      const els = [...document.querySelectorAll('a,li,div,[role=button],[role=option]')]
        .filter(e => /Genba Ikigai Foundations/.test(e.innerText||'') && (e.innerText||'').length < 200);
      const e = els[els.length-1];
      if (e) { (e.closest('a,[role=button],li') || e).click(); return (e.innerText||'').trim().slice(0,80); }
      return null;
    }""")
    log("draft open: " + str(hit))
    time.sleep(5)
    shot(page, "pub_draft_open")
    print("url:", page.url, flush=True)

    # verify state
    ih = page.evaluate("""() => (document.querySelector('div[aria-label="Article editor content"]')||{innerHTML:''}).innerHTML""")
    hdr = page.evaluate("""() => (document.querySelector('button.artdeco-dropdown__trigger')||{innerText:''}).innerText""")
    title = page.evaluate("""() => (document.querySelector('textarea.article-editor-headline__textarea')||{value:''}).value""")
    log(f"identity: {hdr!r} | title: {title!r}")
    log("body check: h3=%d ul=%d img=%d links=%d" % (
        ih.count("article-editor-heading"), ih.count("<ul"), ih.count("<img"), ih.count("youtu.be")))

    # Next
    page.locator('button.article-editor-nav__publish').first.click()
    time.sleep(4)
    shot(page, "pub_after_next")
    dump_clickables(page, "after Next")

    # look for a schedule option
    sched = page.evaluate("""() => {
      const els = [...document.querySelectorAll('button,[role=button],a,[role=option],[role=radio],input')]
        .filter(e => {const r=e.getBoundingClientRect();return r.width>3&&r.height>3})
        .filter(e => /schedul/i.test((e.innerText||'') + (e.getAttribute('aria-label')||'')));
      const e = els[0];
      if (e) { e.click(); return (e.innerText||e.getAttribute('aria-label')||'').slice(0,60); }
      return null;
    }""")
    log("schedule option: " + str(sched))
    time.sleep(2)
    shot(page, "pub_schedule_ui")
    dump_clickables(page, "schedule ui")
    time.sleep(8)
    ctx.close()
