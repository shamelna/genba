# post_linkedin.py — wrapper around the linkedin-post skill script.
# Everything the skill does, plus adding Mark Forkun as a LinkedIn
# "collaborator" on the post (the real co-author feature — he gets a
# notification to accept; better than a dead @name).
# Usage: same CLI args as linkedin_post.py.
import re
import sys

sys.path.insert(0, r"C:\Users\eng_a\.agents\skills\linkedin-post\scripts")
import linkedin_post as lp

MENTION = "Mark Forkun"

orig_attach_video = lp.attach_video


def add_collaborator(page):
    lp.click_any(page, [r"add collaborators?"], timeout=15000)
    lp.log("Collaborator picker opened.")
    page.wait_for_timeout(1200)
    box = lp.first_visible(page, [
        page.get_by_role("dialog").last.get_by_role("textbox"),
        page.get_by_role("searchbox"),
        page.get_by_placeholder(re.compile(r"search|name", re.I)),
    ], timeout=10000)
    if box is None:
        raise RuntimeError("collaborator search box not found")
    box.fill(MENTION)
    page.wait_for_timeout(2500)
    opt = lp.first_visible(page, [
        page.get_by_role("option", name=re.compile(MENTION, re.I)),
        page.get_by_role("checkbox", name=re.compile(MENTION, re.I)),
        page.get_by_role("button", name=re.compile(MENTION, re.I)),
        page.locator("li").filter(has_text=MENTION),
        page.get_by_text(re.compile(MENTION, re.I)),
    ], timeout=10000)
    if opt is None:
        raise RuntimeError(
            f"collaborator picker did not offer {MENTION!r} - aborting")
    opt.click()
    page.wait_for_timeout(800)
    try:
        lp.click_any(page, [r"^add$", r"^done$", r"^save$", r"^confirm$"],
                     timeout=3000)
        lp.log("Collaborator picker confirmed.")
    except Exception:
        pass
    lp.log(f"Collaborator {MENTION} added.")


def attach_video_with_collab(page, video_path):
    add_collaborator(page)
    # wait for the composer's own "Media" button before attaching — if it
    # isn't visible yet, click_any falls through to the FEED's "Video"
    # quick-action button and the open dialog eats the click
    import time
    deadline = time.time() + 15
    while time.time() < deadline:
        try:
            if page.get_by_role(
                    "button", name=re.compile(r"^media$", re.I)
                    ).first.is_visible():
                break
        except Exception:
            pass
        page.wait_for_timeout(500)
    orig_attach_video(page, video_path)


lp.attach_video = attach_video_with_collab

if __name__ == "__main__":
    sys.exit(lp.main())
