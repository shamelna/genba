"""Reorder page blocks via keyboard DnD (react-forked-dnd)."""
from playwright.sync_api import sync_playwright

# (label, occurrence among same-label items, target index moves as list of steps)
# Executed as: find item index, lift, press arrows, drop.
# Moves planned on CURRENT order:
# [Curr, Price, Feat, Banner, Grid, T_whatis, ImgText, T_incl, T_testi, T_faq]

def labels(page):
    return page.evaluate(
        "[...document.querySelectorAll('li.BlockList-block')]"
        ".map(d => d.innerText.split(String.fromCharCode(10))[0])")


def move(page, label, nth, direction, times):
    """Move the nth item whose label matches, by `times` arrow presses."""
    labs = labels(page)
    idx = [i for i, l in enumerate(labs) if l == label][nth]
    item = page.locator("li.BlockList-block").nth(idx)
    item.focus()
    page.wait_for_timeout(400)
    page.keyboard.press("Space")  # lift
    page.wait_for_timeout(400)
    for _ in range(times):
        page.keyboard.press(direction)
        page.wait_for_timeout(350)
    page.keyboard.press("Space")  # drop
    page.wait_for_timeout(800)
    print(f"moved {label}[{nth}] {direction} x{times} ->", labels(page))


with sync_playwright() as p:
    b = p.chromium.connect_over_cdp("http://localhost:9444")
    page = next(pg for pg in b.contexts[0].pages if "site/pages" in pg.url)
    print("start:", labels(page))

    move(page, "Banner", 0, "ArrowUp", 3)            # Banner -> top
    move(page, "Text", 0, "ArrowUp", 4)              # first Text (what-is) -> pos1
    move(page, "Text with Image Grid", 0, "ArrowUp", 3)  # grid -> pos2
    move(page, "Image with Text", 0, "ArrowUp", 2)   # instructor -> pos4
    move(page, "Text", 1, "ArrowUp", 2)              # included -> pos5
    move(page, "Text", 2, "ArrowUp", 2)              # testimonials -> pos6
    move(page, "Text", 3, "ArrowUp", 1)              # faq -> pos8
    print("final:", labels(page))
