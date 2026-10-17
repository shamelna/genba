#!/usr/bin/env bash
set -x
CF="python C:/Users/eng_a/.agents/skills/clipforge/scripts/clipforge.py"
SRC="C:/Users/eng_a/OneDrive - KAIZEN ACADEMY PTY LTD/Ahmed/Kaizen/Kaizen made Easy/Partnerships/Mark Forkun/Courses/Social Media"
cd "C:/Users/eng_a/Documents/Genba Ikigai/social-media" || exit 1

C1="$SRC/WhatsApp Video 2026-10-01 at 9.35.57 PM.mp4"
C2="$SRC/WhatsApp Video 2026-10-01 at 9.36.00 PM.mp4"
C3="$SRC/WhatsApp Video 2026-10-01 at 9.36.02 PM.mp4"

LT="Mark Forkun — Kaizen Academy"

# ---- Clip 1: toxic culture ----
$CF edit "$C1" --format square --workdir work/c1_sq \
  --out "out/01-toxic-culture-linkedin-square.mp4" \
  --title "Toxic culture? Get out." --subtitle "Mark Forkun · Genba Ikigai" \
  --badge "Get out. Leave." --badge-at "leave" \
  --lower-third "$LT" --thumb || echo "FAIL c1 square"

$CF edit "$C1" --format wide --workdir work/c1_wd \
  --out "out/01-toxic-culture-youtube-wide.mp4" \
  --title "Toxic culture? Get out." --subtitle "Mark Forkun · Genba Ikigai" \
  --badge "Get out. Leave." --badge-at "leave" \
  --lower-third "$LT" --thumb || echo "FAIL c1 wide"

# ---- Clip 2: no barrier between soft skills and tools ----
$CF edit "$C2" --format square --workdir work/c2_sq \
  --out "out/02-no-barrier-linkedin-square.mp4" \
  --title "No line. No barrier." --subtitle "Mark Forkun on habits and results" \
  --badge "Nurture the individual" --badge-at "nurture" \
  --lower-third "$LT" --thumb || echo "FAIL c2 square"

$CF edit "$C2" --format wide --workdir work/c2_wd \
  --out "out/02-no-barrier-youtube-wide.mp4" \
  --title "No line. No barrier." --subtitle "Mark Forkun on habits and results" \
  --badge "Nurture the individual" --badge-at "nurture" \
  --lower-third "$LT" --thumb || echo "FAIL c2 wide"

# ---- Clip 3: Toyota delegation stage 1 ----
$CF edit "$C3" --format square --workdir work/c3_sq \
  --out "out/03-agree-the-task-linkedin-square.mp4" \
  --title "Don't give the task. Agree it." --subtitle "Toyota's five stages of delegation" \
  --badge "Stage 1 of 5" --badge-at "first" \
  --lower-third "$LT" --thumb || echo "FAIL c3 square"

$CF edit "$C3" --format wide --workdir work/c3_wd \
  --out "out/03-agree-the-task-youtube-wide.mp4" \
  --title "Don't give the task. Agree it." --subtitle "Toyota's five stages of delegation" \
  --badge "Stage 1 of 5" --badge-at "first" \
  --lower-third "$LT" --thumb || echo "FAIL c3 wide"

echo "=== EDITS DONE ==="
ls -la out/
