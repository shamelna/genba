"""Enumerate all page types per course: edit URL, public URL, block list, language."""
import json
from playwright.sync_api import sync_playwright

COURSES = {"2484211":"A3+7QC (AR)","2477525":"A3+7QC","2481605":"VSM",
           "2490283":"TPS","2492896":"Yellow Belt","2859803":"5S",
           "2862081":"TPM","2872795":"BPM","2989906":"BPM Fund","2897487":"BIOMASS",
           "2959484":"GENBA Foundations","3034799":"GENBA First Ground"}

out = {}
with sync_playwright() as p:
    b = p.chromium.connect_over_cdp("http://localhost:9444")
    ctx = b.contexts[0]
    page = ctx.new_page()
    for cid, name in COURSES.items():
        page.goto(f"https://academy.continuousimprovement.education/admin-app/courses/{cid}/pages",
                  wait_until="domcontentloaded", timeout=60000)
        page.wait_for_timeout(6000)
        # rows of the pages table: collect each row's label + edit/public links
        rows = page.evaluate("""() => {
          const items = [];
          // find all Edit links and infer their row context
          document.querySelectorAll('a[href*="/edit"], a[href*="checkout-page"]').forEach(a => {
            const row = a.closest('tr, li, div[class*=row], div[class*=item], section') || a.parentElement;
            const pub = row ? row.querySelector('a[href*="/p/"], a[href*="private_pages"]') : null;
            items.push({
              label: (row ? row.innerText : a.innerText).trim().split(String.fromCharCode(10))
                     .filter(s=>s.trim() && !/^(Edit|Preview|Duplicate|Delete)$/.test(s.trim()))[0] || '',
              edit: a.href,
              pub: pub ? pub.href : null
            });
          });
          return items;
        }""")
        out[cid] = {"name": name, "pages": rows}
        print("=====", cid, name)
        for r in rows:
            print("  ", r["label"][:60], "|", r["edit"].split("education")[-1], "|", (r["pub"] or "").split("education")[-1][:60])

with open("scripts/course_pages.json", "w", encoding="utf8") as f:
    json.dump(out, f, ensure_ascii=False, indent=1)
print("saved course_pages.json")
