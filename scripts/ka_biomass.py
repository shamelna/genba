"""Fill BIOMASS placeholder blocks with real copy (no new blocks; course is closed)."""
import sys
sys.path.insert(0, r"C:\Users\eng_a\Documents\Genba Ikigai\scripts")
from ka_build_lib import to_list, back, labels
from playwright.sync_api import sync_playwright

EDIT = "https://academy.continuousimprovement.education/admin/site/pages/19807852/edit"

BANNER = ("<h1>Biological Outbreak Management, Assessment, and Support</h1>",
          "<p>BIOMASS — a structured programme for responding to biological "
          "outbreaks: assessment, containment, and organisational support.</p>")

IWT1 = ("<h2>Preparedness is a capability, not a document</h2>",
        """<p>When a biological outbreak hits an organisation, the difference between
        disruption and control is preparation. BIOMASS walks you through a
        structured approach to outbreak management — from early assessment
        through containment to supporting the people affected.</p>""")

TEXT = """<h2>What this programme covers</h2>
<p>A systematic approach to biological outbreak management — built for the people
who carry responsibility when an outbreak lands: assessment of the situation,
containment of spread, and support for staff, operations, and stakeholders.</p>
<p><strong>Assessment</strong> — understanding the outbreak, its scale, and its trajectory.</p>
<p><strong>Management</strong> — structured response: roles, decisions, and communication.</p>
<p><strong>Support</strong> — caring for the people and keeping the organisation functioning.</p>"""

GRID = [
    ("<h2>Assess</h2>", "<p>Read the situation fast — scope, severity, and the information you actually need to decide.</p>"),
    ("<h2>Respond</h2>", "<p>Structured containment and management — clear roles, clear decisions, clear communication.</p>"),
    ("<h2>Support</h2>", "<p>Look after the people and the organisation through the outbreak and the recovery.</p>"),
]

IWT2 = ("<h2>Built for people who carry responsibility</h2>",
        """<p>Managers, HSE professionals, operations leaders and anyone who may be
        accountable for an organisation's response when a biological outbreak
        threatens people and continuity.</p>""")

with sync_playwright() as p:
    b = p.chromium.connect_over_cdp("http://localhost:9444")
    ctx = b.contexts[0]
    page = ctx.new_page()
    page.goto(EDIT, wait_until="domcontentloaded", timeout=90000)
    page.wait_for_timeout(9000)
    to_list(page)
    lab = labels(page)
    print("blocks:", lab)

    def open_i(i):
        page.locator("li.BlockList-block").nth(i).click()
        page.wait_for_timeout(2500)

    def fill_rich(htmls):
        page.evaluate("""(htmls) => {
          const eds=[...document.querySelectorAll('.ql-editor')].filter(e=>e.offsetParent);
          htmls.forEach((h,i)=>{if(eds[i]){eds[i].innerHTML=h;
            eds[i].dispatchEvent(new Event('input',{bubbles:true}));}});
        }""", htmls)

    iwt_n = 0
    text_n = 0
    for i, l in enumerate(lab):
        if l == "Banner":
            open_i(i); fill_rich(BANNER); back(page)
        elif l == "Image with Text":
            open_i(i)
            fill_rich(IWT1 if iwt_n == 0 else IWT2)
            iwt_n += 1
            back(page)
        elif l == "Text":
            open_i(i); fill_rich([TEXT]); text_n += 1; back(page)
        elif l == "Text with Image Grid":
            open_i(i)
            items = page.locator('[data-testid="draggable-item"]')
            for j, (h, d) in enumerate(GRID):
                items.nth(j).click()
                page.wait_for_timeout(1200)
                fill_rich([h, d])
            back(page)

    print("published check")
    page.locator('button[data-testid="button-publish"]').click()
    page.wait_for_timeout(7000)
    print("done")
