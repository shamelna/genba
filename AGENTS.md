# Genba Ikigai — project notes

## Design system

- `design-system/` at repo root is the GOLD STANDARD for anything Genba Ikigai visual (adopted 2026-11-13): `brand-book/` = rules, `tokens/tokens.json` = source of truth (`tokens.css` + `tailwind.preset.js` generated from it), `components/`, `logo/svg` (traced mark, 4 colourways), `icons/` (27-icon set), `app-icons/`, `imagery/`, `brand-sheet.html` preview.
- Use token names, never hex. `design-system/reference/` = superseded originals; `design-system/_retired/` = off-brand files with reasons.
- `brand-book/audit.md` documents the 17 resolved contradictions. Open migration gaps (companion app palette/Inter font, progress app font, assessment app empty theme, motion theme key names, off-brand favicons, mislabelled Firebase images) are tracked in `genba-ikigai-brain/ops/ops-design-system-v2-gaps.md`.

## Deployment

- Functions: `firebase deploy --only functions` from repo root (firebase.json → `functions/`).
- Hosting: `public/` is built into `dist/` via `npm run build:all` (firebase predeploy hook).
- Runtime: Node.js 22 (set in `functions/package.json` engines). Upgraded 2026-10-19 ahead of Node 20 decommission (2026-10-30). The `progress` codebase was upgraded to Node 22 on 2026-11-27 (deploy was blocked until bumped).
- Env/secrets live in `functions/.env` (loaded automatically at deploy). Code uses `process.env` only — `functions.config()` is NOT used, so the March 2027 Runtime Config shutdown is a non-issue.
- `progress/functions/` is a SEPARATE codebase (codebase `progress`, deploy from `progress/` dir) and is NOT fully migrated off `functions.config()`: `TEACHABLE_API_KEY` and `TEACHABLE_WEBHOOK_SECRET` still resolve from Runtime Config (working today, dies March 2027 — move values to `progress/functions/.env` before then; code already prefers `process.env`). `REFRESH_SECRET` lives in `progress/functions/.env` and now actually gates refreshDashboardStats/diagnoseStudent/repairAllUserLinks/listAssessments — callers need `Authorization: Bearer <REFRESH_SECRET>`.
- n8n "Genba Ikigai Dashboard Refresh" (workflow D6eV235kXFHWaBLV) was DEACTIVATED 2026-11-27 — it hammered refreshDashboardStats hourly (~2,200 reads/run, ~53k/day) while nightlyTeachableSync already runs the same aggregations daily. The three aggregations now share one enrollments snapshot via `runAggregations(db)` (~800 reads/run).

## Pending upgrades (merge into a future deployment, not mid-task)

- `firebase-functions` SDK is pinned at 4.9.0 (`^4.7.0`). CLI suggests `firebase-functions@latest` (>=5.1.0). It's a major bump with breaking changes — do it deliberately with a test pass, not opportunistically.
- `npm audit` reports vulnerabilities in `functions/` — review separately if touching dependencies.
- Migrate `TEACHABLE_API_KEY` + `TEACHABLE_WEBHOOK_SECRET` out of Runtime Config into `progress/functions/.env` before March 2027 (values retrievable via `firebase functions:config:get`).

## Email (Resend)

