"""Launch msedge.exe on the skeleton profile (session cookies copied from the
real profile) with a CDP debug port, open the Teachable admin editor, report."""
import subprocess, sys, time, urllib.request, json
from playwright.sync_api import sync_playwright

EDGE = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
PORT = 9444
UDD = r"C:\Users\eng_a\AppData\Local\Temp\gi_edge_profile"
TARGET = "https://academy.continuousimprovement.education/admin/site/pages/20207690/edit"


def port_up():
    try:
        v = json.loads(urllib.request.urlopen(
            f"http://localhost:{PORT}/json/version", timeout=2).read())
        return "Edg" in v.get("Browser", "")
    except Exception:
        return False


if not port_up():
    subprocess.Popen([
        EDGE, f"--remote-debugging-port={PORT}", f"--user-data-dir={UDD}",
        "--no-first-run", "--no-default-browser-check",
        "--profile-directory=Default",
    ])
    for _ in range(60):
        if port_up():
            break
        time.sleep(1)
    else:
        sys.exit("edge debug port never came up")
print("edge up")

with sync_playwright() as p:
    browser = p.chromium.connect_over_cdp(f"http://localhost:{PORT}")
    ctx = browser.contexts[0]
    page = ctx.new_page()
    page.goto(TARGET, wait_until="domcontentloaded", timeout=60000)
    page.wait_for_timeout(10000)
    print("URL:", page.url)
    print("TITLE:", page.title())
    try:
        print("BODY:", page.evaluate(
            "document.body ? document.body.innerText.slice(0,500) : ''"))
    except Exception as e:
        print("eval err:", e)
    page.screenshot(path=r"C:\Users\eng_a\AppData\Local\Temp\gi_admin.png",
                    full_page=False)
