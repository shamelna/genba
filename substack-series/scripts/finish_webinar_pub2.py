from playwright.sync_api import sync_playwright
PROFILE = r"C:\Users\eng_a\AppData\Local\ms-playwright-mcp\substack-daily"

with sync_playwright() as p:
    ctx = p.chromium.launch_persistent_context(PROFILE, channel="chrome", headless=False,
        args=["--disable-blink-features=AutomationControlled"])
    page = ctx.new_page()
    page.goto("https://ahmedredwan.substack.com/publish/posts/drafts", wait_until="domcontentloaded")
    page.wait_for_timeout(5000)
    page.locator('a:has-text("The hour AI gives back")').first.click()
    page.wait_for_timeout(5000)
    print("editor url:", page.url, flush=True)
    page.locator('button:has-text("Continue")').first.click()
    page.wait_for_timeout(3000)
    # visibility -> Everyone (if not already)
    try:
        page.locator("xpath=//*[contains(text(),'Who can see your full post')]/following::*[text()='Everyone'][1]").click(timeout=3000)
        page.wait_for_timeout(800)
    except Exception as e:
        print("vis click skip:", str(e)[:80])
    # comments -> Free and paid subscribers
    try:
        page.locator("xpath=//*[contains(text(),'Who can comment')]/following::*[text()='Free and paid subscribers'][1]").click(timeout=3000)
        page.wait_for_timeout(800)
    except Exception as e:
        print("comments click skip:", str(e)[:80])
    page.screenshot(path="fw2_4-audience.png")
    for label in ["Send to everyone now", "Send now", "Publish now", "Publish"]:
        btn = page.locator(f'button:has-text("{label}")')
        if btn.count():
            btn.first.click()
            print("clicked:", label, flush=True)
            break
    page.wait_for_timeout(4000)
    # subscribe-buttons interstitial
    for label in ["Add subscribe buttons", "Publish without buttons"]:
        btn = page.locator(f'button:has-text("{label}")')
        if btn.count():
            # prefer adding buttons only if that's the choice; skip adds, keep clean
            pass
    if page.locator('button:has-text("Publish without buttons")').count():
        page.locator('button:has-text("Publish without buttons")').first.click()
        print("clicked: Publish without buttons", flush=True)
    elif page.locator('button:has-text("Add subscribe buttons")').count():
        page.locator('button:has-text("Add subscribe buttons")').first.click()
        print("clicked: Add subscribe buttons", flush=True)
    page.wait_for_timeout(6000)
    page.screenshot(path="fw2_5-published.png")
    print("final url:", page.url, flush=True)
    ctx.close()
