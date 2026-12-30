from playwright.sync_api import sync_playwright
PROFILE = r"C:\Users\eng_a\AppData\Local\ms-playwright-mcp\substack-daily"
VIDEO = r"D:\junctions\genba-ikigai\promo\webinar-clips\clip-a-final.mp4"

with sync_playwright() as p:
    ctx = p.chromium.launch_persistent_context(PROFILE, channel="chrome", headless=False,
        args=["--disable-blink-features=AutomationControlled"])
    page = ctx.new_page()
    page.goto("https://ahmedredwan.substack.com/publish/post/231599890", wait_until="domcontentloaded")
    page.wait_for_timeout(8000)
    # inspect editor DOM for existing video block
    info = page.evaluate("""() => {
        const ed = document.querySelector('[data-testid="editor"]');
        return {
            videos: ed.querySelectorAll('video').length,
            iframes: ed.querySelectorAll('iframe').length,
            html_tail: ed.innerHTML.slice(-3000)
        };
    }""")
    print("videos:", info["videos"], "iframes:", info["iframes"], flush=True)
    import re
    m = re.findall(r'(video|mux|media|embed)[^<>]{0,80}', info["html_tail"], re.I)
    print("tail hits:", m[:10], flush=True)
    page.screenshot(path="fx6-state.png")
    ctx.close()
