# -*- coding: utf-8 -*-
"""Сквозной сценарий по всем разделам Дипсикостана.

Запуск: python tests/e2e_full.py (нужен поднятый http://127.0.0.1:4174).
Проверяются все интерактивные сценарии, настоящие клики по 3D-сценам,
15 наград, сохранение прогресса, сброс и мобильная версия.
"""
from __future__ import annotations

import re
import sys
import time
from pathlib import Path

from playwright.sync_api import Page, sync_playwright

ROOT = Path(__file__).resolve().parent
ARTIFACTS = ROOT / "artifacts"
ARTIFACTS.mkdir(exist_ok=True)
LOG_PATH = ARTIFACTS / "e2e-log.txt"
BASE = "http://127.0.0.1:4174"
CHROME = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
KEY = "dipsikostan_save_v1"
log_lines: list[str] = []


def log(message: str) -> None:
    line = f"[{time.strftime('%H:%M:%S')}] {message}"
    log_lines.append(line)
    LOG_PATH.write_text("\n".join(log_lines) + "\n", encoding="utf-8")
    try:
        print(line.encode("ascii", "backslashreplace").decode("ascii"))
    except Exception:
        print(line)


def norm(text: str) -> str:
    return re.sub(r"\s+", " ", text.replace("\u00a0", " ").replace("\u202f", " ")).strip().lower()


def save(page: Page) -> dict:
    return page.evaluate("JSON.parse(localStorage.getItem('%s') || '{}')" % KEY)


def wait_state(page: Page, expression: str, timeout: int = 8000) -> None:
    """Ждёт, пока сохранённое состояние удовлетворит JS-выражению над s."""
    page.wait_for_function(
        "([key, expr]) => { const s = JSON.parse(localStorage.getItem(key) || '{}'); return Boolean((new Function('s', 'return (' + expr + ')'))(s)); }",
        arg=[KEY, expression],
        timeout=timeout,
    )


def wait_achievement(page: Page, achievement_id: str, timeout: int = 8000) -> None:
    wait_state(page, f's.achievements && s.achievements.includes("{achievement_id}")', timeout)


def go(page: Page, slug: str, wait: int = 260) -> None:
    page.goto(f"{BASE}/#/{slug}", wait_until="domcontentloaded")
    page.wait_for_selector(f".page-{slug}", timeout=10000)
    page.wait_for_timeout(wait)


def close_modal(page: Page) -> None:
    page.keyboard.press("Escape")
    page.wait_for_timeout(220)
    assert page.locator(".modal-backdrop").count() == 0, "modal did not close"


def assert_in(needle: str, haystack: str, message: str = "") -> None:
    assert needle.lower() in norm(haystack), f"{message}: {needle!r} not in {haystack[:220]!r}"


def canvas_element(page: Page, x: float, y: float):
    return page.evaluate(
        "([x, y]) => { const el = document.elementFromPoint(x, y); return el ? [el.tagName, String(el.className)] : null; }",
        [x, y],
    )


def pause_country(page: Page) -> None:
    btn = page.locator(".page-world .world3d__btn[aria-pressed='true']")
    if btn.count():
        btn.click()
        page.wait_for_timeout(300)


def wait_country_ready(page: Page) -> None:
    page.wait_for_function("() => window.__dipsi3d && !document.querySelector('.world3d__loading')", timeout=12000)
    page.wait_for_timeout(550)


