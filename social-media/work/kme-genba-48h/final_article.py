# FINAL run: build the KME article, share note, schedule 23:45 tonight, submit.
import base64, html as htmlmod, os, re, sys, time
from datetime import datetime
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding="utf-8")

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "..", "..", "out", "kme-genba-48h")
PROFILE = os.path.join(os.environ["LOCALAPPDATA"], "ms-playwright-mcp", "kme-daily")

TITLE = "Genba Ikigai Foundations: 10% Off for 48 Hours (KME Exclusive)"
COVER = os.path.abspath(os.path.join(OUT, "article-cover-1920x1080.jpg"))
BODY_HTML = open(os.path.join(HERE, "article-body.html"), encoding="utf-8").read()
SHARE = open(os.path.join(OUT, "post-copy.txt"), encoding="utf-8").read().strip()
PUBLISH_AS = "KAIZEN Made Easy"
WHEN = datetime.strptime("2026-11-19 23:45", "%Y-%m-%d %H:%M")

def log(m): print(f"[{time.strftime('%H:%M:%S')}] {m}", flush=True)
def shot(p, n): p.screenshot(path=f"li_shots/{n}.png"); log("shot " + n)

def click_option_in_open_menu(page, text):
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

    # 1. publish-as KME + individual article
    author_btn = page.locator('button.artdeco-dropdown__trigger').filter(has_text="Radwan").first
    author_btn.click(); time.sleep(2)
    log("publish-as: " + str(click_option_in_open_menu(page, PUBLISH_AS)))
    time.sleep(1)
    log("individual: " + str(click_option_in_open_menu(page, "Individual article")))
    time.sleep(1.5)
    try: author_btn.click(); time.sleep(1)
    except Exception: page.mouse.click(700, 300); time.sleep(1)

    # 2. title
    tarea = page.locator('textarea.article-editor-headline__textarea')
    tarea.click(); tarea.fill(TITLE); time.sleep(1)

    # 3. cover
    with page.expect_file_chooser(timeout=10000) as fci:
        page.locator('button[aria-label="Upload from computer"]').first.click()
    fci.value.set_files(COVER)
    time.sleep(6)
    for label in ("Apply", "Done", "Next", "Save", "Confirm"):
        b = page.locator(f'button:has-text("{label}")').filter(visible=True)
        if b.count():
            b.first.click(); log("cover dialog: " + label); time.sleep(3)
            break

    # 4. body paste
    plain = htmlmod.unescape(re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", BODY_HTML))).strip()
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
    ih = body.inner_html()
    log("body: headings=%d ul=%d img=%d links=%d" % (
        ih.count("article-editor-heading"), ih.count("<ul"), ih.count("<img"), ih.count("youtu.be")))
    if ih.count("youtu.be") < 5 or ih.count("<img") < 1:
        log("ABORT: body incomplete"); shot(page, "fin_body_bad"); time.sleep(15); ctx.close(); sys.exit(1)

    # clear cover caption(s) — must be empty
    page.evaluate("""document.querySelectorAll('textarea').forEach(t => {
      if (/caption|credit/i.test(t.getAttribute('aria-label')||'') || /caption/i.test(t.placeholder||'')) {
        if (t.value) { t.value=''; t.dispatchEvent(new Event('input',{bubbles:true})); }
      }
    })""")

    # wait for autosave to settle — "still saving" blocks Next
    for i in range(40):
        saved = page.evaluate("document.body.innerText.includes('Draft - saved')")
        saving = page.evaluate("document.body.innerText.includes('still saving')")
        if saved and not saving:
            break
        time.sleep(1)
    log("draft saved state reached")

    # 5. Next -> publish dialog -> share note (retry while 'still saving' blocks)
    for attempt in range(3):
        page.locator('button.article-editor-nav__publish').first.click()
        time.sleep(4)
        if page.locator('button[aria-label="Schedule post"]').count() or \
           page.evaluate("document.body.innerText.includes('Tell your network')"):
            break
        log(f"Next attempt {attempt+1}: dialog did not open, waiting for save")
        time.sleep(6)
    shot(page, "fin_dialog")
    # share note field: contenteditable inside the publish dialog
    note_sel = page.evaluate("""() => {
      const dlg = document.querySelector('[data-test-modal-container], .artdeco-modal, [role=dialog]');
      const els = [...(dlg||document.createElement('div')).querySelectorAll('[contenteditable=true],textarea,[data-placeholder]')]
        .filter(e => { const r=e.getBoundingClientRect(); return r.width>10 && r.height>10; });
      const e = els.find(e => /Tell your network/i.test((e.getAttribute('data-placeholder')||'') + (e.getAttribute('aria-label')||'') + (e.innerText||'').slice(0,80)));
      if (!e) return null;
      e.setAttribute('data-share-note','1');
      return e.tagName + '|' + (e.getAttribute('data-placeholder')||'');
    }""")
    if note_sel:
        log("share note target: " + note_sel)
        page.locator('[data-share-note="1"]').click()
        page.keyboard.insert_text(SHARE)
        time.sleep(2)
        log("share note filled")
    else:
        log("WARN: share note field not found")
    shot(page, "fin_note")

    # 6. schedule -> 23:45
    page.locator('button[aria-label="Schedule post"]').first.click()
    time.sleep(2.5)
    shot(page, "fin_sched_dialog")
    ins = page.locator('input')
    date_in = time_in = None
    for i in range(ins.count()):
        el = ins.nth(i)
        if not el.is_visible(): continue
        v = el.input_value()
        if re.match(r"^\d{1,2}/\d{1,2}/\d{4}$", v): date_in = el
        elif re.search(r"[AP]M$", v): time_in = el
    if not date_in or not time_in:
        log("ABORT: schedule inputs not found"); shot(page, "fin_noinputs"); time.sleep(15); ctx.close(); sys.exit(1)
    hh = WHEN.hour % 12 or 12
    time_str = f"{hh}:{WHEN.minute:02d} {'AM' if WHEN.hour < 12 else 'PM'}"
    date_str = f"{WHEN.month}/{WHEN.day}/{WHEN.year}"
    date_in.click(); date_in.fill(date_str)
    time.sleep(0.5)
    page.keyboard.press("Enter")       # commit date, close calendar
    time.sleep(1)
    # remove calendar + any floating popups that cover the time input
    page.evaluate("document.querySelectorAll('.artdeco-calendar__wrapper,[data-floating-ui-portal],[class*=typeahead__inner]').forEach(e => e.remove())")
    time.sleep(0.5)
    time_in.fill(time_str)             # fill focuses via DOM, bypasses overlays
    time.sleep(1.5)
    # pick the matching suggestion; fall back to Enter on the combobox
    opt = page.locator(f'[data-testid="time-picker-option"]:has-text("{time_str}"), [role="option"]:has-text("{time_str}")')
    if opt.count():
        opt.first.click()
    else:
        time_in.press("Enter")
    time.sleep(1.5)
    shot(page, "fin_timepicked")
    # the schedule dialog confirms via its own "Next" inside the sharebox modal
    sched_next = page.locator('[data-test-modal-container] button:has-text("Next")').filter(visible=True)
    if not sched_next.count():
        log("ABORT: no Next in schedule dialog"); shot(page, "fin_badpreview"); time.sleep(15); ctx.close(); sys.exit(1)
    sched_next.first.click()
    time.sleep(3)
    shot(page, "fin_armed")

    # 7. submit — only if a button in the modal reads exactly "Schedule"
    sched_btn = page.locator('[data-test-modal-container]').get_by_role("button", name="Schedule", exact=True)
    if not sched_btn.count():
        log("ABORT: submit button is not 'Schedule' — refusing to publish now")
        shot(page, "fin_button_not_schedule"); time.sleep(15); ctx.close(); sys.exit(1)
    sched_btn.first.click()
    log("clicked Schedule")
    # wait for the publish dialog to close (share-note field disappears)
    closed = False
    for _ in range(40):
        if not page.locator('[data-share-note="1"]').count():
            closed = True
            break
        time.sleep(1)
    log("dialog closed: " + str(closed))
    time.sleep(3)
    shot(page, "fin_done")
    log("final url: " + page.url)

    # verify via Manage -> Scheduled
    try:
        page.locator('button[aria-label="Manage menu"]').first.click()
        time.sleep(2)
        page.locator('li').filter(has_text="Scheduled").first.click()
        time.sleep(4)
        shot(page, "fin_scheduled_list")
        lst = page.evaluate("() => document.body.innerText.slice(0, 3000)")
        log("scheduled list contains title: " + str("Genba Ikigai Foundations" in lst))
    except Exception as e:
        log("scheduled list check failed: " + str(e)[:120])
    time.sleep(8)
    ctx.close()
