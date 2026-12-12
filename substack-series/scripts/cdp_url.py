from playwright.sync_api import sync_playwright
p = sync_playwright().start()
browser = p.chromium.connect_over_cdp("http://127.0.0.1:9445")
ctx = browser.contexts[0]
page = ctx.pages[0]
page.bring_to_front()
vp = page.locator('a:has-text("View post")').first
href = vp.get_attribute("href")
print("VIEW-POST-HREF:", href)
vp.click()
page.wait_for_timeout(5000)
print("LIVE-URL:", page.url)
state = page.evaluate("""() => ({
    iframe: !!document.querySelector('iframe[src*=youtube]'),
    img: !!document.querySelector('.body img, article img'),
    mention: !!document.querySelector('a[href*=markforkun]'),
    title: document.title
})""")
print("post state:", state)
page.screenshot(path="live-post.png")
pass
