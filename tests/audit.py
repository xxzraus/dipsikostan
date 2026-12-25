# -*- coding: utf-8 -*-
"""Аудит вёрстки и доступности Дипсикостана.

Проверяет 13 разделов на восьми ширинах: переполнение по горизонтали,
дубли id, безымянные кнопки и поля без подписи. Отдельно проверяет
городской 3D-маршрут, разблокированный 18+ и автономный файл dist/index.html.
"""
from __future__ import annotations

import json
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
ART = ROOT / "tests" / "artifacts"
ART.mkdir(exist_ok=True)
CHROME = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
BASE = "http://127.0.0.1:4174"
PAGES = [
    "home",
    "world",
    "laws",
    "constitution",
    "decrees",
    "government",
    "people",
    "jobs",
    "order",
    "medicine",
    "buffet",
    "neighbors",
    "adult",
]
WIDTHS = [320, 360, 390, 768, 1024, 1280, 1440, 1920]

problems: list[str] = []


def check(condition: bool, message: str) -> None:
    if not condition:
        problems.append(message)


def audit_dom(page, slug: str, width: int) -> None:
    info = page.evaluate(
        """(width) => {
            const ids = [...document.querySelectorAll('[id]')].map(el => el.id);
            const dup = [...new Set(ids.filter((id, i) => ids.indexOf(id) !== i))];
            const scrollW = document.documentElement.scrollWidth;
            const skip = '.ds-ticker, .ds-hero__ticker, .ds-footer__watermark, .confetti-layer, .toast-host, .modal-backdrop, .drawer-backdrop';
            const bad = [...document.querySelectorAll('main *, header *, footer *')].filter(el => {
                const r = el.getBoundingClientRect();
                if (!r.width || !r.height) return false;
                if (el.closest(skip)) return false;
                if (el.closest('svg')) return false;
                return r.right > window.innerWidth + 2 || r.left < -2;
            }).slice(0, 8).map(el => ({tag: el.tagName, cls: String(el.className).slice(0, 80), left: Math.round(el.getBoundingClientRect().left), right: Math.round(el.getBoundingClientRect().right)}));
            const controls = [...document.querySelectorAll('button, a[href], input:not([type=hidden]), textarea, select')];
            const unnamed = controls.filter(el => {
                const label = el.getAttribute('aria-label') || el.getAttribute('aria-labelledby') || '';
                if (label.trim()) return false;
                if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT') {
                    return !(el.labels && el.labels.length);
                }
                return !(el.innerText || '').trim() && !(el.getAttribute('title') || '').trim();
            }).slice(0, 8).map(el => ({tag: el.tagName, cls: String(el.className).slice(0, 60), html: el.outerHTML.slice(0, 160)}));
            const unlabeled = [...document.querySelectorAll('input:not([type=hidden]), textarea, select')].filter(el => !(el.getAttribute('aria-label') || el.getAttribute('aria-labelledby') || (el.labels && el.labels.length))).map(el => el.outerHTML.slice(0, 150));
            return {dup, scrollW, innerW: window.innerWidth, bad, unnamed, unlabeled};
        }""",
        width,
    )
    check(not info["dup"], f"{slug}@{width}: duplicate ids {info['dup']}")
    check(info["scrollW"] <= info["innerW"] + 1, f"{slug}@{width}: horizontal overflow {info['scrollW']} > {info['innerW']}")
    check(not info["bad"], f"{slug}@{width}: elements outside viewport {info['bad']}")
    check(not info["unnamed"], f"{slug}@{width}: unnamed controls {info['unnamed']}")
    check(not info["unlabeled"], f"{slug}@{width}: unlabeled inputs {info['unlabeled']}")


def open_route(page, route: str, selector: str) -> None:
    page.goto(f"{BASE}/#/{route}", wait_until="domcontentloaded")
    page.wait_for_selector(selector, timeout=8000)
    page.wait_for_timeout(170 if route not in ("home", "world") else 520)


