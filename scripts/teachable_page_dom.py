from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    b = p.chromium.connect_over_cdp("http://localhost:9444")
    ctx = b.contexts[0]
    page = ctx.new_page()
    page.goto("https://academy.continuousimprovement.education/private_pages/20455753?preview=logged_out",
              wait_until="domcontentloaded", timeout=60000)
    page.wait_for_timeout(6000)
    print("URL:", page.url)
    print(page.evaluate("""() => ({
      bodyClass: document.body.className,
      htmlClass: document.documentElement.className,
      sections: [...document.querySelectorAll('section, [class*=block], [class*=section]')]
        .slice(0, 30).map(e => e.tagName + '.' + e.className.toString().slice(0,80)),
    })"""))
    page.screenshot(path=r"C:\Users\eng_a\AppData\Local\Temp\gi_live.png", full_page=True)
