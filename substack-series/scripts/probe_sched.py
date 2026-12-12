from playwright.sync_api import sync_playwright
p = sync_playwright().start()
browser = p.chromium.connect_over_cdp("http://127.0.0.1:9445")
ctx = browser.contexts[0]
page = ctx.pages[0]
page.bring_to_front()
# open a fresh draft to inspect the publish dialog scheduling affordances
page.goto("https://ahmedredwan.substack.com/publish/posts/drafts", wait_until="domcontentloaded")
page.wait_for_timeout(4000)
page.locator('a:has-text("Before You Fix the Process")').first.click()
page.wait_for_timeout(5000)
page.locator('button:has-text("Continue")').first.click()
page.wait_for_timeout(3000)
info = page.evaluate("""() => {
    const txt = document.body.innerText.toLowerCase();
    const buttons = [...document.querySelectorAll('button')].map(b => (b.innerText||'').trim()).filter(Boolean);
    return {
        hasScheduleWord: txt.includes('schedule'),
        buttons: buttons.slice(0, 20)
    };
}""")
print(info)
# scroll the dialog down to see if there's a schedule section
page.evaluate("() => { const d = document.querySelector('[role=dialog]') || document.body; window.scrollTo(0, 9999); }")
page.wait_for_timeout(500)
page.screenshot(path="sched-dialog.png")
pass
