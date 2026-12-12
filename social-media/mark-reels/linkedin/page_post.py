"""Variant of linkedin-post's linkedin_post.py that posts AS the KAIZEN
ACADEMY company page (id 101562379) instead of Ahmed's personal profile.

Same composer flow; the only difference is navigation: open the page
admin view, where the share box posts as the org.
"""

import argparse
import re
import sys
import time
from pathlib import Path

sys.path.insert(0, r"C:\Users\eng_a\.agents\skills\linkedin-post\scripts")
import linkedin_post as lp

KA_ADMIN = "https://www.linkedin.com/company/101562379/admin/feed/posts/"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--video", type=Path)
    ap.add_argument("--srt", type=Path)
    ap.add_argument("--caption-file", type=Path, required=True)
    ap.add_argument("--date", help="MM/DD/YYYY")
    ap.add_argument("--time", help='e.g. "11:00 PM"')
    ap.add_argument("--dry-run", action="store_true")
    ap.add_argument("--profile", type=Path, default=lp.PROFILE_DIR)
    args = ap.parse_args()

    scheduling = bool(args.date and args.time)
    if not scheduling:
        ap.error("give --date + --time")
    for p in (args.video, args.srt, args.caption_file):
        if p and not p.exists():
            ap.error(f"missing file: {p}")
    caption = args.caption_file.read_text(encoding="utf-8")

    with lp.sync_playwright() as pw:
        ctx = None
        for ch in ["chrome", None]:
            try:
                ctx = pw.chromium.launch_persistent_context(
                    str(args.profile), headless=False, channel=ch,
                    viewport={"width": 1400, "height": 950},
                )
                break
            except Exception as e:
                lp.log(f"launch channel={ch or 'bundled'} failed: {e}")
        if ctx is None:
            raise RuntimeError("no usable browser channel")
        page = ctx.pages[0] if ctx.pages else ctx.new_page()
        try:
            page.goto(lp.FEED, wait_until="domcontentloaded")
            page.wait_for_timeout(3000)
            if "/feed" not in page.url:
                lp.wait_for_login(page)

            # company admin view - the share box here posts as the org
            page.goto(KA_ADMIN, wait_until="domcontentloaded")
            page.wait_for_timeout(4000)

            lp.open_composer(page)
            lp.fill_caption(page, caption)
            lp.attach_video(page, args.video)
            if args.srt:
                lp.upload_srt(page, args.srt)
            lp.close_editor(page)
            lp.dismiss_draft_dialog(page)

            if lp.first_visible(page, [
                page.get_by_role("button", name=re.compile(r"play video", re.I)),
                page.get_by_role("button", name=re.compile(r"^edit$", re.I)),
            ], timeout=60000) is None:
                raise RuntimeError("media attachment not detected in composer")
            lp.log("Media present in composer.")

            lp.set_schedule(page, args.date, args.time)

            name = lp.submit_button_name(page)
            lp.log(f"Submit button reads: {name!r}")
            if name != "Schedule":
                lp.log("Button not 'Schedule' - re-arming once...")
                lp.set_schedule(page, args.date, args.time)
                name = lp.submit_button_name(page)
            if name != "Schedule":
                raise RuntimeError("refusing to click - schedule not armed")

            if args.dry_run:
                page.screenshot(path="linkedin_dryrun.png")
                lp.log("DRY RUN - screenshot saved; not submitting.")
                return

            lp.click_any(page, [rf"^{name}$"], timeout=5000)
            lp.log("Submitted; waiting for 'Post scheduled'...")
            page.get_by_text(re.compile(r"post scheduled", re.I)).first.wait_for(
                state="visible", timeout=lp.UPLOAD_TIMEOUT_S * 1000)
            lp.log("'Post scheduled' confirmed.")
            page.screenshot(path="linkedin_queue_verify.png")
            lp.verify_queue(page, args.date, caption)
        except Exception:
            try:
                page.screenshot(path="linkedin_debug.png")
                names = page.get_by_role("button").evaluate_all(
                    "els => els.map(e => e.getAttribute('aria-label') || e.innerText)"
                    ".filter(Boolean).slice(0, 60)")
                lp.log(f"FAILED - screenshot linkedin_debug.png; buttons: {names}")
            except Exception:
                pass
            raise
        finally:
            ctx.close()


if __name__ == "__main__":
    sys.exit(main())
