"""Audit each KA sales page: block list, headings, CTA presence, language."""
import json, re
from playwright.sync_api import sync_playwright

PAGES = {
 "arabic-home1": "A3+7QC AR",
 "en-home": "A3+7QC EN",
 "en-home-1": "A3+7QC EN (copy)",
 "advanced-value-stream-mapping": "VSM",
 "toyota-production-system-and-lean-fundamentals1": "TPS",
 "arabic-lean-six-sigma-yellow-belt-iassc": "YB AR",
 "5s-learning-course": "5S",
 "tpm-fundamentals": "TPM",
 "business-process-management": "BPM",
 "business-process-management1": "BPM Fund",
 "biological-outbreak-management-assessment-and-support-biomass": "BIOMASS",
}

out = {}
with sync_playwright() as p:
    b = p.chromium.connect_over_cdp("http://localhost:9444")
    ctx = b.contexts[0]
    page = ctx.new_page()
    for slug, name in PAGES.items():
        try:
            page.goto(f"https://academy.continuousimprovement.education/p/{slug}",
                      wait_until="domcontentloaded", timeout=45000)
            page.wait_for_timeout(4500)
            d = page.evaluate("""() => {
              const blocks = [...document.querySelectorAll('.course-block')]
                .map(b => b.className.trim().split(/\\s+/).pop());
              const heads = [...document.querySelectorAll(
                '.blocks-page h1, .blocks-page h2, .banner__heading-group .header')]
                .map(h => h.innerText.trim()).filter(Boolean).slice(0,8);
              const cta = [...document.querySelectorAll(
                '.banner__button, .block__pricing__button, button')]
                .map(x => x.innerText.trim()).filter(Boolean).slice(0,5);
              const txt = document.body.innerText;
              return {blocks, heads, cta,
                      arabic: /[\\u0600-\\u06FF]/.test(txt),
                      len: txt.length};
            }""")
            out[slug] = d
            print("=====", name, "->", slug)
            print(" blocks:", d["blocks"])
            print(" heads:", json.dumps(d["heads"][:6], ensure_ascii=False)[:400])
            print(" cta:", d["cta"], "| ar:", d["arabic"], "| len:", d["len"])
        except Exception as e:
            print("=====", name, "ERR", str(e)[:80])

json.dump(out, open("scripts/page_audit.json","w",encoding="utf8"),
          ensure_ascii=False, indent=1)
