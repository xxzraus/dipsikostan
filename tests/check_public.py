# -*- coding: utf-8 -*-
"""Проверка опубликованного сайта на GitHub Pages (без локального сервера)."""
from playwright.sync_api import sync_playwright

URL = "https://xxzraus.github.io/dipsikostan/"
CHROME = r"C:\Program Files\Google\Chrome\Application\chrome.exe"

with sync_playwright() as p:
    browser = p.chromium.launch(
        headless=True,
        executable_path=CHROME,
        args=["--no-sandbox", "--disable-dev-shm-usage", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
    )
    ctx = browser.new_context(viewport={"width": 1440, "height": 950})
    page = ctx.new_page()
    errors, failed = [], []
    page.on("pageerror", lambda err: errors.append(f"pageerror: {err}"))
    page.on("console", lambda msg: errors.append(f"console.{msg.type}: {msg.text}") if msg.type == "error" else None)
    page.on("requestfailed", lambda req: failed.append(f"{req.method} {req.url}: {req.failure}"))
    response = page.goto(URL, wait_until="networkidle", timeout=60000)
    print("HTTP", response.status, "URL", page.url)
    page.wait_for_selector(".page-home")
    page.evaluate("document.fonts.ready")
    page.wait_for_timeout(1800)
    print("title:", page.title())
    print("hero:", page.locator(".ds-hero__word").inner_text())
    print("3D:", page.locator(".ds-hero .world3d canvas").count(), page.evaluate("typeof window.__dipsi3d"))
    print("layout:", page.evaluate("[document.documentElement.scrollWidth, innerWidth]"))
    assert "Дипсикостан" in page.title()
    assert page.locator(".ds-hero .world3d canvas").count() == 1
    assert page.evaluate("typeof window.__dipsi3d === 'object'")
    page.locator(".ds-hero .world3d__btn[aria-pressed='true']").click()
    page.wait_for_timeout(300)
    pt = page.evaluate("window.__dipsi3d.project('city', 'kitegrad')")
    print("project city:", pt)
    assert pt and pt["inView"] and 0 < pt["x"] < 1440 and 0 < pt["y"] < 950
    page.mouse.click(pt["x"], pt["y"])
    page.wait_for_selector(".page-world .world-city-head h2", timeout=10000)
    page.wait_for_timeout(900)
    print("city page:", page.locator(".world-city-head h2").inner_text(), "|", page.title(), "|", page.evaluate("location.hash"))
    assert page.locator(".world-city-head h2").inner_text().strip() == "Китоград"
    assert page.locator(".world-building-item").count() == 8
    assert page.locator(".world3d canvas").count() == 1
    assert not errors, errors
    assert not failed, failed
    print("PUBLIC DESKTOP: OK; errors=0, failed requests=0")
    ctx.close()

    mctx = browser.new_context(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True)
    mp = mctx.new_page()
    merrors, mfailed = [], []
    mp.on("pageerror", lambda err: merrors.append(f"pageerror: {err}"))
    mp.on("requestfailed", lambda req: mfailed.append(f"{req.method} {req.url}: {req.failure}"))
    res = mp.goto(URL, wait_until="networkidle", timeout=60000)
    mp.wait_for_selector(".page-home")
    mp.evaluate("document.fonts.ready")
    mp.wait_for_timeout(1700)
    print("mobile HTTP", res.status, "title:", mp.title())
    print("mobile layout:", mp.evaluate("[document.documentElement.scrollWidth, innerWidth]"), "3D:", mp.evaluate("typeof window.__dipsi3d"))
    assert mp.evaluate("[document.documentElement.scrollWidth, innerWidth]") == [390, 390]
    assert mp.locator(".ds-burger").is_visible()
    assert mp.evaluate("typeof window.__dipsi3d === 'object'")
    mp.locator(".ds-burger").click()
    mp.wait_for_selector("#mobile-menu")
    assert mp.locator("#mobile-menu .mobile-nav-item").count() == 13
    mp.screenshot(path=str(__import__("pathlib").Path(__file__).resolve().parent / "artifacts" / "public-mobile.png"))
    assert not merrors, merrors
    assert not mfailed, mfailed
    print("PUBLIC MOBILE: OK; errors=0, failed requests=0")
    mctx.close()
    browser.close()
    print("PUBLIC RESULT: ALL PASSED")
