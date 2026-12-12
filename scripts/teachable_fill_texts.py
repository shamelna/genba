"""Fill Text + Image-with-Text blocks, then add & fill Included/Testimonials/FAQ."""
import sys
sys.path.insert(0, r"C:\Users\eng_a\Documents\Genba Ikigai\scripts")
from addblock_lib import add_block, back
from playwright.sync_api import sync_playwright

MARK_IMG = r"C:\Users\eng_a\Documents\Genba Ikigai\assets\author-mark-forkun-genba.jpg"

WHAT_IS = """<h2>What is Genba Ikigai?</h2>
<p><strong>Genba</strong> — the place of real work. The production floor, where value is created and where leadership is tested. Real leaders go to the Genba before they speak.</p>
<p><strong>Ikigai</strong> — the reason for being. The purpose that makes work meaningful. When leaders connect their daily habits to a deeper purpose, they sustain change instead of abandoning it.</p>
<p>Most leadership programmes teach concepts in a room and expect behaviour to change on Monday morning. Genba Ikigai takes a fundamentally different path — it treats leadership as a <strong>craft built through deliberate daily practice</strong>, grounded in the place where work actually happens.</p>"""

MEET_HEAD = "Meet Your Instructor"
MEET_DESC = """<h2>Mark Forkun</h2>
<p>Mark Forkun has spent 45 years walking production floors, coaching leaders, and transforming organisational cultures across more than 140 companies worldwide. His work draws directly from Toyota's Genba and from decades of hands-on experience in manufacturing, logistics, services, and public sector organisations.</p>
<p>Mark is the author of <strong>Genba Ikigai — Leading to Serve</strong>, a book that distils his lifetime of learning into 16 practical leadership habits. This course brings the book to life through video, case study, and daily practice.</p>
<p>His approach is direct, floor-based, and grounded in truth: <strong>leaders change when their habits change</strong> — and habits change through repetition on the Genba, not in a classroom.</p>"""

INCLUDED = """<h2>What's Included in Your Enrolment</h2>
<p><strong>16 Narrated Video Lessons</strong> — one lesson per habit, delivered by Mark Forkun. Practical, floor-based, and grounded in real case examples.</p>
<p><strong>Multi-Episode Case Study</strong> — a realistic production environment scenario to read, reflect on, and compare with your own leadership reality.</p>
<p><strong>Companion App Access</strong> — the Genba Ikigai app supports daily habit practice, baseline scoring, and reflection journaling.</p>
<p><strong>Genba Ikigai Assessment</strong> — a 20-question assessment across all 4 pillars, taken at start and end to measure your growth.</p>
<p><strong>Playbooks &amp; Templates</strong> — downloadable habit playbooks and field activity templates for use with your own team.</p>
<p><strong>Certificate of Completion</strong> — awarded on completion of all 4 modules and knowledge checks.</p>
<h3>Who is this for?</h3>
<p>Team leaders, supervisors, operations and production leaders, senior executives, Lean and CI practitioners, HR and L&amp;D professionals — anyone who leads people where the work actually happens and wants lasting behaviour change, not another workshop binder.</p>"""

TESTIMONIALS = """<h2>What Leaders Say</h2>
<p><em>"Most Lean training teaches tools. Then the leader goes back to the floor and behaves exactly the same way. Tools don't change behavior. Habits do. I don't say this often about training content: this one changed how I think about the leader's job, not just the leader's toolkit."</em></p>
<p><strong>Mark Rogovoi, MBA</strong> — Senior Quality Manager, OpEx &amp; QMS Transformation, ISO 9001, Lean Six Sigma GB</p>
<p><em>"I really enjoyed it and learned a great deal."</em></p>
<p><strong>Jason Neal</strong> — Lean / Ops Leader, GE Aerospace, author of Accidentally Aligned</p>
<p><em>"I never had the chance to work at Toyota and learn directly from a Sensei. But Mark Forkun, a Toyota sensei with over 45 years of experience, is the next best thing. Through his book and course, you can build the leadership skills to better serve yourself and the people around you."</em></p>
<p><strong>Sergio D'Amico</strong> — Programme participant</p>
<p><em>"Most Lean training doesn't survive first contact with a bad Tuesday. This one did."</em></p>
<p><strong>Mark Rogovoi, MBA</strong> — Senior Quality Manager, OpEx &amp; QMS Transformation</p>"""

