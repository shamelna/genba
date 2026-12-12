# Drive LinkedIn article editor: publish-as KME, title, cover, body paste, publish.
# Usage: python write_article.py [--dry-run]   (--dry-run stops before Next/Publish)
import base64, html as htmlmod, os, re, sys, time
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding="utf-8")

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "..", "..", "out", "kme-genba-48h")
PROFILE = os.path.join(os.environ["LOCALAPPDATA"], "ms-playwright-mcp", "kme-daily")

TITLE = "Genba Ikigai Foundations: 10% Off for 48 Hours (KME Exclusive)"
COVER = os.path.abspath(os.path.join(OUT, "article-cover-1920x1080.jpg"))
BODY_HTML = open(os.path.join(HERE, "article-body.html"), encoding="utf-8").read()
PUBLISH_AS = "KAIZEN Made Easy"
DRY = "--dry-run" in sys.argv


def log(m): print(f"[{time.strftime('%H:%M:%S')}] {m}", flush=True)
def shot(p, n): p.screenshot(path=f"li_shots/{n}.png"); log("shot " + n)


def click_option_in_open_menu(page, text):
    """Click a menu item whose text matches, inside any visible dropdown/menu."""
    return page.evaluate("""(text) => {
      const cands = [...document.querySelectorAll('[role=menu] *,[role=listbox] *,[class*=dropdown__content] *,[class*=menu] *')]
        .filter(e => { const r = e.getBoundingClientRect(); return r.width>4 && r.height>4; });
      const exact = cands.filter(e => (e.innerText||'').trim() === text);
      const leaf = exact.filter(e => e.children.length===0 || [...e.children].every(c => !(c.innerText||'').trim()));
      const e = leaf[0] || exact[0];
      if (e) { (e.closest('li,button,[role=option],[role=menuitem],[role=radio]') || e).click(); return e.tagName + ' clicked'; }
      return null;
    }""", text)


with sync_playwright() as pw:
    ctx = pw.chromium.launch_persistent_context(
        PROFILE, channel="chrome", headless=False,
        args=["--disable-blink-features=AutomationControlled"],
        viewport={"width": 1400, "height": 900})
    ctx.grant_permissions(["clipboard-read", "clipboard-write"], origin="https://www.linkedin.com")
    page = ctx.pages[0] if ctx.pages else ctx.new_page()
    page.goto("https://www.linkedin.com/article/new/", wait_until="domcontentloaded", timeout=60000)
    time.sleep(7)

    # --- 1. publish-as: KAIZEN Made Easy ---
    author_btn = page.locator('button.artdeco-dropdown__trigger').filter(has_text="Radwan").first
    author_btn.click(); time.sleep(2)
    shot(page, "drv_menu_open")
    res = click_option_in_open_menu(page, PUBLISH_AS)
    log("publish-as click: " + str(res))
    time.sleep(1)
    # ensure "Individual article" selected under Publish to
    res2 = click_option_in_open_menu(page, "Individual article")
    log("individual article click: " + str(res2))
    time.sleep(1.5)
    # close dropdown via its trigger
    try:
        author_btn.click(); time.sleep(1)
    except Exception:
        page.mouse.click(700, 300); time.sleep(1)
    shot(page, "drv_after_identity")

    # --- 2. title ---
    tarea = page.locator('textarea.article-editor-headline__textarea')
    tarea.click(); tarea.fill(TITLE); time.sleep(1)

    # --- 3. cover ---
    with page.expect_file_chooser(timeout=10000) as fci:
        page.locator('button[aria-label="Upload from computer"]').first.click()
    fci.value.set_files(COVER)
    time.sleep(6)  # upload + crop UI render
    shot(page, "drv_cover_uploaded")
    for label in ("Apply", "Done", "Next", "Save", "Confirm"):
        b = page.locator(f'button:has-text("{label}")').filter(visible=True)
        if b.count():
            b.first.click(); log("cover dialog: " + label); time.sleep(3)
            break
    shot(page, "drv_cover_done")

    # --- 4. body via real clipboard HTML paste ---
    plain = re.sub(r"<[^>]+>", " ", BODY_HTML)
    plain = htmlmod.unescape(re.sub(r"\s+", " ", plain)).strip()
    page.evaluate("""async ([h, t]) => {
      const item = new ClipboardItem({
        'text/html': new Blob([h], {type: 'text/html'}),
        'text/plain': new Blob([t], {type: 'text/plain'})
      });
      await navigator.clipboard.write([item]);
    }""", [BODY_HTML, plain])
    body = page.locator('div[aria-label="Article editor content"][contenteditable="true"]')
    body.click(); time.sleep(1)
    page.keyboard.press("Control+v")
    time.sleep(5)
    shot(page, "drv_after_paste")
    ih = body.inner_html()
    log("body check: h2=%d ul=%d img=%d links=%d" % (
        ih.count("<h2"), ih.count("<ul"), ih.count("<img"), ih.count("youtu.be")))

    if DRY:
        log("DRY RUN — stopping before Next.")
        time.sleep(10); ctx.close(); sys.exit(0)

    # --- 5. Next → publish screen (inspect only) ---
    page.locator('button.article-editor-nav__publish').first.click()
    time.sleep(4)
    shot(page, "drv_after_next")
    dump = page.evaluate("""() => [...document.querySelectorAll('button,[role=button],input,textarea,select,[role=radio],[role=option]')]
      .filter(e=>{const r=e.getBoundingClientRect();return r.width>2&&r.height>2})
      .map(e=>`${e.tagName} "${(e.innerText||'').trim().slice(0,50)}" aria="${e.getAttribute('aria-label')||''}" val="${e.value||''}" ph="${e.getAttribute('placeholder')||''}"`).join('\\n')""")
    log("publish screen:\n" + dump)
    log("holding browser open 90s for inspection")
    time.sleep(90)
    ctx.close()