with sync_playwright() as p:
    browser = p.chromium.launch(
        headless=True,
        executable_path=CHROME,
        args=["--no-sandbox", "--disable-dev-shm-usage", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
    )
    context = browser.new_context(viewport={"width": 1440, "height": 950})
    page = context.new_page()
    errors: list[str] = []
    page.on("pageerror", lambda err: errors.append(f"pageerror: {err}"))
    page.on("console", lambda msg: errors.append(f"console.{msg.type}: {msg.text}") if msg.type == "error" else None)

    titles: dict[str, str] = {}
    for width in WIDTHS:
        page.set_viewport_size({"width": width, "height": 900})
        for slug in PAGES:
            open_route(page, slug, f".page-{slug}")
            audit_dom(page, slug, width)
            if width == 1440:
                titles[slug] = page.title()
        # 3D-город по прямому адресу
        open_route(page, "world/kitegrad", ".page-world")
        page.wait_for_timeout(520)
        audit_dom(page, "world/city-kitegrad", width)
        check(page.locator(".building-dossier").count() == 0, f"world/city@{width}: dossier opened without action")
        if width == 1440:
            check("Китоград" in page.title(), f"world/city title is unexpected: {page.title()!r}")

    check(len(set(titles.values())) == len(PAGES), f"page titles are not unique: {titles}")
    for slug, title in titles.items():
        check(bool(title.strip()), f"{slug}: empty title")
    check("Дипсикостан" in titles["home"], f"home title lost the country name: {titles['home']!r}")

    # 18+ после разблокировки (на двух ключевых ширинах)
    for width in (1440, 390):
        page.set_viewport_size({"width": width, "height": 900})
        open_route(page, "adult", ".page-adult")
        if page.locator(".adult-gate").count():
            page.get_by_role("button", name="Мне есть 18", exact=True).click()
            page.wait_for_selector(".adult-content", timeout=4000)
            page.wait_for_timeout(260)
        audit_dom(page, "adult-unlocked", width)
        page.evaluate("() => { const d = document.querySelector('.adult-budget'); if (d && !d.open) d.querySelector('summary').click(); }")
        page.wait_for_timeout(150)
        audit_dom(page, "adult-budget-open", width)
        check(page.locator(".adult-budget[open] li").count() == 4, f"adult-unlocked@{width}: budget rows missing")

    # Офлайн-версия одним файлом (file://)
    offline = browser.new_context(viewport={"width": 1440, "height": 950})
    op = offline.new_page()
    off_errors: list[str] = []
    op.on("pageerror", lambda err: off_errors.append(f"pageerror: {err}"))
    op.on("console", lambda msg: off_errors.append(f"console.{msg.type}: {msg.text}") if msg.type == "error" else None)
    dist_uri = (ROOT / "dist" / "index.html").as_uri()
    op.goto(dist_uri + "#/laws", wait_until="load")
    op.wait_for_selector(".page-laws", timeout=9000)
    op.wait_for_timeout(400)
    check(op.locator(".law-card").count() == 16, "offline file: laws page did not render")
    check(bool(op.title().strip()), "offline file: title missing")
    check("Onest" in op.evaluate("getComputedStyle(document.querySelector('h1')).fontFamily"), "offline file: Onest display font missing")
    op.locator(".ds-nav__item").filter(has_text="Буфет").click()
    op.wait_for_selector(".page-buffet", timeout=7000)
    check(op.title() == "Госбуфет «Сикс-Севевен» 24/7", f"offline file: navigation broke the title: {op.title()!r}")
    op.locator(".menu-item").first.get_by_role("button", name="Добавить", exact=True).click()
    op.wait_for_timeout(240)
    check(op.locator(".tray-list li").count() == 1, "offline file: tray item did not appear")
    op.reload(wait_until="load")
    op.wait_for_selector(".page-buffet", timeout=8000)
    op.wait_for_timeout(320)
    check(op.locator(".tray-list li").count() == 1, "offline file: localStorage did not survive reload")
    check("67" in op.locator(".tray-total").inner_text(), "offline file: tray total missing after reload")
    check(not off_errors, f"offline errors: {off_errors}")

    # Офлайн-3D: file:// + canvas
    op.locator(".ds-nav__item").filter(has_text="3D-страна").click()
    op.wait_for_selector(".page-world", timeout=8000)
    op.wait_for_timeout(1700)
    check(op.locator(".world3d canvas").count() == 1, "offline world: canvas missing")
    check(op.evaluate("typeof window.__dipsi3d === 'object'"), "offline world: 3D engine did not initialise")
    check(not off_errors, f"offline 3D errors: {off_errors}")

    context.close()
    offline.close()
    browser.close()

if errors:
    problems.extend(errors)
if problems:
    print("AUDIT: FAILED")
    for problem in problems:
        print(" -", problem)
    sys.exit(1)
print("AUDIT: ALL PASSED")
print(
    json.dumps(
        {
            "widths": WIDTHS,
            "pages": len(PAGES),
            "checks": len(WIDTHS) * (len(PAGES) + 1),
            "adultUnlocked": True,
            "offline": True,
            "offline3D": True,
        },
        ensure_ascii=False,
    )
)
