#!/usr/bin/env bash
set -x
CF="python C:/Users/eng_a/.agents/skills/clipforge/scripts/clipforge.py"
cd "C:/Users/eng_a/Documents/Genba Ikigai/social-media" || exit 1

$CF explain --scenes work/scenes-genba-ikigai.json --format wide \
  --workdir work/ex1_wd --out "out/explainer-genba-ikigai-youtube.mp4" --thumb || echo "FAIL ex1 wide"

$CF explain --scenes work/scenes-genba-ikigai.json --format vertical \
  --workdir work/ex1_vt --out "out/explainer-genba-ikigai-linkedin.mp4" --thumb || echo "FAIL ex1 vertical"

$CF explain --scenes work/scenes-two-wheels.json --format wide \
  --workdir work/ex2_wd --out "out/explainer-two-wheels-youtube.mp4" --thumb || echo "FAIL ex2 wide"

$CF explain --scenes work/scenes-two-wheels.json --format vertical \
  --workdir work/ex2_vt --out "out/explainer-two-wheels-linkedin.mp4" --thumb || echo "FAIL ex2 vertical"

echo "=== EXPLAINS DONE ==="
ls -la out/
