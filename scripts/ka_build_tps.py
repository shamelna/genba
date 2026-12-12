"""Build the TPS sales page: hero banner + included + coach + FAQ."""
import sys
sys.path.insert(0, r"C:\Users\eng_a\Documents\Genba Ikigai\scripts")
from ka_build_lib import (to_list, add_block, back, paste_eds, paste_named,
                          upload_img, set_select_by_label, labels, move)
from playwright.sync_api import sync_playwright

EDIT = "https://academy.continuousimprovement.education/admin/site/pages/15701947/edit"
ASSETS = r"C:\Users\eng_a\Documents\Windsurf\Kaizen Academy New Website"
HERO = ASSETS + r"\assets\images\homepage_hero_main.webp"
AHMED = ASSETS + r"\uploads\Ahmed portrait.jpg"

HERO_H = "<h1>Master the Toyota Production System</h1>"
HERO_S = ("<p>The philosophy and tools behind the world's most studied production "
          "system — the Toyota Way, the 14 Principles, Heijunka, Kaizen and "
          "Standards. Taught by a practitioner, built for the floor. "
          "Self-paced · Lifetime access.</p>")

INSIDE = """<h2>What's inside this course</h2>
<p>A complete foundation in the Toyota Production System — the thinking behind every serious Lean programme.</p>
<p><strong>Toyota Key Values</strong> — the principles that shaped Toyota's culture from the start.</p>
<p><strong>The Toyota Way</strong> — respect for people, continuous improvement, and all 14 principles explained in plain language.</p>
<p><strong>TPS Foundational Concepts</strong> — Heijunka production levelling, Kaizen and Standards, with bonus lessons from our Value Stream Mapping course.</p>
<p><strong>Knowledge checks</strong> — a quiz at the end of every module so the learning sticks.</p>
<p><strong>Lifetime access</strong> — learn at your own pace, revisit any lesson, covered by our 7-day money-back guarantee.</p>
<h3>Who it's for</h3>
<p>CI practitioners, engineers, team leaders, supervisors and operations managers who want a real grounding in TPS — not a slideware overview.</p>"""

COACH_H = "<h2>Your Coach: Ahmed Radwan</h2>"
COACH_D = """<p>Founder of Kaizen Academy. Lean Six Sigma Master Black Belt, Lean Bronze certified by the Shingo Institute, PMP and MBA.</p>
<p>Ahmed has spent 15+ years leading continuous improvement across manufacturing, services and government — and has trained 5,000+ professionals through Kaizen Academy and the Kaizen Made Easy community.</p>"""

FAQ = """<h2>Frequently Asked Questions</h2>
<p><strong>How long do I have access?</strong></p>
<p>Lifetime — enrol once and revisit the material whenever you need it.</p>
<p><strong>Do I need prior Lean experience?</strong></p>
<p>No. The course starts from first principles and builds up from there.</p>
<p><strong>Is there a certificate?</strong></p>
<p>Yes — a certificate of completion is issued when you finish all modules and knowledge checks.</p>
<p><strong>What if it's not for me?</strong></p>
<p>You're covered by a 7-day money-back guarantee — see the policy on this page for details.</p>
<p><strong>Can I talk to the instructor?</strong></p>
<p>Yes — the course includes an option to book a free consultation call with your coach.</p>"""

with sync_playwright() as p:
    b = p.chromium.connect_over_cdp("http://localhost:9444")
    ctx = b.contexts[0]
    page = ctx.new_page()
    page.goto(EDIT, wait_until="domcontentloaded", timeout=90000)
    page.wait_for_timeout(9000)
    to_list(page)
    print("blocks:", labels(page))

    # 1. Banner
    add_block(page, "Banner")
    print("banner paste:", paste_eds(page, [HERO_H, HERO_S]))
    print("img:", upload_img(page, HERO))
    back(page)

    # 2. Text — inside
    add_block(page, "Text")
    print("inside paste:", paste_named(page, "body____data____richText", INSIDE))
    back(page)

    # 3. Image with Text — coach
    add_block(page, "Image with Text")
    paste_named(page, "headingText____data____richText", COACH_H)
    paste_named(page, "description____data____richText", COACH_D)
    alt = page.locator('input[data-name="altText____data____string"]')
    if alt.count():
        alt.first.fill("Ahmed Radwan, founder of Kaizen Academy")
    print("coach img:", upload_img(page, AHMED))
    back(page)

    # 4. Text — FAQ
    add_block(page, "Text")
    print("faq paste:", paste_named(page, "body____data____richText", FAQ))
    back(page)

    print("before reorder:", labels(page))
    # current: [image, pricing, curriculum, text(refund), banner, T_in, coach, T_faq]
    # target:  [banner, image, T_in, curriculum, coach, pricing, T_faq, text]
    lab = labels(page)
    def idx(name, nth=0):
        return [i for i, l in enumerate(lab) if l == name][nth]
    move(page, idx("Banner"), 0); lab = labels(page)
    move(page, idx("Text", 1), 2); lab = labels(page)      # inside -> pos2
    move(page, idx("Course Curriculum"), 3); lab = labels(page)
    move(page, idx("Image with Text"), 4); lab = labels(page)
    move(page, idx("Pricing"), 5); lab = labels(page)
    move(page, idx("Text", 2), 6); lab = labels(page)      # faq -> pos6
    print("after:", labels(page))
    page.locator('button:has-text("Update")').last.click()
    page.wait_for_timeout(6000)
    print("done")
