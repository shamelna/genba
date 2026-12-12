#!/usr/bin/env python3
"""Adapted from ~/.agents/skills/yt-studio-schedule/scripts/yt_schedule.py —
adds month-scoped calendar picking so dates beyond the current month land in
the right month (the multi-month calendar repeats day numbers).

Usage: python yt_schedule_multi.py manifest.json [--cdp http://localhost:9222] [--only r08]
Manifest entries: {"file","title","description","day","month","year","date","time"}
"""
import json
import sys
import time
import argparse


def kill_survey(page):
    if page.locator('iframe#google-hats-survey').count():
        page.locator('iframe#google-hats-survey').evaluate('e=>e.remove()')


def clear_orphan_backdrop(page):
    b = page.locator('tp-yt-iron-overlay-backdrop[opened]')
    if b.count():
        try:
            b.evaluate('e=>e.remove()')
        except Exception:
            pass


def dismiss_checks_warning(page):
    warn = page.locator('tp-yt-paper-dialog:has-text("still checking")')
    if warn.count() and warn.first.is_visible():
        warn.locator('ytcp-button:has-text("Got it")').first.click()
        time.sleep(1.5)
        return True
    return False


def pick_day(page, vid):
    """Click the day cell inside the calendar-month block for vid's month+year."""
    months = page.locator('.calendar-month')
    n = months.count()
    target = None
    for i in range(n):
        blk = months.nth(i)
        txt = (blk.inner_text() or '').upper()
        if vid['month'] in txt and vid['year'] in txt:
            target = blk
            break
    if target is None:
        # fallback: single visible month assumed to be the target
        target = months.first
    cell = target.locator('span.calendar-day:text-is("' + vid['day'] + '")')
    cell.first.click()


def schedule_one(page, vid):
    page.bring_to_front()
    kill_survey(page)
    clear_orphan_backdrop(page)

    create = page.locator('ytcp-button:has-text("Create")').first
    create.wait_for(state='visible', timeout=45000)
    create.click()
    time.sleep(1.5)

    page.locator('tp-yt-paper-item:visible:has-text("Upload videos")').first.click()
    time.sleep(2)

    page.locator('ytcp-uploads-dialog input[type="file"], input[type="file"]').first.set_input_files(vid['file'])
    time.sleep(10)

    dlg = page.locator('ytcp-uploads-dialog')
    dlg.locator('#title-textarea #textbox').click()
    page.keyboard.press('Control+a')
    page.keyboard.type(vid['title'], delay=4)

    dlg.locator('#description-textarea #textbox').click()
    page.keyboard.type(vid['description'], delay=2)

    kids = dlg.locator('tp-yt-paper-radio-button[name="VIDEO_MADE_FOR_KIDS_NOT_MFK"]')
    kids.scroll_into_view_if_needed()
    kids.click()
    time.sleep(0.5)

    for _ in range(3):
        kill_survey(page)
        dlg.locator('#next-button').click()
        time.sleep(3)

    dlg.locator('text=Select a date to make your video').first.click()
    time.sleep(1.5)

    dlg.locator('text=/\\d{1,2} \\w{3} \\d{4}/').first.click()
    time.sleep(1.5)

    pick_day(page, vid)
    time.sleep(1)

    tin = dlg.locator('ytcp-datetime-picker input').first
    tin.click()
    time.sleep(1)
    topt = page.locator('tp-yt-paper-item:text-is("' + vid['time'] + '")')
    if topt.count():
        topt.first.click()
    else:
        tin.fill(vid['time'])
        page.keyboard.press('Enter')
    time.sleep(1)

    done = dlg.locator('#done-button')
    for _ in range(10):
        if done.is_enabled():
            break
        time.sleep(1)
    if not done.is_enabled():
        return False
    done.click()
    time.sleep(5)

    dismiss_checks_warning(page)
    return True


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('manifest')
    ap.add_argument('--cdp', default='http://localhost:9222')
    ap.add_argument('--only', default=None, help='run just this file fragment, e.g. r01')
    args = ap.parse_args()

    videos = json.load(open(args.manifest, encoding='utf-8'))
    if args.only:
        videos = [v for v in videos if args.only in v['file']]
        assert videos, 'no manifest entry matches'

    from playwright.sync_api import sync_playwright
    with sync_playwright() as pw:
        b = pw.chromium.connect_over_cdp(args.cdp)
        ctx = b.contexts[0]
        pages = [p for p in ctx.pages if 'studio.youtube' in p.url]
        page = pages[0] if pages else ctx.new_page()
        if not pages:
            page.goto('https://studio.youtube.com', wait_until='domcontentloaded')
        time.sleep(5)

        for vid in videos:
            try:
                ok = schedule_one(page, vid)
                print(('PASS' if ok else 'FAIL') + ' ' + vid['title'], flush=True)
            except Exception as e:
                print('FAIL ' + vid['title'] + ' :: ' + type(e).__name__ + ' ' + str(e)[:200], flush=True)
            page.goto('https://studio.youtube.com', wait_until='domcontentloaded')
            time.sleep(5)
            clear_orphan_backdrop(page)


if __name__ == '__main__':
    main()