- All outbound mail sends from `learn@kaizenacademy.com.au` (verified domain).
- Cohort form (`public/course/index.html` → `submitCohortLead`): confirmation email uses the personal follow-up template with MS Forms link (https://forms.cloud.microsoft/r/wvsKDaErx1), cc's `learn@kaizenacademy.com.au`, admin notify to same. Sender name: "Kaizen Academy & Mark Forkun".
- Corporate assessment leads (`sendAssessmentEmail`, `profiling.preferredSolution === 'corporate'`): get the SAME follow-up email via shared `buildFollowUpEmailHtml()` (subject "Following up on your Genba Ikigai assessment"), and their results email CTA links to the same MS form. Admin copy goes to `learn@kaizenacademy.com.au` AND `mark.forkun@llw-institute.com`.
- Leads stored in Firestore `cohortLeads` collection. One-off backfill of past corporate leads: `node scripts/backfill-corporate-followups.js` (already run 2026-11-13, 17 sent; skips cohort-form emails + example.com).
- Email HTML must be table-based with `bgcolor` fallbacks — Outlook Classic (Word engine) ignores divs, border-radius, max-width.

## Teachable admin editing (worked 2026-11-19)

- No public API for site/lecture pages — drive the admin UI via CDP. Teachable login is OTP-by-email, not stored in any browser profile persistently (Edge cookies are v20 app-bound, can't be extracted).
- Working setup: `msedge.exe --remote-debugging-port=9444 --user-data-dir=C:\Users\eng_a\AppData\Local\Temp\gi_edge_profile` (skeleton profile — session persists after one manual login; script `scripts/teachable_edge_cdp.py` launches + attaches via `connect_over_cdp`). Remote debugging is ignored on the DEFAULT browser profile since Chrome/Edge 136 — a non-default user-data-dir is required. If `gi_edge_profile` gets wiped (%TEMP%), rebuild it and have Ahmed log in once.
- Page editor (`/admin/site/pages/<id>/edit`): per-block Design tabs expose only background/heading colours + padding — text colours are fixed dark, so real dark themes need CSS.
- Site > Code Snippets (`/admin-app/site/code-snippets`): site-wide CSS field + head snippets (DM Sans + Syne already loaded). Scope page CSS with `.blocks-page-course_sales_page_v2` (or `body:has(.blocks-page-...) .header/.footer` for chrome). The Genba dusk CSS lives in `scripts/genba-teachable-css.txt`; inject with `scripts/teachable_inject_css.py`.
- Editor quirks: Draft Saved ≠ live — must click Update (shows "Page published."). `page.screenshot()` times out on editor/preview pages — use `ctx.new_cdp_session(page)` + `Page.captureScreenshot` (`scripts/teachable_shot_cdp.py`).

## Gotchas

- `firestore.rules` admin allowlist still references `learn@continuousimprovement.education` + `admin@genbatest.com` — Firebase Auth login check, NOT email routing. If that Google account is retired, admin access breaks — migrate deliberately.
- Local Firestore reads: use `gcloud auth print-access-token` + Firestore REST API (see `scripts/backfill-notion.js` for the pattern).
- `Foundation/` at repo root is a directory junction to the OneDrive course-production corpus (`...\Mark Forkun\Courses\Foundation`, ~20 GB) — NOT repo content. It's in `.gitignore` because Git for Windows treats junctions as real directories. Text digests live in `genba-ikigai-brain/raw/foundation-onedrive/`; extraction script: `scripts/extract_foundation_brain.py`.

## Storage note (23 Nov 2026)

- This workspace was moved to `D:\junctions\genba-ikigai`; `C:\Users\eng_a\Documents\Genba Ikigai` is now a junction pointing there (lands at first logon after the 23 Nov reboot). Always open it via the `Documents\Genba Ikigai` path — opening via `D:\` directly registers a new, empty workspace in Windsurf.

## Stripe checkout migration (set 11 Dec 2026)

- Genba purchases are Stripe-first via `functions/stripeCheckout.js`: `createStripeCheckoutSession`, `verifyStripeCheckoutSession`, `stripeWebhook`. Static pages route through `/course/checkout/?offer=foundations|first-ground`; success page is `/course/checkout-success/`.
- Live Stripe catalogue prices are used, checkout promotion codes are disabled, and Adaptive Pricing is disabled so offers remain denominated in USD ($999 one-time full programme; $150/month x 3 for First Ground).
- Stripe webhook endpoint: `https://us-central1-genba-d778a.cloudfunctions.net/stripeWebhook`; events: checkout completion/async payment, invoice paid/failed, subscription deleted, charge refunded. First Ground access is grace-then-revoke: first failed invoice = grace, second failed attempt cancels and revokes; successful third instalment auto-cancels the Stripe subscription.
- Teachable native paid pricing plans for Genba were archived on 11 Dec 2026 so direct Teachable purchase URLs return 404. Full course free 21-day plan was left active. Archived Teachable plans are reversible from Pricing → Show archived pricing plans; active enrollments are documented by Teachable to continue.


## Backup & data-protection — see global rules
- The binding backup/data-protection strategy (26 Dec 2026: tiers, single-copy rule, scratch whitelist, backup coverage map, verify-before-delete) lives in the global Devin rules file, section "Backup & data-protection strategy" (AppData/Roaming/devin/AGENTS.md). It applies in full to this workspace - in particular: new brains/corpora/indexes must be born inside backup-covered trees, never on scratch storage.

## Landing-page images are self-hosted (set 29 Dec 2026)

- The four static landing pages (`public/course/index.html`, `first-ground`, `about`, `thankyou`) serve images from `public/images/*.webp` — never hot-link Firebase Storage. The `Genba/` folder in the `image-upload-ka` bucket was deleted in Nov/Dec 2026 (cause unknown, rest of bucket intact), 404ing all 38 image refs at once.
- Pristine sources live in `assets/remote/`; regenerate the WebP copies with `python scripts/sync-landing-images.py` (mirrors `sync-app-images.py` for the app embeds).
- og:image meta tags must stay ABSOLUTE (`https://genba.kaizenacademy.education/images/...`) — crawlers can't use relative paths.
