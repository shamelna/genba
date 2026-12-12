from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.connect_over_cdp("http://localhost:9444")
    ctx = b.contexts[0]
    page = next(pg for pg in ctx.pages if "site/pages" in pg.url)
    print(page.evaluate("""() => {
      const out = [];
      document.querySelectorAll('input,textarea,[contenteditable],select,button,[role=switch],[role=combobox]').forEach(e => {
        const r = e.getBoundingClientRect();
        if (r.left < 300 && r.width > 0)
          out.push((e.tagName+':'+(e.type||e.getAttribute('role')||'')+':'+(e.name||e.id||'')+':'+(e.getAttribute('data-testid')||'')+':'+(e.innerText||e.value||'').slice(0,40)).replace(/\\n/g,' '));
      });
      return out.join('\\n');
    }"""))
