# Kit email series — Genba Ikigai webinar (7 Jan 2027)

Goal: maximise $9.99 ticket sales to https://genba.kaizenacademy.education/course/webinar/
Sender: `learn@kaizenacademy.com.au` — display name "Kaizen Academy & Mark Forkun" (verify sender profile before push).
Audience: whole list. Buyer tag `webinar-1-ticket` is synced from Firestore `stripePurchases` for manual exclusion on the resend (Kit v4 broadcast API exposes only all_subscribers — no exclusion filter server-side).
Template: 4812062 (Basic HTML, no footer). Design: `emails/ka_ds.py` webinar purpose, ad-free (promo-type, no cksn_block).

## Sends

| Key | Send at (UTC) | Job |
|---|---|---|
| webinar-e1-announce | 2026-12-21T18:00:00Z | Announcement (10h after the 08:00 edu send, same-day spacing) |
| webinar-e1-resend | draft | E1 to non-openers — fire manually ~Sat 2 Jan via Kit UI Resend-to-unopens |
| webinar-e2-value | 2027-01-03T08:00:00Z | Teach the hook: "the hour AI gives back" |
| webinar-e3-urgency | 2027-01-06T08:00:00Z | 24h out: recording + assessment bonus, last-call |
| webinar-e4-dayof | 2027-01-07T12:00:00Z | Day-of final call (13:00 CET, 8h before event) |

Collateral slot: webinar P.S. appended inside the scheduled 2026-12-28 edu-habit broadcast (id 26230684, 08:00 UTC) — full-set PUT keeps it scheduled.

## Copy rules

- No "Webinar 1" anywhere. Multi-tz line in E2-E4. Recording-to-every-registrant in every send.
- 20-question self-assessment = attendee bonus, mentioned but never linked (link ships in the post-payment ticket email only).
- Hosts ordered Mark first. Mark's readiness line carried in E1/E3.
- CTA everywhere = landing page + per-email UTM (utm_campaign=webinar-jan7&utm_content=eN).
- No emojis. AU spelling. First-person Ahmed ("Mark Forkun and I").

## Files

- `emails/webinar_jan7_plan.json` — plan data
- `emails/_build_webinar_jan7.py` — builder: `python _build_webinar_jan7.py` previews, `--push` creates drafts, `--push --schedule` stamps send_at, `--update --push` rebuilds existing
- `emails/webinar_jan7_manifest.json` — broadcast IDs (idempotent re-runs)
- `emails/_sync_webinar_tag.py` — Stripe buyers → `webinar-1-ticket` tag (run daily until 7 Jan)
