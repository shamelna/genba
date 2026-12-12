from playwright.sync_api import sync_playwright
p = sync_playwright().start()
browser = p.chromium.connect_over_cdp("http://127.0.0.1:9445")
ctx = browser.contexts[0]
page = ctx.pages[0]
page.bring_to_front()
# scroll inside the publish dialog
page.evaluate("""() => {
    const cands = [...document.querySelectorAll('div')].filter(d => d.scrollHeight > d.clientHeight + 100 && d.clientHeight > 200);
    for (const d of cands) d.scrollTop = d.scrollHeight;
}""")
page.wait_for_timeout(800)
page.screenshot(path="sched-dialog2.png")
txt = page.evaluate("() => document.body.innerText")
import re
for kw in ["schedule", "Schedule", "later", "date", "time"]:
    if kw in txt:
        print("FOUND KEYWORD:", kw)
# print the section of dialog text below 'Add tags'
idx = txt.find("Add tags")
print("TAIL:", txt[idx:idx+400].replace(chr(10), ' | '))
pass
