from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent
OUT = ROOT / "artifacts" / "pages"
OUT.mkdir(parents=True, exist_ok=True)
BASE = "http://127.0.0.1:4174"
CHROME = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
PAGES = ["home", "world", "laws", "constitution", "decrees", "government", "people", "jobs", "order", "medicine", "buffet", "neighbors", "adult"]

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True, executable_path=CHROME, args=["--no-sandbox", "--disable-dev-shm-usage", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
    ctx = browser.new_context(viewport={"width": 1440, "height": 1000}, device_scale_factor=1)
    page = ctx.new_page()
    for slug in PAGES:
        page.goto(f"{BASE}/#/{slug}", wait_until="networkidle")
        page.wait_for_selector(f".page-{slug}")
        page.evaluate("document.fonts.ready")
        page.wait_for_timeout(1000 if slug in ("home", "world") else 500)
        page.screenshot(path=str(OUT / f"{slug}-desktop.png"))
        if slug in ("government", "adult", "buffet", "people"):
            page.screenshot(path=str(OUT / f"{slug}-desktop-full.png"), full_page=True)
        print("desktop", slug, page.title())
    ctx.close()

    mctx = browser.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=1, is_mobile=True, has_touch=True)
    mp = mctx.new_page()
    for slug in ["home", "world", "laws", "government", "adult", "buffet"]:
        mp.goto(f"{BASE}/#/{slug}", wait_until="networkidle")
        mp.wait_for_selector(f".page-{slug}")
        mp.evaluate("document.fonts.ready")
        mp.wait_for_timeout(1000 if slug in ("home", "world") else 500)
        mp.screenshot(path=str(OUT / f"{slug}-mobile.png"))
        print("mobile", slug, mp.evaluate("[document.documentElement.scrollWidth, innerWidth]"))
    mctx.close()
    browser.close()
