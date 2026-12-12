from playwright.sync_api import sync_playwright
p = sync_playwright().start()
browser = p.chromium.connect_over_cdp("http://127.0.0.1:9445")
ctx = browser.contexts[0]
page = ctx.pages[0]
links = page.evaluate("""() => [...document.querySelectorAll('a')].map(a => a.href).filter(h => h && h.includes('/p/'))""")
print("p-links:", links[:6])
btns = page.evaluate("""() => [...document.querySelectorAll('a,button')].filter(e => (e.innerText||'').includes('View post')).map(e => ({tag: e.tagName, href: e.href || ''}))""")
print("viewpost:", btns)
pass
