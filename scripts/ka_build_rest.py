"""Build TPM + BPM + BPM-Fundamentals sales pages in KA style."""
import sys
sys.path.insert(0, r"C:\Users\eng_a\Documents\Genba Ikigai\scripts")
from ka_build_lib import (to_list, add_block, back, paste_eds, paste_named,
                          upload_img, labels, move)
from playwright.sync_api import sync_playwright

A = r"C:\Users\eng_a\Documents\Windsurf\Kaizen Academy New Website"
AHMED = A + r"\uploads\Ahmed portrait.jpg"

COACH_H = "<h2>Your Coach: Ahmed Radwan</h2>"
COACH_D = """<p>Founder of Kaizen Academy. Lean Six Sigma Master Black Belt, Lean Bronze certified by the Shingo Institute, PMP and MBA.</p>
<p>Ahmed has spent 15+ years leading continuous improvement across manufacturing, services and government — and has trained 5,000+ professionals through Kaizen Academy and the Kaizen Made Easy community.</p>"""

COURSES = [
  {
    "edit": "https://academy.continuousimprovement.education/admin/site/pages/19636672/edit",
    "add_banner": False,   # TPM already has a banner with CTA
    "inside": """<h2>What's inside this course</h2>
<p>Total Productive Maintenance from the ground up — the strategies that keep equipment reliable and production flowing.</p>
<p><strong>Introduction to TPM</strong> — what TPM is, why it matters, and how it fits a modern operation.</p>
<p><strong>Foundation: 5S</strong> — the workplace organisation system every TPM programme stands on, taught in depth.</p>
<p><strong>Knowledge checks</strong> — quizzes to lock in each concept.</p>
<p><strong>Free consultation call</strong> — book time with your coach to apply TPM to your own equipment.</p>
<p><strong>Lifetime access</strong> — self-paced, covered by our 7-day money-back guarantee.</p>
<h3>Who it's for</h3>
<p>Maintenance technicians, production engineers, supervisors and plant managers who want equipment reliability to be everyone's job — not just the maintenance department's.</p>""",
    "faq": """<h2>Frequently Asked Questions</h2>
<p><strong>How long do I have access?</strong></p>
<p>Lifetime — enrol once and revisit the material whenever you need it.</p>
<p><strong>Do I need maintenance experience?</strong></p>
<p>No. The course builds from foundations, starting with 5S.</p>
<p><strong>Is there a certificate?</strong></p>
<p>Yes — a certificate of completion is issued when you finish the course and quizzes.</p>
<p><strong>What if it's not for me?</strong></p>
<p>You're covered by a 7-day money-back guarantee — see the policy on this page.</p>
<p><strong>Can I talk to the instructor?</strong></p>
<p>Yes — the course includes an option to book a free consultation call with your coach.</p>""",
  },
  {
    "edit": "https://academy.continuousimprovement.education/admin/site/pages/19667190/edit",
    "add_banner": True,
    "hero": A + r"\assets\images\courses_card_bpm.webp",
    "hero_h": "<h1>See your processes clearly. Fix them systematically.</h1>",
    "hero_s": ("<p>A complete Business Process Management toolkit — process mapping "
               "in draw.io, the 7 wastes, A3 thinking, root cause analysis and "
               "countermeasure planning. Self-paced · Lifetime access.</p>"),
    "plan": "$250",
    "btn": "Enrol Now — $250",
    "inside": """<h2>What's inside this course</h2>
<p>Everything you need to map, analyse and improve business processes — taught with the tools practitioners actually use.</p>
<p><strong>Process fundamentals</strong> — what a process is, the types you'll meet, performance metrics and the problems that hide inside them.</p>
<p><strong>Mapping and analysis</strong> — current-state mapping on gemba walks and in draw.io, the 7 wastes in business processes, target-condition setting.</p>
<p><strong>Root cause tools</strong> — A3 problem solving, the 5 Whys, and fishbone diagrams that actually get built, not just described.</p>
<p><strong>Countermeasures and implementation</strong> — future-state design and turning analysis into a plan people execute.</p>
<p><strong>Case study and quizzes</strong> — a worked scenario plus knowledge checks in every module.</p>
<p><strong>Lifetime access</strong> — covered by our 7-day money-back guarantee.</p>
<h3>Who it's for</h3>
<p>Business analysts, operations managers, CI practitioners and team leaders who need to improve office, service or operational processes — in any industry.</p>""",
    "faq": """<h2>Frequently Asked Questions</h2>
<p><strong>How long do I have access?</strong></p>
<p>Lifetime — enrol once and revisit the material whenever you need it.</p>
<p><strong>Do I need BPM or Lean experience?</strong></p>
<p>No. The course starts from what a process is and builds from there.</p>
<p><strong>Which tools do I need?</strong></p>
<p>Just a browser — mapping exercises use draw.io, which is free.</p>
<p><strong>Is there a certificate?</strong></p>
<p>Yes — a certificate of completion is issued when you finish all modules and quizzes.</p>
<p><strong>What if it's not for me?</strong></p>
<p>You're covered by a 7-day money-back guarantee — see the policy on this page.</p>""",
  },
  {
    "edit": "https://academy.continuousimprovement.education/admin/site/pages/20428437/edit",
    "add_banner": True,
    "hero": A + r"\assets\images\homepage_hero_main.webp",
    "hero_h": "<h1>Learn to map and improve any business process</h1>",
    "hero_s": ("<p>The focused fundamentals — process mapping in draw.io, the 7 "
               "wastes, current-state analysis and future-state design — in a "
               "compact course you can finish fast. 90 days of access.</p>"),
    "plan": "$19.99",
    "btn": "Enrol Now — $19.99",
    "inside": """<h2>What's inside this course</h2>
<p>A compact, hands-on introduction to business process mapping and improvement.</p>
<p><strong>Process basics</strong> — what a process is and the common problems that slow them down.</p>
<p><strong>Current-state mapping</strong> — gemba walks, the 7 wastes, and mapping your process in draw.io with guided exercises.</p>
<p><strong>Future-state design</strong> — creative problem solving and redesigning your process map, step by step.</p>
<p><strong>Exercises throughout</strong> — you build maps, not just watch them.</p>
<p><strong>90 days of access</strong> — a focused window designed to get you finishing, not browsing.</p>
<h3>Who it's for</h3>
<p>Professionals new to process improvement — analysts, coordinators, team leaders — who want a practical, affordable way in.</p>""",
    "faq": """<h2>Frequently Asked Questions</h2>
<p><strong>How long do I have access?</strong></p>
<p>90 days — long enough to finish comfortably at a steady pace.</p>
<p><strong>Do I need experience?</strong></p>
<p>None. This is the fundamentals course — it starts from the beginning.</p>
<p><strong>Which tools do I need?</strong></p>
<p>Just a browser — exercises use draw.io, which is free.</p>
<p><strong>Is there a certificate?</strong></p>
<p>Yes — a certificate of completion is issued on finishing the course.</p>
<p><strong>What if it's not for me?</strong></p>
<p>You're covered by a 7-day money-back guarantee.</p>""",
  },
]