FAQ = """<h2>Frequently Asked Questions</h2>
<p><strong>How long does the programme take?</strong><br>Recommended 4-5 sessions of ~90 minutes per module, 16 weeks total — but fully self-paced. Start and stop as your schedule allows.</p>
<p><strong>Is this only for manufacturing and production?</strong><br>No. The 16 habits apply to any leader in any industry. The Genba is wherever real work happens.</p>
<p><strong>What is the companion app — do I need a separate account?</strong><br>It's included with your enrolment. It supports daily habit practice, the assessment, and baseline scoring. Access details are provided on enrolment.</p>
<p><strong>Can I enrol my whole team or organisation?</strong><br>Yes — volume and cohort pricing is available for organisations enrolling multiple leaders.</p>
<p><strong>Is the book required before starting?</strong><br>No. The course is fully self-contained. Reading the book first is excellent preparation but not required.</p>
<p><strong>Is there live coaching available?</strong><br>Optional online coaching sessions with Mark Forkun can be arranged for individuals and organisations.</p>"""


def paste(page, sel, html):
    """Paste HTML into a Quill editor under the container selected by sel."""
    ok = page.evaluate(
        """([sel, html]) => {
          const host = document.querySelector(sel);
          if (!host) return 'no host ' + sel;
          const ed = host.querySelector('.ql-editor') || host;
          ed.innerHTML = html;
          ed.dispatchEvent(new Event('input', {bubbles: true}));
          return 'ok';
        }""", [sel, html])
    print("  paste", sel, "->", ok)


def open_block(page, label):
    page.get_by_text("Add New Block", exact=True).wait_for(timeout=15000)
    page.get_by_text(label, exact=True).first.click()
    page.wait_for_timeout(2500)


def to_list(page):
    while not page.get_by_text("Add New Block", exact=True).count():
        page.locator('[data-testid="back-button"]').first.click()
        page.wait_for_timeout(2000)


with sync_playwright() as p:
    b = p.chromium.connect_over_cdp("http://localhost:9444")
    page = next(pg for pg in b.contexts[0].pages if "site/pages" in pg.url)
    to_list(page)

    # 1. existing Text block -> What is Genba Ikigai
    open_block(page, "Text")
    paste(page, 'div[data-name="body____data____richText"]', WHAT_IS)
    back(page)

    # 2. existing Image with Text -> Meet Your Instructor
    open_block(page, "Image with Text")
    paste(page, 'div[data-name="description____data____richText"]', MEET_DESC)
    paste(page, 'div[data-name="headingText____data____richText"]', "<h2>" + MEET_HEAD + "</h2>")
    alt = page.locator('input[data-name="altText____data____string"]')
    if alt.count():
        alt.first.fill("Mark Forkun on the production floor")
    up = page.locator('div[data-name="imageUrl____data____imageUpload"]')
    up.hover(); page.wait_for_timeout(600)
    up.locator('button[data-testid="action"]').click(force=True)
    page.wait_for_timeout(3500)
    fi = page.locator('.uppy-Dashboard-inner:visible '
                      'input[type=file][name="files[]"]:not([webkitdirectory])')
    print("mark img inputs:", fi.count())
    fi.first.set_input_files(MARK_IMG)
    page.wait_for_timeout(3000)
    page.get_by_text("Upload 1 file", exact=True).click(timeout=10000)
    page.wait_for_timeout(10000)
    back(page)

    # 3-5. three more Text blocks
    for html in (INCLUDED, TESTIMONIALS, FAQ):
        add_block(page, "Text")
        paste(page, 'div[data-name="body____data____richText"]', html)
        back(page)

    print("done")
