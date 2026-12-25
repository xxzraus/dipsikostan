# -*- coding: utf-8 -*-
"""Красивый набор скриншотов для README и документации."""
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "docs" / "screenshots"
OUT.mkdir(parents=True, exist_ok=True)
CHROME = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
BASE = "http://127.0.0.1:4174"


def goto(page, path: str, wait: int = 500) -> None:
    page.goto(f"{BASE}/#/{path}", wait_until="networkidle")
    page.wait_for_timeout(wait)
    page.evaluate("document.fonts.ready")
    page.wait_for_timeout(220)


with sync_playwright() as p:
    browser = p.chromium.launch(
        headless=True,
        executable_path=CHROME,
        args=["--no-sandbox", "--disable-dev-shm-usage", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
    )
    ctx = browser.new_context(viewport={"width": 1440, "height": 1000}, device_scale_factor=1)
    page = ctx.new_page()
    page.goto(BASE + "/#/home", wait_until="networkidle")
    page.evaluate("localStorage.clear()")
    page.reload(wait_until="networkidle")
    page.evaluate("document.fonts.ready")
    page.wait_for_timeout(1700)
    page.screenshot(path=str(OUT / "01-glavnaya.png"))

    goto(page, "world", 1800)
    page.screenshot(path=str(OUT / "02-3d-strana.png"))

    page.locator(".world-city-item").filter(has_text="Китоград").click()
    page.wait_for_selector(".world-city-head h2")
    page.wait_for_timeout(1800)
    page.screenshot(path=str(OUT / "03-3d-gorod-kitograd.png"))

    goto(page, "government", 500)
    page.locator(".president-card").screenshot(path=str(OUT / "04-prezident-kit.png"))

    goto(page, "adult", 500)
    page.screenshot(path=str(OUT / "05-18plus.png"))

    goto(page, "neighbors", 500)
    page.locator(".rival-card").first.locator(".btn--primary").click()
    page.wait_for_selector(".duel-modal")
    page.wait_for_timeout(250)
    page.locator(".duel-modal").get_by_role("button", name="Потребовать ответ").click()
    page.wait_for_timeout(300)
    page.locator(".duel-modal").get_by_role("button", name="Ответить за Дипсикостан").click()
    page.wait_for_timeout(350)
    page.locator(".duel-modal").screenshot(path=str(OUT / "06-dyuel-s-klodom.png"))
    close_btn = page.locator(".duel-modal .modal-close")
    if close_btn.count():
        close_btn.click()
        page.wait_for_timeout(200)

    goto(page, "buffet", 500)
    page.locator(".menu-item").filter(has_text="Борщ «Сикс-Севевен»").first.get_by_role("button", name="Добавить", exact=True).click()
    page.locator(".menu-item").filter(has_text="Доширак «Ипотечный»").first.get_by_role("button", name="Добавить", exact=True).click()
    page.wait_for_timeout(250)
    page.locator(".tray-checkout").click()
    page.wait_for_selector(".receipt-modal")
    # Даём конфетти-китам улететь, чтобы чек на превью был чистым.
    page.wait_for_function("() => !document.querySelector('.confetti-layer')", timeout=7000)
    page.wait_for_timeout(250)
    page.locator(".receipt-modal").screenshot(path=str(OUT / "07-chek-iz-bufeta.png"))
    ctx.close()

    mctx = browser.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=1, is_mobile=True, has_touch=True)
    mp = mctx.new_page()
    mp.goto(BASE + "/#/home", wait_until="networkidle")
    mp.evaluate("document.fonts.ready")
    mp.wait_for_timeout(1700)
    mp.screenshot(path=str(OUT / "08-mobilnaya-glavnaya.png"))

    mp.goto(BASE + "/#/world/kitegrad", wait_until="networkidle")
    mp.wait_for_timeout(1900)
    mp.evaluate("document.getElementById('world-stage').scrollIntoView({ block: 'start' })")
    mp.wait_for_timeout(700)
    mp.screenshot(path=str(OUT / "09-3d-gorod-mobilnaya.png"))
    mctx.close()
    browser.close()

for file in sorted(OUT.glob("*.png")):
    print(file.name, f"{file.stat().st_size / 1024:.0f} KB")
