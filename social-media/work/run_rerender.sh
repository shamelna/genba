#!/usr/bin/env bash
set -x
CF="python C:/Users/eng_a/.agents/skills/clipforge/scripts/clipforge.py"
SRC="C:/Users/eng_a/OneDrive - KAIZEN ACADEMY PTY LTD/Ahmed/Kaizen/Kaizen made Easy/Partnerships/Mark Forkun/Courses/Social Media"
cd "C:/Users/eng_a/Documents/Genba Ikigai/social-media" || exit 1

C1="$SRC/WhatsApp Video 2026-10-01 at 9.35.57 PM.mp4"
C2="$SRC/WhatsApp Video 2026-10-01 at 9.36.00 PM.mp4"
C3="$SRC/WhatsApp Video 2026-10-01 at 9.36.02 PM.mp4"
LT="Mark Forkun — Kaizen Academy"

$CF edit "$C1" --format square --workdir work/c1_sq2 \
  --out "out/01-toxic-culture-linkedin-square.mp4" \
  --title "Toxic culture? Get out." --subtitle "Mark Forkun · Genba Ikigai" \
  --badge "Get out. Leave." --badge-at "leave" \
  --lower-third "$LT" --thumb || echo "FAIL c1 square"

$CF edit "$C2" --format square --workdir work/c2_sq2 \
  --out "out/02-no-barrier-linkedin-square.mp4" \
  --title "No line. No barrier." --subtitle "Mark Forkun on habits and results" \
  --badge "Nurture the individual" --badge-at "nurture" \
  --lower-third "$LT" --thumb || echo "FAIL c2 square"

$CF edit "$C3" --format square --workdir work/c3_sq2 \
  --out "out/03-agree-the-task-linkedin-square.mp4" \
  --title "Don't give the task. Agree it." --subtitle "Toyota's five stages of delegation" \
  --badge "Stage 1 of 5" --badge-at "first" \
  --lower-third "$LT" --thumb || echo "FAIL c3 square"

$CF explain --scenes work/scenes-genba-ikigai.json --format square \
  --workdir work/ex1_sq2 --out "out/explainer-genba-ikigai-linkedin.mp4" --thumb || echo "FAIL ex1 sq"

$CF explain --scenes work/scenes-two-wheels.json --format square \
  --workdir work/ex2_sq2 --out "out/explainer-two-wheels-linkedin.mp4" --thumb || echo "FAIL ex2 sq"

$CF explain --scenes work/scenes-genba-ikigai.json --format wide \
  --workdir work/ex1_wd2 --out "out/explainer-genba-ikigai-youtube.mp4" --thumb || echo "FAIL ex1 wd"

$CF explain --scenes work/scenes-two-wheels.json --format wide \
  --workdir work/ex2_wd2 --out "out/explainer-two-wheels-youtube.mp4" --thumb || echo "FAIL ex2 wd"

echo "=== RERENDER DONE ==="
ls -la out/
