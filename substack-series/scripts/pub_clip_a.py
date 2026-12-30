import base64, os
from playwright.sync_api import sync_playwright

PROFILE = r"C:\Users\eng_a\AppData\Local\ms-playwright-mcp\substack-daily"
VIDEO = r"D:\junctions\genba-ikigai\promo\webinar-clips\clip-a-final.mp4"

TITLE = "Where does your hour go?"
SUB = "Join me and Mark Forkun live — Thursday 7 January, 21:00 CET"

PRE = """<p>AI just gave you back an hour every week. Who decides where it goes?</p><p>Not the software. You.</p>"""
POST = """<p>Join me and <a href="https://substack.com/@markforkun">Mark Forkun</a> live on Thursday 7 January, 21:00 CET — one hour on leading people through AI uncertainty and the role of the 16 Habits.</p><p>Every registrant gets the recording, the free 20-question 16 Habits self-assessment, and a certificate of attendance signed by Mark.</p><p>Times: New York 15:00 · Mexico City 14:00 · São Paulo 17:00 · Dubai 00:00 (Fri) · India 01:30 (Fri).</p><p>Seats: https://genba.kaizenacademy.education/course/webinar/</p><p>Kaizen yourself first. Enjoy the journey.</p>"""

def paste_html(page, html):
    page.evaluate("""(html) => {
        const ed = document.querySelector('[data-testid="editor"]');
        ed.focus();
        const dt = new DataTransfer();
        dt.setData('text/html', html);
        dt.setData('text/plain', html.replace(/<[^>]+>/g, ' '));
        const ev = new ClipboardEvent('paste', {clipboardData: dt, bubbles: true, cancelable: true});
        if (!ev.clipboardData) Object.defineProperty(ev, 'clipboardData', {value: dt});
        ed.dispatchEvent(ev);
    }""", html)
    page.wait_for_timeout(1500)

with sync_playwright() as p:
    ctx = p.chromium.launch_persistent_context(PROFILE, channel="chrome", headless=False,
        args=["--disable-blink-features=AutomationControlled"])
    page = ctx.new_page()
    page.goto("https://ahmedredwan.substack.com/publish/post/new", wait_until="domcontentloaded")
    page.wait_for_timeout(6000)
    if "sign-in" in page.url:
        print("LOGIN-WALL"); ctx.close(); raise SystemExit(5)
    print("editor:", page.url, flush=True)

    page.fill('textarea[data-testid="post-title"]', TITLE)
    page.fill('textarea.subtitle', SUB)

    ed = page.locator('[data-testid="editor"]')
    ed.click(); page.wait_for_timeout(400)
    paste_html(page, PRE)
    page.keyboard.press("Enter")

    # video via paste File
    b64 = base64.b64encode(open(VIDEO,"rb").read()).decode()
    page.evaluate("""async (b64) => {
        const ed = document.querySelector('[data-testid="editor"]');
        ed.focus();
        const res = await fetch('data:video/mp4;base64,' + b64);
        const blob = await res.blob();
        const file = new File([blob], 'clip.mp4', {type: 'video/mp4'});
        const dt = new DataTransfer();
        dt.items.add(file);
        const ev = new ClipboardEvent('paste', {clipboardData: dt, bubbles: true, cancelable: true});
        if (!ev.clipboardData) Object.defineProperty(ev, 'clipboardData', {value: dt});
        ed.dispatchEvent(ev);
    }""", b64)
    page.wait_for_timeout(12000)
    ok = page.evaluate("""() => !!document.querySelector('[data-testid="editor"] video, .ProseMirror video, [data-testid="editor"] iframe')""")
    print("video inserted:", ok, flush=True)
    page.screenshot(path="pa1-video.png")
    page.keyboard.press("Control+End"); page.wait_for_timeout(300)
    page.keyboard.press("Enter")
    paste_html(page, POST)
    page.wait_for_timeout(800)
    page.screenshot(path="pa2-full.png")

    # publish
    page.locator('button:has-text("Continue")').first.click()
    page.wait_for_timeout(3500)
    try:
        page.locator("xpath=//*[contains(text(),'Who can see your full post')]/following::*[text()='Everyone'][1]").click(timeout=3000)
        page.wait_for_timeout(700)
    except Exception as e: print("vis:", str(e)[:80])
    try:
        page.locator("xpath=//*[contains(text(),'Who can comment')]/following::*[text()='Free and paid subscribers'][1]").click(timeout=3000)
        page.wait_for_timeout(700)
    except Exception as e: print("comments:", str(e)[:80])
    page.screenshot(path="pa3-dialog.png")
    for label in ["Send to everyone now","Send now","Publish now","Publish"]:
        b = page.locator(f'button:has-text("{label}")')
        if b.count():
            b.first.click(); print("clicked:", label, flush=True); break
    page.wait_for_timeout(4000)
    if page.locator('button:has-text("Publish without buttons")').count():
        page.locator('button:has-text("Publish without buttons")').first.click()
        print("clicked: Publish without buttons", flush=True)
    page.wait_for_timeout(6000)
    page.screenshot(path="pa4-done.png")
    print("final url:", page.url, flush=True)
    ctx.close()
