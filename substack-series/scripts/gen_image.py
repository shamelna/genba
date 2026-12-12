"""Generate a Genba Ikigai series header image (1200x675 PNG).
Usage: python gen_image.py <out.png> <part_label> <title> <subtitle>
"""
import sys
from playwright.sync_api import sync_playwright

out, part, title, subtitle = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4]
logo = open(r"D:\junctions\genba-ikigai\design-system\logo\svg\genba-ikigai-mark-on-dark.svg", encoding="utf-8").read()

html = f"""<!DOCTYPE html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Syne:wght@700;800&family=DM+Sans:wght@400;500;700&display=swap" rel="stylesheet">
<style>
* {{ margin:0; padding:0; box-sizing:border-box; }}
body {{ width:1200px; height:675px; background:#0F172A; font-family:'DM Sans',sans-serif; position:relative; overflow:hidden; }}
.topbar {{ position:absolute; top:0; left:0; right:0; height:10px; background:#F59E0B; }}
.house {{ position:absolute; right:-60px; bottom:-40px; width:520px; opacity:0.16; }}
.content {{ position:absolute; left:80px; top:0; bottom:0; width:800px; display:flex; flex-direction:column; justify-content:center; }}
.eyebrow {{ color:#F59E0B; font-size:22px; font-weight:700; letter-spacing:4px; text-transform:uppercase; margin-bottom:28px; }}
h1 {{ color:#F8FAFC; font-family:'Syne',sans-serif; font-weight:800; font-size:64px; line-height:1.08; margin-bottom:26px; }}
.sub {{ color:#94A3B8; font-size:26px; line-height:1.4; }}
.sub b {{ color:#FCD34D; font-weight:700; }}
.logo {{ position:absolute; right:70px; top:60px; width:130px; }}
.logo svg {{ width:100%; height:auto; }}
.rule {{ width:90px; height:5px; background:#F59E0B; margin-bottom:28px; }}
</style></head><body>
<div class="topbar"></div>
<svg class="house" viewBox="0 0 200 190" fill="none">
  <path d="M100 6 L194 66 H6 Z" fill="#F59E0B"/>
  <rect x="24" y="76" width="34" height="78" fill="#1E293B" stroke="#F59E0B" stroke-width="2"/>
  <rect x="142" y="76" width="34" height="78" fill="#1E293B" stroke="#F59E0B" stroke-width="2"/>
  <rect x="70" y="76" width="60" height="78" fill="#1E3A8A"/>
  <rect x="6" y="160" width="188" height="22" fill="#F59E0B"/>
</svg>
<div class="logo">{logo}</div>
<div class="content">
  <div class="eyebrow">{part}</div>
  <div class="rule"></div>
  <h1>{title}</h1>
  <div class="sub">{subtitle}</div>
</div>
</body></html>"""

with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page(viewport={"width":1200, "height":675})
    pg.set_content(html)
    pg.wait_for_timeout(1800)
    pg.screenshot(path=out)
    b.close()
print("image:", out)
