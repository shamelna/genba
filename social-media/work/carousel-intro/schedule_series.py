# Schedule the 21 Genba Ikigai carousels in Master Content DB via Notion REST.
# Status=Scheduling Tasks, Platform=KME, Content Type=Carousel, 🌙 Late,
# every Tuesday from 2026-10-13. PDF attached to Media, caption in Post Copy.
# Run: python schedule_series.py
import os, re, json, time, datetime, requests

ROOT = r"C:\Users\eng_a\Documents\Genba Ikigai"
OUT = os.path.join(ROOT, "social-media", "out")
PDFS = os.path.join(OUT, "all-pdfs")
MD = os.path.join(ROOT, "social-media", "post-copy.md")
DB = "276f9314d1f780f29475c437b998c4b9"

env = {}
for line in open(r"C:\Users\eng_a\Documents\Windsurf\kaizen made easy\.env", encoding="utf-8"):
    line = line.strip()
    if "=" in line and not line.startswith("#"):
        k, v = line.split("=", 1)
        env[k.strip()] = v.strip().strip('"').strip("'")
H = {"Authorization": f"Bearer {env['NOTION_TOKEN']}", "Notion-Version": "2022-06-28"}
HJ = {**H, "Content-Type": "application/json"}

# ---- captions: parse "## Carousel N — ..." sections out of post-copy.md
md = open(MD, encoding="utf-8").read()
sections = re.split(r"^## (Carousel \d+ — .+)$", md, flags=re.M)
captions = {}
for i in range(1, len(sections), 2):
    head, body = sections[i], sections[i + 1]
    n = int(re.match(r"Carousel (\d+)", head).group(1))
    m = re.search(r"\*\*LinkedIn\*\*\s*\n(.*?)(?=\n## |\Z)", body, flags=re.S)
    captions[n] = m.group(1).strip()
    captions[n + 1000] = head  # stash title
print("captions parsed:", sorted(k for k in captions if k < 1000))

# ---- carousel order = folder number
entries = []
for d in sorted(os.listdir(OUT)):
    mm = re.match(r"carousel-(\d+)-(.+)", d)
    if mm and os.path.isdir(os.path.join(OUT, d)):
        entries.append((int(mm.group(1)), d))
entries.sort()
assert len(entries) == 21, entries

t0 = datetime.date(2026, 10, 13)  # first Tuesday

def upload_pdf(path):
    name = os.path.basename(path)
    r = requests.post("https://api.notion.com/v1/file_uploads", headers=HJ,
                      json={"filename": name, "content_type": "application/pdf"}, timeout=30)
    r.raise_for_status()
    up = r.json()
    with open(path, "rb") as f:
        r2 = requests.post(up["upload_url"], headers=H,
                           files={"file": (name, f, "application/pdf")}, timeout=300)
    r2.raise_for_status()
    assert r2.json().get("status") == "uploaded", r2.text
    return up["id"]

results = []
for num, folder in entries:
    pdf = os.path.join(PDFS, folder + ".pdf")
    assert os.path.exists(pdf), pdf
    pub = t0 + datetime.timedelta(weeks=num - 1)
    title = "Genba Ikigai — " + captions[num + 1000]
    try:
        fid = upload_pdf(pdf)
        props = {
            "Title": {"title": [{"text": {"content": title}}]},
            "Status": {"select": {"name": "Scheduling Tasks"}},
            "Content Type": {"select": {"name": "Carousel"}},
            "Platform": {"multi_select": [{"name": "KME"}]},
            "Early Late": {"select": {"name": "🌙 Late"}},
            "Frequency": {"select": {"name": "Once-off"}},
            "Category": {"select": {"name": "Educational"}},
            "Publish Date": {"date": {"start": pub.isoformat()}},
            "Post Copy": {"rich_text": [{"text": {"content": captions[num]}}]},
            "Media": {"files": [{"type": "file_upload", "file_upload": {"id": fid}}]},
        }
        r = requests.post("https://api.notion.com/v1/pages", headers=HJ,
                          json={"parent": {"database_id": DB}, "properties": props}, timeout=60)
        ok = r.status_code == 200
        results.append((num, pub.isoformat(), ok, r.status_code if not ok else r.json()["id"],
                        "" if ok else r.text[:300]))
        print(num, pub, "OK" if ok else f"FAIL {r.status_code}")
    except Exception as e:
        results.append((num, pub.isoformat(), False, "", str(e)[:300]))
        print(num, pub, "ERROR", e)
    time.sleep(0.4)

with open(os.path.join(os.path.dirname(__file__), "schedule_log.json"), "w") as f:
    json.dump(results, f, indent=1)
print("done:", sum(1 for r in results if r[2]), "/", len(results))
