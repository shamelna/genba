from playwright.sync_api import sync_playwright
p = sync_playwright().start()
browser = p.chromium.connect_over_cdp("http://127.0.0.1:9445")
ctx = browser.contexts[0]
page = ctx.pages[0]
page.bring_to_front()
# click the Scheduling row
try:
    row = page.locator('text=Schedule time to email and publish').first
    row.click()
    page.wait_for_timeout(1500)
except Exception as e:
    print("row click:", str(e)[:100])
info = page.evaluate("""() => {
    const dlg = document.querySelector('[role=dialog]') || document.body;
    const inputs = [...dlg.querySelectorAll('input')].map(i => ({type: i.type, ph: i.placeholder||'', val: i.value||''}));
    return {inputs, tail: dlg.innerText.slice(-500).split(String.fromCharCode(10)).join(' | ')};
}""")
print(info)
page.screenshot(path="sched-dialog3.png")
pass
