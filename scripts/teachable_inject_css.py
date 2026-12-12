from playwright.sync_api import sync_playwright

BASE = r"C:\Users\eng_a\Documents\Genba Ikigai\scripts"
CSS = (open(BASE + r"\genba-teachable-css.txt", encoding="utf-8").read()
       + "\n\n"
       + open(BASE + r"\ka-teachable-css.txt", encoding="utf-8").read())

TAGGER = """
<!-- Course-page brand tagger: gi-page on Genba Ikigai pages, ka-page elsewhere -->
<script>
(function () {
  var d = document.documentElement;
  function tag() {
    var s = (location.pathname + ' ' + (document.title || '')).toLowerCase();
    try {
      ['og:url','og:title','twitter:title'].forEach(function (k) {
        var m = document.querySelector('meta[property="' + k + '"],meta[name="' + k + '"]');
        if (m && m.content) s += ' ' + m.content.toLowerCase();
      });
    } catch (e) {}
    d.classList.remove('gi-page', 'ka-page');
    d.classList.add(/genba/.test(s) ? 'gi-page' : 'ka-page');
  }
  tag();
  document.addEventListener('DOMContentLoaded', tag);
})();
</script>
"""

with sync_playwright() as p:
    b = p.chromium.connect_over_cdp("http://localhost:9444")
    ctx = b.contexts[0]
    page = next(pg for pg in ctx.pages if "code-snippets" in pg.url)

    # CSS editor
    print(page.evaluate("""(css) => {
      ace.edit(document.querySelectorAll('.ace_editor')[0]).setValue(css, -1);
      return 'css set';
    }""", CSS))

    # head snippet — append tagger if missing
    print(page.evaluate("""(tagger) => {
      const ed = ace.edit(document.querySelectorAll('.ace_editor')[1]);
      let v = ed.getValue();
      if (!v.includes('gi-page')) {
        ed.setValue(v + tagger, -1);
        return 'tagger appended';
      }
      return 'tagger already present';
    }""", TAGGER))

    page.wait_for_timeout(1000)
    page.evaluate("""() => {
      const btns = [...document.querySelectorAll('button, input[type=submit]')]
        .filter(e => /save/i.test(e.innerText || e.value || ''));
      if (btns.length) btns[0].click();
    }""")
    page.wait_for_timeout(4000)
    print(page.evaluate(
        "ace.edit(document.querySelectorAll('.ace_editor')[0]).getValue().length"))
    print(page.evaluate(
        "ace.edit(document.querySelectorAll('.ace_editor')[1]).getValue().includes('gi-page')"))
    print("saved")
