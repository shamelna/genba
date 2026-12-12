"""Re-upload corrected fishbone (tail-left, head-right) to the 3 banner blocks."""
import sys
sys.path.insert(0, r"C:\Users\eng_a\Documents\Genba Ikigai\scripts")
from playwright.sync_api import sync_playwright
import ka_build_lib as K

IMG = r"C:\Users\eng_a\Documents\Genba Ikigai\scripts\ka_assets\ka_banner_fishbone.png"
JOBS = [("15594584", "EN A3", [0]), ("15649582", "AR A3", [2, 8])]


def close_uppy(page):
    if page.locator('.uppy-Dashboard:visible').count():
        page.keyboard.press("Escape")
        page.wait_for_timeout(800)
        if page.locator('.uppy-Dashboard:visible').count():
            page.locator('.uppy-Dashboard-close:visible').first.click()
            page.wait_for_timeout(800)


with sync_playwright() as p:
    b = p.chromium.connect_over_cdp("http://localhost:9444")
    ctx = b.contexts[0]
    v = ctx.new_page()
    for pid, label, idxs in JOBS:
        v.goto(f"https://academy.continuousimprovement.education/admin/site/pages/{pid}/edit",
               wait_until="domcontentloaded", timeout=60000)
        v.wait_for_timeout(8000)
        close_uppy(v)
        assert K.to_list(v)
        for idx in idxs:
            v.locator("li.BlockList-block").nth(idx).click()
            v.wait_for_timeout(3500)
            close_uppy(v)
            print(label, "block", idx, "upload:", K.upload_img(v, IMG))
            close_uppy(v)
            K.back(v)
            v.wait_for_timeout(1200)
        for _ in range(4):
            upd = v.get_by_text("Update", exact=True)
            if upd.count() and upd.first.is_enabled():
                upd.first.click()
                v.wait_for_timeout(4000)
                break
            v.wait_for_timeout(2000)
        print("published", label)

    # verify live
    v.goto("https://academy.continuousimprovement.education/p/en-home/?preview=logged_out",
           wait_until="domcontentloaded", timeout=60000)
    v.wait_for_timeout(6000)
    v.screenshot(path=r"C:\Users\eng_a\Documents\Genba Ikigai\scripts\v_fish2.png", timeout=15000)
    print("shot")