def set_cta(page, plan, btn):
    page.evaluate("""([plan, btn]) => {
      // Show Button toggle on if off
      const lab=[...document.querySelectorAll('*')].find(e=>e.childElementCount===0&&(e.innerText||'').trim()==='Show Button');
      if(lab){let n=lab;for(let i=0;i<4;i++){n=n.parentElement;
        const t=n.querySelector('[role=switch],input[type=checkbox],button[class*=oggle]');
        if(t){if(t.getAttribute('aria-checked')==='false'||t.checked===false)t.click();break;}}}
      // action -> checkout via select
      const al=[...document.querySelectorAll('*')].find(e=>e.childElementCount===0&&(e.innerText||'').trim()==='Button Action');
      if(al){let n=al;for(let i=0;i<4;i++){n=n.parentElement;
        const s=n.querySelector('select');if(s){
          const o=[...s.options].find(o=>/checkout/i.test(o.innerText));
          if(o){s.value=o.value;s.dispatchEvent(new Event('change',{bubbles:true}));}break;}}}
      // plan select
      const pl=[...document.querySelectorAll('*')].find(e=>e.childElementCount===0&&(e.innerText||'').trim()==='Pricing Plan');
      if(pl){let n=pl;for(let i=0;i<4;i++){n=n.parentElement;
        const s=n.querySelector('select');if(s){
          const o=[...s.options].find(o=>o.innerText.trim()===plan);
          if(o){s.value=o.value;s.dispatchEvent(new Event('change',{bubbles:true}));}break;}}}
    }""", [plan, btn])
    page.wait_for_timeout(1200)
    ti = page.locator('input[data-name="buttonText____data____string"]')
    if ti.count():
        ti.first.fill(btn)


with sync_playwright() as p:
    b = p.chromium.connect_over_cdp("http://localhost:9444")
    ctx = b.contexts[0]
    page = ctx.new_page()
    for c in COURSES:
        print("=====", c["edit"].split("/")[-2])
        page.goto(c["edit"], wait_until="domcontentloaded", timeout=90000)
        page.wait_for_timeout(9000)
        to_list(page)
        print("start:", labels(page))

        if c.get("add_banner"):
            add_block(page, "Banner")
            print("banner:", paste_eds(page, [c["hero_h"], c["hero_s"]]))
            print("img:", upload_img(page, c["hero"]))
            set_cta(page, c["plan"], c["btn"])
            back(page)

        add_block(page, "Text")
        print("inside:", paste_named(page, "body____data____richText", c["inside"]))
        back(page)

        add_block(page, "Image with Text")
        paste_named(page, "headingText____data____richText", COACH_H)
        paste_named(page, "description____data____richText", COACH_D)
        alt = page.locator('input[data-name="altText____data____string"]')
        if alt.count():
            alt.first.fill("Ahmed Radwan, founder of Kaizen Academy")
        print("coach img:", upload_img(page, AHMED))
        back(page)

        add_block(page, "Text")
        print("faq:", paste_named(page, "body____data____richText", c["faq"]))
        back(page)

        lab = labels(page)
        print("added:", lab)
        if c.get("add_banner"):
            bi = [i for i, l in enumerate(lab) if l == "Banner"][0]
            move(page, bi, 0)
            print("reordered:", labels(page))

        # publish via data-testid (plain 'Update' text can match modals)
        page.locator('button[data-testid="button-publish"]').click()
        page.wait_for_timeout(7000)
        print("published")
    print("ALL DONE")
