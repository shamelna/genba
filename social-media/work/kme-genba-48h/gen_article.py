# Generates the paste-ready LinkedIn article HTML.
# Body images embedded as base64 data URIs so clipboard paste carries them.
import base64
import os

OUT = os.path.join(os.path.dirname(__file__), "..", "..", "out", "kme-genba-48h")
IMG = os.path.join(OUT, "article-inline-pillars-1600x900.jpg")

with open(IMG, "rb") as f:
    B64 = "data:image/jpeg;base64," + base64.b64encode(f.read()).decode()

TITLE = "Genba Ikigai Foundations: 10% Off for 48 Hours (KME Exclusive)"
COVER = os.path.abspath(os.path.join(OUT, "article-cover-1920x1080.jpg"))

HTML = """<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>LinkedIn Article — Genba Ikigai 48h KME Offer</title>
<style>
  body { font-family: Georgia, 'Times New Roman', serif; background:#0F172A; color:#E2E8F0; margin:0; padding:32px; }
  .panel { max-width:760px; margin:0 auto 40px; background:#1E293B; border:1px solid #334155; border-radius:8px; padding:24px 28px; font-family:'DM Sans','Segoe UI',sans-serif; }
  .panel h1 { font-size:18px; margin:0 0 6px; color:#F59E0B; font-family:'DM Sans','Segoe UI',sans-serif; }
  .panel p, .panel li { font-size:14px; line-height:1.6; color:#CBD5E1; }
  .panel ol { padding-left:22px; }
  .titlebox { background:#0F172A; border:1px solid #334155; border-radius:6px; padding:14px 16px; font-size:17px; color:#FFFFFF; margin:12px 0; }
  .btns button { background:#F59E0B; color:#0F172A; border:0; border-radius:6px; font-weight:700; font-size:14px; padding:10px 18px; margin-right:10px; cursor:pointer; }
  .checklist { font-size:13px; }
  .checklist code { background:#0F172A; padding:2px 6px; border-radius:4px; color:#FCD34D; }
  #article-body { max-width:700px; margin:0 auto; background:#FFFFFF; color:#1F2937; border-radius:8px; padding:48px 56px; }
  #article-body h2 { font-size:26px; margin:36px 0 12px; color:#0F172A; }
  #article-body h3 { font-size:20px; margin:26px 0 10px; color:#0F172A; }
  #article-body p, #article-body li { font-size:17px; line-height:1.7; }
  #article-body ul { padding-left:24px; }
  #article-body li { margin-bottom:8px; }
  #article-body blockquote { border-left:4px solid #F59E0B; margin:28px 0; padding:8px 0 8px 22px; font-style:italic; font-size:21px; color:#334155; }
  #article-body hr { border:0; border-top:1px solid #CBD5E1; margin:36px 0; }
  #article-body img { max-width:100%; height:auto; display:block; margin:20px 0 4px; }
  .marker { border:2px dashed #B45309; background:#FEF3C7; color:#78350F; padding:10px 14px; border-radius:4px; font-family:'DM Sans','Segoe UI',sans-serif; font-size:14px; font-weight:700; }
  .caption { font-size:13px !important; color:#64748B !important; margin-top:0; }
</style>
</head>
<body>

<div class="panel">
  <h1>SETUP — do not paste this panel</h1>
  <p><strong>Article title</strong> (copy into the Title field):</p>
  <div class="titlebox" id="article-title">""" + TITLE + """</div>
  <div class="btns">
    <button onclick="navigator.clipboard.writeText(document.getElementById('article-title').innerText)">Copy title</button>
    <button onclick="var r=document.createRange();r.selectNodeContents(document.getElementById('article-body'));var s=getSelection();s.removeAllRanges();s.addRange(r)">Select article body</button>
  </div>
  <p><strong>Flow:</strong> open this file in a browser &rarr; Copy title &rarr; paste into the Title field &rarr; Select article body &rarr; Ctrl+C &rarr; click inside &ldquo;Write here&rdquo; &rarr; Ctrl+V.</p>
  <p class="checklist"><strong>Cover image</strong> (upload by hand, not part of the paste):<br>
  <code>""" + COVER.replace("\\", "/") + """</code><br>
  1920&times;1080, on-brand, no caption needed.</p>
  <p class="checklist"><strong>Video links:</strong> all five YouTube links are inline hyperlinks in the body &mdash; they paste as live links. (LinkedIn&rsquo;s article editor has no URL-embed UI; typed URLs stay links.)</p>
  <p class="checklist">The pillars graphic should paste inline automatically &mdash; if LinkedIn drops it, insert by hand from <code>out/kme-genba-48h/article-inline-pillars-1600x900.jpg</code>.</p>
  <p class="checklist"><strong>Publish settings:</strong> in the editor&rsquo;s author dropdown (top left), Publish as &rarr; <strong>KAIZEN Made Easy</strong>, Publish to &rarr; Individual article. Suggested SEO title: <em>Genba Ikigai Foundations course &mdash; 10% off for the Kaizen Made Easy community</em>. Suggested SEO description: <em>48-hour exclusive: 10% off Mark Forkun&rsquo;s sixteen-habit Lean leadership programme with code KME-GENBA. Unlimited access included.</em></p>
</div>

<div id="article-body">

<p>Most leaders know the Lean tools. Very few have the habits. For the next 48 hours, the Kaizen Made Easy community gets 10% off the programme that teaches them.</p>

<p>Mark Forkun&rsquo;s <strong>Genba Ikigai Foundations &mdash; Leading to Serve</strong> is a sixteen-habit leadership programme built from 25 years inside Toyota and Danaher, and 146 organisations coached since. From this article going live, members of the Kaizen Made Easy community get <strong>10% off with code KME-GENBA</strong> &mdash; for 48 hours, exclusively.</p>

<h2>What the programme teaches</h2>

<p>The premise is simple: the tools do not deliver &mdash; the thinking does. Genba Ikigai Foundations develops the leader first, across four pillars:</p>

<ul>
  <li><strong>Leading Self</strong> &mdash; Hansei, Humility, Integrity, Respect</li>
  <li><strong>Leading the Tribe</strong> &mdash; Visual Management, Building the Tribe, Mendoumi, Celebrating</li>
  <li><strong>Leading Through Problem-Solving</strong> &mdash; Improving Flow, Problem-Solving Coach, Knowing the Numbers, Facts &amp; Foxes</li>
  <li><strong>Leading Organisational Culture Change</strong> &mdash; Climbing the Mountain, Engaging Others, Andon, Yokoten</li>
</ul>

<blockquote>The tools do not deliver. The thinking does.</blockquote>

<img src="__IMG__" alt="The four pillars of Genba Ikigai Foundations and the sixteen habits under each">
<p class="caption">The four pillars of Genba Ikigai Foundations and the sixteen habits they carry.</p>

<h2>What members get</h2>

<ul>
  <li><strong>Unlimited access</strong> &mdash; every module and every lesson, at whatever pace real life allows, with nothing expiring.</li>
  <li><strong>Mark Forkun teaching directly</strong> &mdash; habits he coached on real floors, not a slide-deck summary of someone else&rsquo;s research.</li>
  <li><strong>Free previews on the course page</strong> &mdash; watch before committing to anything.</li>
</ul>

<hr>

<h2>Watch before you decide</h2>

<p>Five videos sit on the course page already, free to watch before deciding anything:</p>

<ul>
  <li><a href="https://youtu.be/49dsRSN_77Y">A personal introduction from Mark Forkun</a></li>
  <li><a href="https://youtu.be/BBYXJvA-BGI">What is Genba Ikigai? The sixteen habits in thirty seconds</a></li>
  <li><a href="https://youtu.be/yvZDLhmCBe0">Sample lesson &mdash; Respect: Habit 4 in Action</a></li>
  <li><a href="https://youtu.be/0R8RMgzO1nU">Introduction to Module 3 &mdash; The Way of the Genba</a></li>
  <li><a href="https://youtu.be/jgrrCsvqyTU">Module 1, Habit 2 &mdash; Ask Why</a></li>
</ul>

<h2>The offer</h2>

<p>For 48 hours from this article going live, Kaizen Made Easy community members get <strong>10% off Genba Ikigai Foundations</strong>. The code is <strong>KME-GENBA</strong>, and it is already applied in the link below &mdash; enrol and it is done.</p>

<p><a href="https://academy.continuousimprovement.education/l/pdp/genba-ikigai-foundations-leading-to-serve?coupon_code=KME-GENBA">Enrol in Genba Ikigai Foundations &mdash; 10% off for the Kaizen Made Easy community</a></p>

<p>If someone in your network leads people on a floor, forward it to them before the window closes.</p>

</div>

</body>
</html>
"""

html = HTML.replace("__IMG__", B64)
path = os.path.join(OUT, "article-linkedin.html")
with open(path, "w", encoding="utf-8") as f:
    f.write(html)
print("wrote", path, f"({len(html)//1024} KB)")

# body-only fragment for the browser driver (clipboard text/html payload)
import re as _re
m = _re.search(r'<div id="article-body">(.*)</div>\s*</body>', html, _re.S)
frag = m.group(1).strip()
with open(os.path.join(os.path.dirname(__file__), "article-body.html"), "w", encoding="utf-8") as f:
    f.write(frag)
print("wrote article-body.html fragment")
