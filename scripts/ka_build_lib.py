"""KA sales-page builder helpers (Teachable blocks editor)."""
import sys
sys.path.insert(0, r"C:\Users\eng_a\Documents\Genba Ikigai\scripts")


def to_list(page):
    for _ in range(6):
        if page.get_by_text("Add New Block", exact=True).count():
            return True
        page.locator('[data-testid="back-button"]').first.click()
        page.wait_for_timeout(1800)
    return False


def add_block(page, name):
    page.get_by_text("Add New Block", exact=True).first.click()
    page.wait_for_timeout(1800)
    page.get_by_text(name, exact=True).first.click()
    page.wait_for_timeout(1200)
    page.get_by_text("ADD", exact=True).first.click()
    page.wait_for_timeout(3000)


def back(page):
    page.locator('[data-testid="back-button"]').first.click()
    page.wait_for_timeout(2000)


def paste_eds(page, htmls):
    """Fill visible .ql-editor rich text fields in order (skipping hidden)."""
    return page.evaluate("""(htmls) => {
      const eds = [...document.querySelectorAll('.ql-editor')]
        .filter(e => e.offsetParent && e.closest('[data-name]'));
      const done = [];
      htmls.forEach((h, i) => {
        if (eds[i]) {
          eds[i].innerHTML = h;
          eds[i].dispatchEvent(new Event('input', {bubbles: true}));
          done.push(i);
        }
      });
      return done;
    }""", htmls)


def paste_named(page, data_name, html):
    return page.evaluate("""([n, html]) => {
      const host = document.querySelector('div[data-name="' + n + '"]');
      const ed = host && host.querySelector('.ql-editor');
      if (!ed) return 'missing ' + n;
      ed.innerHTML = html;
      ed.dispatchEvent(new Event('input', {bubbles: true}));
      return 'ok';
    }""", [data_name, html])


def upload_img(page, img_path):
    """Click the visible MediaUploader action, stage file, upload."""
    up = page.locator('div[data-testid="MediaUploader--image"]:visible').first
    up.hover(); page.wait_for_timeout(500)
    up.locator('button[data-testid="action"]').click(force=True)
    page.wait_for_timeout(3200)
    fi = page.locator('.uppy-Dashboard-inner:visible '
                     'input[type=file][name="files[]"]:not([webkitdirectory])')
    if not fi.count():
        return "no input"
    fi.first.set_input_files(img_path)
    page.wait_for_timeout(2800)
    page.get_by_text("Upload 1 file", exact=True).click(timeout=12000)
    page.wait_for_timeout(9000)
    return "ok"


def set_select_by_label(page, label_text, option_text=None):
    """Open a labelled select-ish control and pick an option."""
    return page.evaluate("""([label, opt]) => {
      const lab = [...document.querySelectorAll('label,div,span')]
        .find(e => e.childElementCount === 0 && e.innerText.trim() === label);
      if (!lab) return 'no label ' + label;
      const sel = lab.closest('div').parentElement.querySelector('select');
      if (!sel) return 'no select for ' + label;
      if (opt) {
        const o = [...sel.options].find(o => o.innerText.trim() === opt);
        if (o) sel.value = o.value;
      } else {
        sel.selectedIndex = Math.min(1, sel.options.length - 1);
      }
      sel.dispatchEvent(new Event('change', {bubbles: true}));
      return 'set ' + sel.value;
    }""", [label_text, option_text])


def labels(page):
    return page.evaluate(
        "[...document.querySelectorAll('li.BlockList-block')]"
        ".map(d => d.innerText.split(String.fromCharCode(10))[0])")


def move(page, idx_from, idx_to):
    item = page.locator("li.BlockList-block").nth(idx_from)
    item.focus()
    page.wait_for_timeout(400)
    page.keyboard.press("Space")
    page.wait_for_timeout(400)
    direction = "ArrowUp" if idx_to < idx_from else "ArrowDown"
    for _ in range(abs(idx_to - idx_from)):
        page.keyboard.press(direction)
        page.wait_for_timeout(320)
    page.keyboard.press("Space")
    page.wait_for_timeout(800)
