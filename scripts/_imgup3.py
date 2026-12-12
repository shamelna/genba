from playwright.sync_api import sync_playwright

IMG = r"C:\Users\eng_a\Documents\Genba Ikigai\design-system\imagery\photography\dusk-cairn-on-water.jpg"
with sync_playwright() as p:
    b = p.chromium.connect_over_cdp("http://localhost:9444")
    ctx = b.contexts[0]
    page = next(pg for pg in ctx.pages if "site/pages" in pg.url)

    # inspect upload widget (iframe?)
    print(page.evaluate("""() => {
      const ifr = [...document.querySelectorAll('iframe')].map(f => f.src.slice(0,100));
      const fi = [...document.querySelectorAll('input[type=file]')].length;
      return 'iframes:' + JSON.stringify(ifr) + ' fileinputs:' + fi;
    }"""))
    for fr in page.frames:
        fis = fr.locator('input[type=file]')
        try:
            n = fis.count()
        except Exception:
            n = -1
        print("frame", fr.url[:80], "file inputs:", n)

    # try setting the file input in whatever frame has it
    done = False
    for fr in page.frames:
        try:
            fi = fr.locator('input[type=file]')
            if fi.count():
                fi.first.set_input_files(IMG)
                print("uploaded via frame", fr.url[:80])
                done = True
                break
        except Exception as e:
            print("frame err", e)
    page.wait_for_timeout(15000)
    print(page.evaluate("document.body.innerText")[:600])