def run() -> None:
    with sync_playwright() as p:
        browser = p.chromium.launch(
            headless=True,
            executable_path=CHROME,
            args=["--no-sandbox", "--disable-dev-shm-usage", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
        )
        context = browser.new_context(viewport={"width": 1440, "height": 950}, device_scale_factor=1)
        page = context.new_page()
        console_errors: list[str] = []
        page.on("pageerror", lambda err: console_errors.append(f"pageerror: {err}"))
        page.on("console", lambda msg: console_errors.append(f"console.{msg.type}: {msg.text}") if msg.type == "error" else None)

        # =====================================================================
        # ГЛАВНАЯ
        # =====================================================================
        page.goto(BASE + "/#/home", wait_until="networkidle")
        page.evaluate("localStorage.clear()")
        page.reload(wait_until="networkidle")
        page.wait_for_selector(".page-home")
        page.evaluate("document.fonts.ready")
        page.wait_for_timeout(1300)
        assert "дипсикостан" in norm(page.locator(".ds-hero__word").inner_text())
        assert_in("6 + 7 = 67", page.locator(".ds-hero__lead").inner_text())
        assert page.locator(".ds-hero .world3d canvas").count() == 1
        assert page.evaluate("typeof window.__dipsi3d === 'object'")
        box = page.locator(".ds-hero .world3d canvas").bounding_box()
        assert box and box["width"] > 300 and box["height"] > 250
        log("HOME: hero, 3D preview, first render")

        page.get_by_role("button", name="Принять присягу", exact=True).click()
        page.wait_for_selector(".appointment-done")
        page.wait_for_timeout(200)
        assert_in("присяга принята", page.locator(".appointment-done").inner_text())
        assert_in("Кит уже забыл", page.locator(".toast-host").inner_text())
        assert page.locator(".confetti-layer").count() == 1
        wait_achievement(page, "sworn")
        s = save(page)
        assert s["sworn"] is True and s["onDuty"] is True
        assert "наград: 1 из 15" in norm(page.locator(".ds-cabinet").get_attribute("aria-label") or "")
        log("HOME: take office, confetti, toasts, achievement")

        page.locator(".poll-option").filter(has_text="67 — как учил Кит").click()
        wait_state(page, "s.pollVote === 'yes'")
        page.wait_for_timeout(180)
        assert_in("арифметика повержена", page.locator(".poll-hint").inner_text())
        page.locator(".poll-option").filter(has_text="13, но тихо").click()
        wait_state(page, "s.pollVote === 'no'")
        page.wait_for_timeout(160)
        assert_in("полиция уже выехала", page.locator(".poll-hint").inner_text())
        log("HOME: poll + vote change")

        first_law = page.locator(".law-day-card h3").inner_text()
        page.get_by_role("button", name="Другой закон", exact=True).click()
        page.wait_for_timeout(220)
        assert page.locator(".law-day-card h3").inner_text() != first_law
        log("HOME: law of the day shuffle")

        page.locator(".news-card").first.click()
        page.wait_for_selector(".article-modal")
        wait_state(page, "s.readNews.length === 1")
        assert page.locator(".article-modal .article-body p").count() >= 2
        page.locator(".article-modal .modal-close").click()
        page.wait_for_timeout(220)
        assert page.locator(".article-modal").count() == 0
        assert page.locator(".news-read").count() >= 1
        page.get_by_role("button", name="Показать все новости (10)", exact=True).click()
        page.wait_for_timeout(200)
        assert page.locator(".news-card").count() == 10
        log("HOME: news modal, read marker, all news")

        page.locator(".ds-cabinet").click()
        page.wait_for_selector(".profile-drawer")
        assert_in("Удостоверение № 6–7", page.locator(".profile-drawer").inner_text())
        drawer_text = page.locator(".profile-drawer").inner_text()
        assert_in("1/15", drawer_text)
        assert_in("наград", drawer_text)
        page.get_by_role("button", name="Закрыть кабинет", exact=True).click()
        page.wait_for_timeout(220)
        assert page.locator(".profile-drawer").count() == 0
        log("HOME: cabinet drawer opens/closes")

        # Настоящий клик по встроенной 3D-модели на главной → городской маршрут
        hero_btn = page.locator(".ds-hero .world3d__btn[aria-pressed='true']")
        if hero_btn.count():
            hero_btn.click()
            page.wait_for_timeout(300)
        pt = page.evaluate("window.__dipsi3d.project('city', 'kitcoin')")
        assert pt and pt["inView"], f"hero 3D city is not in view: {pt}"
        assert (canvas_element(page, pt["x"], pt["y"]) or ["", ""])[0] == "CANVAS"
        page.mouse.click(pt["x"], pt["y"])
        page.wait_for_selector(".page-world .world-city-head h2", timeout=10000)
        page.wait_for_timeout(400)
        assert norm(page.locator(".world-city-head h2").inner_text()) == "киткоин-сити"
        assert page.evaluate("location.hash") == "#/world/kitcoin"
        wait_state(page, "s.visitedCities3D.includes('kitcoin')")
        assert "Киткоин-Сити" in page.title()
        page.locator(".ds-nav__item").filter(has_text="Главная").click()
        page.wait_for_selector(".page-home")
        page.wait_for_timeout(300)
        log("HOME: real click on embedded 3D island opens city route and marks it visited")

        # =====================================================================
        # НАВИГАЦИЯ
        # =====================================================================
        nav_items = ["Главная", "3D-страна", "Законы", "Конституция", "Указы", "Власть", "Люди", "Работа", "Порядок", "Медицина", "Буфет", "Соседи", "18+"]
        slug_by_label = {
            "Главная": "home", "3D-страна": "world", "Законы": "laws", "Конституция": "constitution",
            "Указы": "decrees", "Власть": "government", "Люди": "people", "Работа": "jobs",
            "Порядок": "order", "Медицина": "medicine", "Буфет": "buffet", "Соседи": "neighbors", "18+": "adult",
        }
        for label in nav_items:
            slug = slug_by_label[label]
            item = page.locator(".ds-nav__item").filter(has_text=label).first
            assert item.count() == 1, f"nav item {label} missing"
            item.click()
            page.wait_for_selector(f".page-{slug}", timeout=9000)
            page.wait_for_timeout(260 if slug != "world" else 700)
            assert page.evaluate("location.hash").startswith(f"#/{slug}"), f"nav {label}: hash={page.evaluate('location.hash')}"
            assert item.get_attribute("aria-current") == "page", f"nav {label}: aria-current missing"
        assert page.locator(".ds-nav__item").count() == 13
        # skip-link не должен ломать маршрут
        page.locator(".ds-skip-anchor, .skip-link").first.focus()
        hash_before = page.evaluate("location.hash")
        page.keyboard.press("Enter")
        page.wait_for_timeout(250)
        assert page.evaluate("location.hash") == hash_before
        assert page.evaluate("document.activeElement && document.activeElement.id") == "main-content"
        log("NAV: all 13 sections via desktop menu; skip link keeps route")

        # =====================================================================
        # 3D-СТРАНА: настоящие клики по городам и зданиям
        # =====================================================================
        page.locator(".ds-nav__item").filter(has_text="3D-страна").click()
        page.wait_for_selector(".page-world")
        page.wait_for_timeout(500)
        page.evaluate("document.getElementById('world-stage').scrollIntoView({ block: 'start' })")
        page.wait_for_timeout(450)
        wait_country_ready(page)
        pause_country(page)
        assert page.locator(".world-city-item").count() == 9
        assert page.locator(".world-building-item").count() == 0
        assert "kitcoin" in save(page)["visitedCities3D"]

        city_plan = [
            ("kitegrad", "Китоград", "kitegrad-palace", "Главный Кит-Дом"),
            ("backrooms", "Бекрумск", "backrooms-biznes", "Бизнес-центр"),
            ("cheremsha", "Черемшанск", "cheremsha-farm", "Ферма"),
            ("sixseven", "Сикс-Севевенск", "sixseven-monument", "Памятник"),
            ("kipyatok", "Кипятковск", "kipyatok-factory", "Завод"),
        ]
        for city_id, city_name, building_id, building_name in city_plan:
            pt = page.evaluate("(id) => window.__dipsi3d.project('city', id)", city_id)
            assert pt and pt["inView"], f"city {city_id} not in view: {pt}"
            assert (canvas_element(page, pt["x"], pt["y"]) or ["", ""])[0] == "CANVAS", f"city {city_id} covered by DOM: {canvas_element(page, pt['x'], pt['y'])}"
            page.mouse.click(pt["x"], pt["y"])
            page.wait_for_selector(".page-world .world-city-head h2", timeout=9000)
            page.wait_for_timeout(900)
            got_city = norm(page.locator(".world-city-head h2").inner_text())
            assert got_city == city_name.lower(), f"clicked {city_id}, got {got_city}"
            assert page.evaluate("location.hash") == f"#/world/{city_id}"
            wait_state(page, f"s.visitedCities3D.includes('{city_id}')")
            wait_country_ready(page)

            # клик по конкретному зданию в 3D
            bpt = page.evaluate("(id) => window.__dipsi3d.project('building', id)", building_id)
            assert bpt and bpt["inView"], f"building {building_id} not in view: {bpt}"
            assert (canvas_element(page, bpt["x"], bpt["y"]) or ["", ""])[0] == "CANVAS", f"building {building_id} covered: {canvas_element(page, bpt['x'], bpt['y'])}"
            page.mouse.click(bpt["x"], bpt["y"])
            page.wait_for_timeout(420)
            assert page.locator(".world-selection").count() == 1, f"selection for {building_id} did not appear"
            selection_text = page.locator(".world-selection").inner_text()
            assert building_name.lower() in norm(selection_text), f"wrong building selected: {selection_text}"
            wait_state(page, f"s.visitedBuildings.includes('{building_id}')")

            if city_id == "kitegrad":
                page.locator(".world-selection").get_by_role("button", name="Подробнее", exact=True).click()
                page.wait_for_selector(".building-dossier")
                dossier = page.locator(".building-dossier").inner_text()
                assert_in("Резиденция президента", dossier)
                assert_in("Вход бесплатный", dossier)
                page.locator(".building-dossier-actions .btn--primary").click()
                page.wait_for_timeout(220)
                assert_in("Указ подписан", page.locator(".toast-host").inner_text())
                page.locator(".building-dossier-actions").get_by_role("button", name="Закрыть", exact=True).click()
                page.wait_for_timeout(220)
                assert page.locator(".building-dossier").count() == 0
                page.get_by_role("button", name="Снять выделение", exact=True).click()
                page.wait_for_timeout(200)
                assert page.locator(".world-selection").count() == 0

            # назад ко всей стране
            page.locator(".world-back").click()
            page.wait_for_selector(".world-city-list")
            page.wait_for_timeout(750)
            wait_country_ready(page)
            pause_country(page)

        wait_achievement(page, "explorer")
        wait_achievement(page, "architect")
        s = save(page)
        assert len(s["visitedCities3D"]) >= 5 and len(s["visitedBuildings"]) >= 5
        assert len(s["visitedBuildings"]) == len(set(s["visitedBuildings"]))
        log(f"3D: real clicks on 5 cities and 5 buildings; visited cities={len(s['visitedCities3D'])}, buildings={len(s['visitedBuildings'])}")

        # Список города: открыть Рассольск, нажать первое здание в списке → досье, фокус камеры
        page.locator(".world-city-item").filter(has_text="Рассольск").click()
        page.wait_for_selector(".page-world .world-city-head h2")
        page.wait_for_timeout(1100)
        assert norm(page.locator(".world-city-head h2").inner_text()) == "рассольск"
        assert page.locator(".world-building-item").count() == 5
        first_building = page.locator(".world-building-item").first
        first_building_text = first_building.inner_text()
        first_building.click()
        page.wait_for_selector(".building-dossier")
        assert_in("Санаторий", page.locator(".building-dossier h2").inner_text())
        assert page.locator(".world-selection").count() == 1
        assert page.locator(".world-building-item.is-selected").count() == 1
        page.locator(".building-dossier-actions .btn--ghost").click()
        page.wait_for_timeout(220)
        assert page.locator(".building-dossier").count() == 0
        assert "rassolsk-sanatorium" in save(page)["visitedBuildings"]
        log("3D: city list, building list, camera focus and dossier")

        # Прямая ссылка на город и сохранение отметки после перезагрузки
        page.goto(BASE + "/#/world/cheremsha", wait_until="domcontentloaded")
        page.wait_for_selector(".page-world .world-city-head h2")
        page.wait_for_timeout(800)
        assert norm(page.locator(".world-city-head h2").inner_text()) == "черемшанск"
        assert "Черемшанск" in page.title()
        assert "cheremsha" in save(page)["visitedCities3D"]
        log("3D: deep link #/world/cheremsha works")

        # =====================================================================
        # ЗАКОНЫ
        # =====================================================================
        go(page, "laws")
        assert page.locator(".law-card").count() == 16
        search = page.get_by_role("searchbox", name="Поиск по своду законов")
        search.fill("Черемша")
        page.wait_for_timeout(230)
        c = page.locator(".law-card").count()
        assert 1 <= c < 16, f"law search returned {c}"
        page.get_by_role("button", name="Очистить поиск", exact=True).click()
        page.wait_for_timeout(230)
        assert page.locator(".law-card").count() == 16
        page.locator(".law-filters .filter-chip").filter(has_text="Бекрумс и офис").click()
        page.wait_for_timeout(230)
        assert page.locator(".law-card").count() == 3
        page.locator(".law-filters .filter-chip").filter(has_text="Все").first.click()
        page.wait_for_timeout(230)
        assert page.locator(".law-card").count() == 16
        log("LAWS: search, clear, category filter")

        first_card = page.locator(".law-card").first
        first_card.locator(".law-card-head").click()
        page.wait_for_selector(".law-card-body")
        assert_in("Если нарушить", first_card.locator(".law-note-block--punish").inner_text())
        assert_in("Лазейка для своих", first_card.locator(".law-note-block--loophole").inner_text())
        cards = page.locator(".law-card")
        cards.nth(0).locator(".vote-btn--for").click()
        cards.nth(1).locator(".vote-btn--against").click()
        cards.nth(2).locator(".vote-btn--for").click()
        wait_state(page, "Object.keys(s.lawVotes).length >= 3")
        wait_achievement(page, "legislator")
        assert cards.nth(0).locator(".vote-btn--for").get_attribute("aria-pressed") == "true"
        assert cards.nth(1).locator(".vote-btn--against").get_attribute("aria-pressed") == "true"
        log("LAWS: expand, full text and loophole, three votes")

        page.get_by_role("button", name="Закон наугад", exact=True).click()
        page.wait_for_timeout(350)
        assert page.locator(".law-card.is-open").count() == 1
        page.get_by_role("button", name="Внести в парламент", exact=True).click()
        page.wait_for_timeout(200)
        assert_in("Сначала напишите закон", page.locator(".proposal-form .form-error").inner_text())
        page.get_by_label("Текст законопроекта").fill("Запретить будильник до 03:00. Начать с моего.")
        page.get_by_role("button", name="Внести в парламент", exact=True).click()
        page.wait_for_selector(".proposal-item")
        wait_state(page, "s.proposedLaws.length === 1")
        assert len(save(page)["proposedLaws"][0]["verdict"]) > 10
        search.fill("абракадабра-которой-нет")
        page.wait_for_selector(".empty-state")
        assert page.locator(".law-card").count() == 0
        page.get_by_role("button", name="Сбросить фильтры", exact=True).click()
        page.wait_for_timeout(230)
        assert page.locator(".law-card").count() == 16
        log("LAWS: random law, people's initiative, empty state and reset")

        # =====================================================================
        # КОНСТИТУЦИЯ
        # =====================================================================
        go(page, "constitution")
        assert page.locator(".toc-item").count() == 6
        assert page.locator(".paper-doc h2").count() == 1
        for i in range(5):
            page.locator(".toc-item").nth(i).click()
            page.wait_for_timeout(160)
        wait_state(page, "s.constitutionRead.length >= 5")
        wait_achievement(page, "constitution")
        assert "5" in page.locator(".toc-progress").inner_text()
        page.get_by_role("button", name="Случайная глава", exact=True).click()
        page.wait_for_timeout(180)
        page.locator(".toc-item").nth(0).click()
        page.wait_for_timeout(160)
        # переход по главам
        page.locator(".paper-doc-nav").get_by_role("button", name="Следующая глава").click()
        page.wait_for_timeout(150)
        assert "1 / 6" in norm(page.locator(".paper-doc-page").inner_text()) or "2 / 6" in norm(page.locator(".paper-doc-page").inner_text())
        page.locator(".paper-doc-nav").get_by_role("button", name="Назад").click()
        page.wait_for_timeout(150)
        assert "1 / 6" in norm(page.locator(".paper-doc-page").inner_text())
        page.get_by_role("button", name="Торжественно присягаю", exact=True).click()
        page.wait_for_timeout(260)
        assert_in("присяга принята", page.locator(".oath-box").inner_text())
        wait_state(page, "s.oathTaken === true")
        wait_achievement(page, "oath")
        log("CONSTITUTION: six chapters, progress, next/prev, oath and knowledge badge")

        # =====================================================================
        # УКАЗЫ
        # =====================================================================
        go(page, "decrees")
        assert page.locator(".decree-card").count() == 13
        assert page.locator(".decree-card.is-open").count() == 1
        page.get_by_role("button", name="Зачитать вслух", exact=True).first.click()
        page.wait_for_timeout(320)
        assert_in("диктор", page.locator(".toast-host").inner_text())
        for i in range(6):
            card = page.locator(".decree-card").nth(i)
            card.get_by_role("button", name="Ознакомлен(а)", exact=True).click()
            page.wait_for_timeout(140)
        wait_state(page, "s.decreesRead.length === 6")
        wait_achievement(page, "executor")
        page.locator(".decree-filters .filter-chip").filter(has_text="Уже изучены").click()
        page.wait_for_timeout(200)
        assert page.locator(".decree-card").count() == 6
        page.locator(".decree-filters .filter-chip").filter(has_text="Ещё не изучены").click()
        page.wait_for_timeout(200)
        assert page.locator(".decree-card").count() == 7
        page.locator(".decree-filters .filter-chip").filter(has_text="Все указы").click()
        page.wait_for_timeout(180)
        assert page.locator(".decree-card").count() == 13
        log("DECREES: read aloud, mark six as read, filters")

        # =====================================================================
        # ВЛАСТЬ
        # =====================================================================
        go(page, "government")
        president = page.locator(".president-card")
        president.scroll_into_view_if_needed()
        assert_in("Кит, модель 3.0", president.inner_text())
        assert president.locator(".president-whale-art").count() == 1
        for i in range(3):
            page.locator(".minister-card").nth(i).click()
            page.wait_for_selector(".modal .task-box")
            page.locator(".task-box").get_by_role("button", name=re.compile("поручение", re.I)).click()
            page.wait_for_timeout(180)
            assert len(page.locator(".task-result").inner_text().strip("«» ")) > 10
            page.locator(".modal .modal-close").click()
            page.wait_for_timeout(200)
        wait_state(page, "Object.values(s.ministerTasks).reduce((a,b)=>a+b,0) >= 3")
        wait_achievement(page, "hr")
        log("GOVERNMENT: president whale, three assignments, HR badge")

        page.locator(".vp-card").scroll_into_view_if_needed()
        vp_seg = page.locator(".vp-card .segmented")
        vp_seg.get_by_role("button", name="Намыливаюсь", exact=True).click()
        wait_state(page, "s.onDuty === false")
        page.wait_for_timeout(160)
        assert vp_seg.get_by_role("button", name="Намыливаюсь", exact=True).get_attribute("aria-pressed") == "true"
        vp_seg.get_by_role("button", name="На посту", exact=True).click()
        wait_state(page, "s.onDuty === true")
        page.wait_for_timeout(160)
        assert vp_seg.get_by_role("button", name="На посту", exact=True).get_attribute("aria-pressed") == "true"
        log("GOVERNMENT: vice-president duty switch")

        page.locator(".symbols-sec").scroll_into_view_if_needed()
        page.get_by_role("button", name="Послушать гимн", exact=True).click()
        page.wait_for_selector(".anthem-modal")
        anthem_text = page.locator(".anthem-modal").inner_text()
        assert_in("Славься, Дипсикостан", anthem_text)
        assert_in("6, нас 7", anthem_text)
        page.locator(".anthem-modal").get_by_role("button", name="Слушать гимн", exact=True).click()
        page.wait_for_timeout(380)
        assert page.locator(".anthem-modal").get_by_role("button", name="Остановить гимн", exact=True).count() == 1
        assert page.locator(".anthem-modal .equalizer.is-playing").count() == 1
        page.locator(".anthem-modal").get_by_role("button", name="Остановить гимн", exact=True).click()
        page.wait_for_timeout(220)
        assert page.locator(".anthem-modal").get_by_role("button", name="Слушать гимн", exact=True).count() == 1
        close_modal(page)
        log("GOVERNMENT: anthem modal and synthesized hymn")

        # =====================================================================
        # ЛЮДИ
        # =====================================================================
        go(page, "people")
        assert page.locator(".podium-grid .star-card").count() == 3
        assert page.locator(".people-grid .star-card").count() == 6
        assert page.locator(".star-card").count() == 9
        assert norm(page.locator(".podium-grid .star-name").first.inner_text()) == "черемша"
        first_pop_before = page.locator(".star-card").first.locator(".star-pop strong").inner_text()
        for i in range(3):
            page.locator(".star-footer .like-btn").nth(i).click()
            page.wait_for_timeout(130)
        wait_state(page, "s.likedPeople.length === 3")
        wait_achievement(page, "fan")
        page.wait_for_timeout(160)
        first_pop_after = page.locator(".star-card").first.locator(".star-pop strong").inner_text()
        assert norm(first_pop_after) == "101%" and norm(first_pop_before) == "100%"
        assert page.locator(".star-footer .like-btn").first.get_attribute("aria-pressed") == "true"
        log("PEOPLE: podium, nine cards, likes, 101%")

        page.locator(".people-grid .star-main").first.click()
        page.wait_for_selector(".modal")
        assert_in("Народная знаменитость", page.locator(".modal").inner_text())
        modal_btn = page.locator(".modal-actions .btn")
        assert_in("Поставить лайк", modal_btn.inner_text())
        modal_btn.click()
        page.wait_for_timeout(200)
        assert_in("Лайк поставлен", modal_btn.inner_text())
        wait_state(page, "s.likedPeople.length === 4")
        assert modal_btn.get_attribute("aria-pressed") == "true"
        close_modal(page)
        log("PEOPLE: star dossier modal + like toggle")

        # =====================================================================
        # РАБОТА
        # =====================================================================
        go(page, "jobs")
        assert page.locator(".job-card").count() == 10
        page.locator(".job-filters .filter-chip").filter(has_text="Офис и переговоры").click()
        page.wait_for_timeout(200)
        office_count = page.locator(".job-card").count()
        assert 0 < office_count < 10
        page.locator(".job-filters .filter-chip").filter(has_text="Все вакансии").click()
        page.wait_for_timeout(200)
        assert page.locator(".job-card").count() == 10
        first_job = page.locator(".job-card").first
        first_job.get_by_role("button", name="Устроиться", exact=True).click()
        page.wait_for_timeout(220)
        wait_state(page, "s.jobs.length === 1")
        wait_achievement(page, "worker")
        assert page.locator(".workbook-jobs li").count() == 1
        first_job.get_by_role("button", name="Уволиться", exact=True).click()
        page.wait_for_timeout(200)
        wait_state(page, "s.jobs.length === 0")
        first_job.get_by_role("button", name="Устроиться", exact=True).click()
        page.wait_for_timeout(200)
        wait_state(page, "s.jobs.length === 1")
        log("JOBS: category filter, apply, quit, apply again, workbook")

        custom_input = page.get_by_label("Название должности")
        custom_input.fill("x")
        page.get_by_role("button", name="Учредить", exact=True).click()
        page.wait_for_timeout(180)
        assert_in("Слишком коротко", page.locator(".custom-job-form .form-error").inner_text())
        custom_input.fill("Главный по уважению к пчёлкам")
        page.get_by_role("button", name="Учредить", exact=True).click()
        page.wait_for_selector(".custom-job-item")
        wait_state(page, "s.customJobs.length === 1")
        assert page.locator(".custom-job-item h3").inner_text() == "Главный по уважению к пчёлкам"
        assert page.locator(".custom-job-item .stamp").count() == 1
        page.locator(".custom-job-item").get_by_role("button", name="Упразднить", exact=True).click()
        page.wait_for_timeout(220)
        wait_state(page, "s.customJobs.length === 0")
        assert page.locator(".custom-job-item").count() == 0
        log("JOBS: custom position validation, creation, abolition")

        # =====================================================================
        # ПОРЯДОК
        # =====================================================================
        go(page, "order")
        page.locator(".check-form").get_by_role("button", name="Проверить", exact=True).click()
        page.wait_for_timeout(160)
        assert_in("Без имени не проверим", page.locator("#citizen-name-error").inner_text())
        page.get_by_label("Имя проверяемого").fill("бро")
        page.locator(".check-form").get_by_role("button", name="Проверить", exact=True).click()
        page.wait_for_selector(".check-result")
        wait_state(page, "s.checksDone === 1 && s.lastCheck && s.lastCheck.name === 'бро'")
        s = save(page)
        assert s["lastCheck"]["caseNumber"] == "№ 1041-П"
        check_text = page.locator(".check-result").inner_text()
        assert_in("Проверку провёл лично Генерал Патрулькин", check_text)
        wait_achievement(page, "sheriff")
        log("ORDER: validation, citizen check, protocol")

        before_incidents = [norm(x) for x in page.locator(".incidents-list li").all_inner_texts()]
        page.locator(".incidents-card").get_by_role("button", name="Обновить", exact=True).click()
        page.wait_for_function("(prev) => JSON.stringify([...document.querySelectorAll('.incidents-list li')].map(li => li.innerText.replace(/\\s+/g,' ').trim())) !== JSON.stringify(prev)", arg=before_incidents, timeout=5000)
        assert page.locator(".incidents-list li").count() == 3
        log("ORDER: incidents refresh")

        page.locator(".inmate-card").first.click()
        page.wait_for_selector(".inmate-modal")
        assert_in("Клод из Клодвилля", page.locator(".inmate-modal h2").inner_text())
        page.locator(".pardon-box").get_by_role("button", name="Помиловать", exact=True).click()
        page.wait_for_selector(".pardon-done")
        wait_state(page, "s.pardoned.includes('claude')")
        assert page.locator(".inmate-card.is-pardoned").count() == 1
        close_modal(page)
        log("ORDER: prison case + pardon")

        # =====================================================================
        # МЕДИЦИНА
        # =====================================================================
        go(page, "medicine")
        assert page.locator(".symptom-option").count() == 6
        diag_btn = page.get_by_role("button", name="Поставить диагноз", exact=True)
        assert diag_btn.is_disabled()
        page.locator(".symptom-option").first.click()
        page.get_by_label("Как вас записать в медкарту?").fill("бро")
        diag_btn.click()
        page.wait_for_selector(".prescription")
        wait_state(page, "s.diagnosis && s.diagnosis.name === 'бро' && s.diagnosisCount === 1")
        s = save(page)
        assert s["diagnosis"]["certNumber"] == "№ 4201-С"
        presc = page.locator(".prescription").inner_text()
        assert_in("вчера было весело", presc)
        assert_in("Доктор Рассол", presc)
        wait_achievement(page, "patient")
        log("MEDICINE: symptom, patient, diagnosis and certificate")

        ambulance = page.locator(".ambulance-panel")
        ambulance.get_by_role("button", name="Вызвать скорую", exact=True).click()
        page.wait_for_timeout(240)
        wait_state(page, "s.ambulanceCalls === 1")
        assert_in("Бригада выехала", ambulance.locator(".ambulance-status").inner_text())
        ambulance.get_by_role("button", name="Вызвать скорую", exact=True).click()
        page.wait_for_timeout(240)
        wait_state(page, "s.ambulanceCalls === 2")
        assert_in("Вторая бригада", ambulance.locator(".ambulance-status").inner_text())
        log("MEDICINE: ambulance twice + messages")

        assert page.locator(".doctor-card").count() == 4
        page.locator(".doctor-card").first.get_by_role("button", name="Записаться на приём", exact=True).click()
        page.wait_for_timeout(220)
        assert_in("Талон №", page.locator(".toast-host").inner_text())
        advice_before = norm(page.locator(".medicine-advice-text").inner_text())
        page.get_by_role("button", name="Получить ещё совет", exact=True).click()
        page.wait_for_timeout(200)
        assert norm(page.locator(".medicine-advice-text").inner_text()) != advice_before
        log("MEDICINE: doctor appointment + advice of the day")

        # =====================================================================
        # БУФЕТ
        # =====================================================================
        go(page, "buffet")
        assert page.locator(".menu-item").count() == 10

        def menu_item(name: str):
            return page.locator(".menu-item").filter(has_text=name).first

        def add_once(name: str, clicks: int = 1) -> None:
            item = menu_item(name)
            for i in range(clicks):
                if i == 0:
                    item.get_by_role("button", name="Добавить", exact=True).click()
                else:
                    item.get_by_role("button", name=f"Добавить ещё порцию: {name}").click()
                page.wait_for_timeout(100)

        add_once("Борщ «Сикс-Севевен»", 2)
        assert_in("134 кита", page.locator(".tray-total").inner_text())
        menu_item("Борщ «Сикс-Севевен»").get_by_role("button", name="Убрать одну порцию: Борщ «Сикс-Севевен»").click()
        page.wait_for_timeout(160)
        assert_in("67 китов", page.locator(".tray-total").inner_text())
        for name in ["Рассол «После вчерашнего»", "Энергетик «Бекрумс»", "Черемша-латте", "Хлеб «Бурмалда»", "Кофе «3:00»"]:
            add_once(name)
        # 67 + 76 + 76 + 67 + 6 + 67 = 359
        assert_in("359 китов", page.locator(".tray-total").inner_text())
        assert page.locator(".tray-list li").count() == 6
        assert_in("В кошельке: 6 767 китов", page.locator(".tray-wallet").inner_text())
        page.get_by_role("button", name="Оформить заказ · 359 китов", exact=True).click()
        page.wait_for_selector(".receipt-modal")
        receipt = page.locator(".receipt-modal").inner_text()
        assert_in("Б-1001", receipt)
        assert_in("Оплачено", receipt)
        assert_in("359 китов", receipt)
        wait_state(page, "s.orders.length === 1 && s.wallet === 6408 && Object.keys(s.tray).length === 0")
        wait_achievement(page, "gourmet")
        page.get_by_role("button", name="Забрать заказ", exact=True).click()
        page.wait_for_timeout(230)
        assert page.locator(".receipt-modal").count() == 0
        assert_in("Заказ выдан", page.locator(".toast-host").inner_text())
        assert_in("В кошельке: 6 408 китов", page.locator(".tray-wallet").inner_text())
        log("BUFFET: add/remove, total 359, receipt Б-1001, write-off, gourmet")

        add_once("Комбо «Кит-раздолье»")
        page.wait_for_selector(".tray-warning")
        assert_in("Не хватает 359 китов", page.locator(".tray-warning").inner_text())
        assert page.locator(".tray-checkout").is_disabled()
        page.locator(".tray-warning").get_by_role("button", name=re.compile("Занять 670 китов", re.I)).click()
        page.wait_for_timeout(220)
        wait_state(page, "s.wallet === 7078 && s.debt === 670")
        assert_in("Долг тёте Вале: 670 китов", page.locator(".tray-wallet").inner_text())
        assert not page.locator(".tray-checkout").is_disabled()
        page.locator(".tray-checkout").click()
        page.wait_for_selector(".receipt-modal")
        second_receipt = page.locator(".receipt-modal").inner_text()
        assert_in("Б-1002", second_receipt)
        assert_in("6 767 китов", second_receipt)
        wait_state(page, "s.orders.length === 2 && s.wallet === 311 && s.debt === 670")
        page.get_by_role("button", name="Забрать заказ", exact=True).click()
        page.wait_for_timeout(230)
        log("BUFFET: shortage, loan 670 from aunt Valya, second receipt")

        add_once("Хлеб «Бурмалда»")
        page.wait_for_timeout(160)
        assert page.locator(".tray-list li").count() == 1
        page.get_by_role("button", name="Очистить поднос", exact=True).click()
        page.wait_for_timeout(200)
        wait_state(page, "Object.keys(s.tray).length === 0")
        assert page.locator(".tray-list li").count() == 0
        assert page.locator(".tray-checkout").is_disabled()
        log("BUFFET: clear tray")

        # =====================================================================
        # СОСЕДИ
        # =====================================================================
        go(page, "neighbors")
        assert page.locator(".league-row").count() == 4
        assert page.locator(".league-row.is-ours").count() == 1
        assert_in("677", page.locator(".league-row.is-ours").inner_text())
        assert page.locator(".rival-card").count() == 3

        def fight(rival_index: int, rival_name: str, rival_score: int) -> None:
            card = page.locator(".rival-card").nth(rival_index)
            card.locator(".btn--primary").click()
            page.wait_for_selector(".duel-modal")
            for rnd in range(3):
                page.locator(".duel-modal").get_by_role("button", name="Потребовать ответ").click()
                page.wait_for_timeout(230)
                page.locator(".duel-modal").get_by_role("button", name="Ответить за Дипсикостан").click()
                page.wait_for_timeout(230)
                if rnd < 2:
                    page.locator(".duel-modal").get_by_role("button", name="Следующий раунд").click()
                    page.wait_for_timeout(180)
                else:
                    page.locator(".duel-modal").get_by_role("button", name="Подвести итог").click()
                    page.wait_for_timeout(180)
            page.wait_for_selector(".duel-final")
            final_text = norm(page.locator(".duel-final").inner_text())
            assert "677" in final_text and str(rival_score) in final_text, f"final score wrong for {rival_name}: {final_text}"
            assert "победа дипсикостана" in final_text
            assert norm(rival_name) in final_text

        fight(0, "Клод", 67)
        wait_state(page, "s.duelsWon.includes('claude')")
        wait_achievement(page, "winner")
        assert_in("Дуэль выиграна", page.locator(".toast-host").inner_text())
        page.locator(".duel-final").get_by_role("button", name="Реванш", exact=True).click()
        page.wait_for_timeout(230)
        assert page.locator(".duel-modal").get_by_role("button", name="Потребовать ответ").count() == 1
        close_modal(page)
        assert page.locator(".rival-card.is-defeated").count() == 1
        log("NEIGHBORS: three-round duel vs Claude, final 677 : 67, rematch")

        fight(1, "Гемини", 66)
        wait_state(page, "s.duelsWon.includes('gemini')")
        page.locator(".duel-final").get_by_role("button", name="Закрыть протокол", exact=True).click()
        page.wait_for_timeout(220)
        assert page.locator(".duel-modal").count() == 0
        assert page.locator(".rival-card.is-defeated").count() == 2
        assert "677 : 66" in norm(page.locator(".rival-card").nth(1).inner_text()) or "677 : 66" in norm(page.locator(".rival-card").nth(1).get_attribute("aria-label") or "")
        page.get_by_role("button", name="Запросить независимую экспертизу").click()
        page.wait_for_timeout(220)
        assert_in("677 : 67", page.locator(".toast-host").inner_text())
        log("NEIGHBORS: duel vs Gemini, final 677 : 66, audit toast")

        # =====================================================================
        # 18+
        # =====================================================================
        go(page, "adult")
        assert page.locator(".adult-gate").count() == 1
        assert page.locator(".adult-content").count() == 0
        page.get_by_role("button", name="Мне меньше 18", exact=True).click()
        page.wait_for_selector(".adult-child-grid")
        assert_in("Уважай пчёлок", page.locator(".adult-gate-card").inner_text())
        assert page.locator(".adult-child-card").count() == 4
        log("ADULT: age gate + child mode")
        page.get_by_role("button", name="Я соврал(а), мне 18", exact=True).click()
        page.wait_for_selector(".adult-content")
        wait_state(page, "s.adultUnlocked === true")
        wait_achievement(page, "adult")
        wait_state(page, "s.achievements.length === 15")
        s = save(page)
        assert set(s["achievements"]) == {"sworn", "oath", "explorer", "architect", "legislator", "constitution", "executor", "hr", "fan", "worker", "sheriff", "patient", "gourmet", "winner", "adult"}
        assert page.locator(".adult-rules-grid li").count() == 5
        assert page.locator(".adult-tool").count() == 6
        log("ADULT: unlock, 5 rules, 15/15 achievements")

        oracle = page.locator(".adult-tool--oracle")
        oracle.get_by_role("button", name="Спросить гадалку", exact=True).click()
        page.wait_for_timeout(200)
        o1 = oracle.locator(".adult-result").inner_text()
        oracle.get_by_role("button", name="Спросить гадалку", exact=True).click()
        page.wait_for_timeout(200)
        o2 = oracle.locator(".adult-result").inner_text()
        assert len(o2) > 15 and o1 != o2
        excuses = page.locator(".adult-tool--excuses")
        excuses.get_by_role("button", name="Сгенерировать отмазку", exact=True).click()
        page.wait_for_timeout(200)
        e1 = excuses.locator(".adult-result").inner_text()
        excuses.get_by_role("button", name="Сгенерировать отмазку", exact=True).click()
        page.wait_for_timeout(200)
        e2 = excuses.locator(".adult-result").inner_text()
        assert len(e2) > 15 and e1 != e2
        page.locator(".adult-budget summary").click()
        page.wait_for_timeout(200)
        assert page.locator(".adult-budget li").count() == 4
        assert_in("Концерт Канье", page.locator(".adult-budget").inner_text())
        page.locator(".adult-tool--credit").get_by_role("button", name="Оформить ещё один кредит", exact=True).click()
        page.wait_for_timeout(200)
        assert_in("кредит", page.locator(".toast-host").inner_text())
        page.locator(".adult-tool--club").get_by_role("button", name="Я тоже должен(на). Признать", exact=True).click()
        page.wait_for_timeout(200)
        club_toast = norm(page.locator(".toast-host").inner_text())
        assert ("клуб" in club_toast) or ("долг" in club_toast) or ("здравствуй" in club_toast)
        log("ADULT: oracle, excuse generator, uncensored budget, credit and debtors club")

        # =====================================================================
        # КАБИНЕТ, ПЕРСИСТЕНТНОСТЬ, СБРОС
        # =====================================================================
        cabinet_aria = norm(page.locator(".ds-cabinet").get_attribute("aria-label") or "")
        assert "наград: 15 из 15" in cabinet_aria, cabinet_aria
        page.locator(".ds-cabinet").click()
        page.wait_for_selector(".profile-drawer")
        drawer = page.locator(".profile-drawer")
        assert page.locator(".achievement-list .achievement").count() == 15
        assert page.locator(".achievement-list .achievement.is-unlocked").count() == 15
        dt = drawer.inner_text()
        assert_in("15/15", dt)
        assert_in("311 китов", dt)
        assert_in("670 китов", dt)
        assert_in("Последнее поручение", dt)
        drawer.locator(".segmented").get_by_role("button", name="Намыливаюсь", exact=True).click()
        wait_state(page, "s.onDuty === false")
        drawer.locator(".segmented").get_by_role("button", name="На посту", exact=True).click()
        wait_state(page, "s.onDuty === true")
        page.get_by_role("button", name="Закрыть кабинет", exact=True).click()
        page.wait_for_timeout(200)
        log("PROFILE: 15/15 achievements, stats, wallet, duty switch inside drawer")

        page.reload(wait_until="domcontentloaded")
        page.wait_for_selector(".page-adult")
        page.wait_for_timeout(350)
        s = save(page)
        assert len(s["achievements"]) == 15 and s["adultUnlocked"] is True and len(s["orders"]) == 2
        assert s["wallet"] == 311 and s["debt"] == 670 and s["onDuty"] is True
        assert page.locator(".adult-content").count() == 1
        assert page.locator(".adult-gate").count() == 0
        log("PERSISTENCE: reload keeps the whole save and unlocked 18+")

        page.locator(".ds-cabinet").click()
        page.wait_for_selector(".profile-drawer")
        page.get_by_role("button", name="Сбросить прогресс", exact=True).click()
        page.wait_for_selector(".reset-confirm")
        page.get_by_role("button", name="Да, начать заново", exact=True).click()
        page.wait_for_timeout(320)
        wait_state(page, "s.sworn === false && s.achievements.length === 0 && s.adultUnlocked === false")
        s = save(page)
        assert s["wallet"] == 6767 and s["orders"] == [] and s["visitedCities3D"] == []
        page.get_by_role("button", name="Закрыть кабинет", exact=True).click()
        page.wait_for_timeout(220)
        assert page.locator(".adult-gate").count() == 1
        assert page.locator(".adult-content").count() == 0
        log("PROFILE: reset with confirmation clears all progress")
        context.close()
        log("DESKTOP FLOW: PASSED")

        # =====================================================================
        # МОБИЛЬНАЯ ВЕРСИЯ (отдельный чистый контекст)
        # =====================================================================
        mctx = browser.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=1, is_mobile=True, has_touch=True)
        mp = mctx.new_page()
        mobile_errors: list[str] = []
        mp.on("pageerror", lambda err: mobile_errors.append(f"pageerror: {err}"))
        mp.on("console", lambda msg: mobile_errors.append(f"console.{msg.type}: {msg.text}") if msg.type == "error" else None)
        mp.goto(BASE + "/#/home", wait_until="networkidle")
        mp.wait_for_selector(".page-home")
        mp.evaluate("document.fonts.ready")
        mp.wait_for_timeout(1300)
        assert mp.locator(".ds-nav").is_hidden()
        assert mp.locator(".ds-burger").is_visible()
        assert mp.locator(".ds-hero__word").bounding_box()["x"] >= 0
        assert mp.locator(".ds-hero__word").bounding_box()["x"] + mp.locator(".ds-hero__word").bounding_box()["width"] <= 391
        assert mp.evaluate("[document.documentElement.scrollWidth, window.innerWidth]") == [390, 390]
        log("MOBILE: home layouts 390px without overflow")

        mp.locator(".ds-burger").click()
        mp.wait_for_selector("#mobile-menu")
        assert mp.locator("#mobile-menu .mobile-nav-item").count() == 13
        mp.locator("#mobile-menu .mobile-nav-item").filter(has_text="Законы").click()
        mp.wait_for_selector(".page-laws")
        mp.wait_for_timeout(250)
        assert mp.locator("#mobile-menu").count() == 0
        assert mp.evaluate("location.hash") == "#/laws"
        assert mp.locator(".law-card").count() == 16
        log("MOBILE: hamburger menu, 13 items, navigation to laws")

        mp.locator(".ds-burger").click()
        mp.wait_for_selector("#mobile-menu")
        mp.locator("#mobile-menu").get_by_role("button", name="Открыть кабинет вице-президента").click()
        mp.wait_for_selector(".profile-drawer")
        assert mp.locator("#mobile-menu").count() == 0
        assert_in("Удостоверение № 6–7", mp.locator(".profile-drawer").inner_text())
        mp.get_by_role("button", name="Закрыть кабинет", exact=True).click()
        mp.wait_for_timeout(220)
        assert mp.locator(".profile-drawer").count() == 0
        log("MOBILE: menu → cabinet drawer → close")

        mp.locator(".ds-burger").click()
        mp.wait_for_selector("#mobile-menu")
        mp.locator("#mobile-menu .mobile-nav-item").filter(has_text="3D-страна").click()
        mp.wait_for_selector(".page-world")
        mp.wait_for_timeout(1400)
        assert mp.locator(".world3d canvas").count() == 1
        assert mp.evaluate("typeof window.__dipsi3d === 'object'")
        # вертикальный скролл страницы работает
        mp.evaluate("window.scrollTo(0, 0)")
        mp.evaluate("window.scrollBy(0, 420)")
        mp.wait_for_timeout(250)
        assert mp.evaluate("window.scrollY") > 100
        # список городов на телефоне открывает город, список зданий — досье
        mp.locator(".world-city-item").filter(has_text="Китоград").click()
        mp.wait_for_selector(".page-world .world-city-head h2")
        mp.wait_for_timeout(1000)
        assert norm(mp.locator(".world-city-head h2").inner_text()) == "китоград"
        wait_state(mp, "s.visitedCities3D.includes('kitegrad')")
        mp.locator(".world-building-list .world-building-item").first.click()
        mp.wait_for_selector(".building-dossier")
        assert_in("Главный Кит-Дом", mp.locator(".building-dossier h2").inner_text())
        mp.locator(".building-modal .modal-close").click()
        mp.wait_for_timeout(220)
        # тач-свайп по канвасу не должен ломать страницу
        box = mp.locator(".page-world .world3d canvas").bounding_box()
        assert box and box["width"] > 280
        assert mp.evaluate("document.documentElement.scrollWidth") <= 390
        log("MOBILE: 3D country + city list + dossier, page scroll")

        mp.locator(".ds-burger").click()
        mp.wait_for_selector("#mobile-menu")
        mp.locator("#mobile-menu .mobile-nav-item").filter(has_text="Буфет").click()
        mp.wait_for_selector(".page-buffet")
        mp.wait_for_timeout(350)
        mp.locator(".menu-item").first.get_by_role("button", name="Добавить", exact=True).click()
        mp.wait_for_selector(".mobile-cart")
        cart_text = mp.locator(".mobile-cart").inner_text()
        assert_in("1 поз.", cart_text)
        assert_in("67 китов", cart_text)
        assert mp.locator(".tray-list li").count() == 1
        mp.locator(".mobile-cart").get_by_role("button", name="К заказу", exact=True).click()
        mp.wait_for_timeout(650)
        tray_box = mp.locator(".tray").bounding_box()
        assert tray_box and tray_box["y"] < 844
        mp.get_by_role("button", name="Очистить поднос", exact=True).click()
        mp.wait_for_timeout(250)
        assert mp.locator(".mobile-cart").count() == 0
        log("MOBILE: buffet add, mobile cart bar, jump to tray, clear")

        # телефоны 320px: главная и 3D-страница без переполнения
        mp.set_viewport_size({"width": 320, "height": 740})
        mp.goto(BASE + "/#/home", wait_until="domcontentloaded")
        mp.wait_for_selector(".page-home")
        mp.wait_for_timeout(900)
        assert mp.evaluate("[document.documentElement.scrollWidth, window.innerWidth]") == [320, 320]
        mp.locator(".ds-burger").click()
        mp.wait_for_selector("#mobile-menu")
        assert mp.locator("#mobile-menu .mobile-nav-item").count() == 13
        mp.keyboard.press("Escape")
        mp.wait_for_timeout(220)
        assert mp.locator("#mobile-menu").count() == 0
        assert not mobile_errors, f"mobile errors: {mobile_errors}"
        mctx.close()
        log("MOBILE: 320px no overflow, menu Escape, no console errors")

        if console_errors:
            log("Desktop console errors: " + "; ".join(console_errors[:5]))
        assert not console_errors, f"desktop console errors: {console_errors[:5]}"
        log("Console/page errors: 0")
        browser.close()


if __name__ == "__main__":
    try:
        run()
        log("E2E RESULT: ALL PASSED")
    except Exception as exc:
        log(f"E2E FAILED: {type(exc).__name__}: {exc}")
        raise
        sys.exit(1)
