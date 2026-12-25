import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowRight, Menu, X } from "lucide-react";
import { Emblem } from "./art";
import { ProfileDrawer, ToastHost } from "./components";
import { ACHIEVEMENTS, AppProvider, useApp } from "./state";
import { FOOTER_CONTACTS, NAV_ITEMS, PAGE_TITLES, TICKER, type PageId } from "./data";
import { CITY_BY_ID } from "./worldData";
import { cls } from "./utils";
import { Home } from "./pages/Home";
import { World3DPage } from "./pages/World3DPage";
import { LawsPage } from "./pages/LawsPage";
import { ConstitutionPage } from "./pages/ConstitutionPage";
import { DecreesPage } from "./pages/DecreesPage";
import { GovernmentPage } from "./pages/GovernmentPage";
import { PeoplePage } from "./pages/PeoplePage";
import { JobsPage } from "./pages/JobsPage";
import { OrderPage } from "./pages/OrderPage";
import { BuffetPage } from "./pages/BuffetPage";
import { MedicinePage } from "./pages/MedicinePage";
import { NeighborsPage } from "./pages/NeighborsPage";
import { AdultPage } from "./pages/AdultPage";

const NAV_EMOJI: Record<PageId, string> = {
  home: "🐋",
  world: "🌍",
  laws: "⚖️",
  constitution: "📜",
  decrees: "🖋️",
  government: "👑",
  people: "🌟",
  jobs: "🧹",
  order: "🚨",
  medicine: "🩺",
  buffet: "🍜",
  neighbors: "🤖",
  adult: "🔞",
};

const FOOTER_LINKS: { title: string; items: { id: PageId; label: string }[] }[] = [
  {
    title: "Страна",
    items: [
      { id: "world", label: "3D-страна и города" },
      { id: "government", label: "Власть: Кит и Кабмин" },
      { id: "people", label: "Народные звёзды" },
      { id: "neighbors", label: "Соседи по серверу" },
    ],
  },
  {
    title: "Законы",
    items: [
      { id: "constitution", label: "Конституция 6–7" },
      { id: "laws", label: "Свод законов" },
      { id: "decrees", label: "Указы Кита" },
    ],
  },
  {
    title: "Жизнь 24/7",
    items: [
      { id: "jobs", label: "Биржа труда" },
      { id: "order", label: "Порядок и тюрьма" },
      { id: "medicine", label: "Больница Рассола" },
      { id: "buffet", label: "Госбуфет «Сикс-Севевен»" },
      { id: "adult", label: "18+. После 03:00" },
    ],
  },
];

function pageFromHash(): PageId | null {
  const raw = window.location.hash.replace(/^#\/?/, "").split(/[/?]/)[0];
  return NAV_ITEMS.some((item) => item.id === raw) ? (raw as PageId) : null;
}

function cityFromHash(): string | null {
  const parts = window.location.hash.replace(/^#\/?/, "").split("?")[0].split("/");
  if (parts[0] !== "world") return null;
  const candidate = parts[1] ?? "";
  return candidate && CITY_BY_ID[candidate] ? candidate : null;
}

function Topline() {
  const doubled = [...TICKER, ...TICKER];
  return (
    <div className="ds-ticker" role="region" aria-label="Срочные новости Дипсикостана">
      <span className="ds-ticker__label">
        <span className="ds-pulse-dot" aria-hidden="true" /> 6–7 СРОЧНО
      </span>
      <div className="ds-ticker__viewport">
        <div className="ds-ticker__track">
          {doubled.map((text, index) => (
            <span key={`${index}-${text}`} aria-hidden={index >= TICKER.length ? true : undefined}>
              {text}
              <span className="ds-ticker__star" aria-hidden="true">
                ✦
              </span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

function Shell() {
  const { state, setProfileOpen } = useApp();
  const [page, setPage] = useState<PageId>(() => pageFromHash() ?? "home");
  const [worldCity, setWorldCity] = useState<string | null>(() => cityFromHash());
  const [menuOpen, setMenuOpen] = useState(false);
  const menuCloseRef = useRef<HTMLButtonElement>(null);

  const navigate = useCallback((next: PageId, cityId?: string) => {
    setMenuOpen(false);
    let targetHash = `#/${next}`;
    if (next === "world" && cityId && CITY_BY_ID[cityId]) targetHash += `/${cityId}`;
    if (window.location.hash === targetHash) {
      setPage(next);
      setWorldCity(next === "world" ? (cityId ?? null) : null);
      window.scrollTo(0, 0);
    } else {
      window.location.hash = targetHash;
    }
  }, []);

  useEffect(() => {
    if (!window.location.hash) {
      window.history.replaceState(null, "", "#/home");
    }
    const onHashChange = () => {
      const nextPage = pageFromHash();
      if (!nextPage) return;
      setPage(nextPage);
      setWorldCity(nextPage === "world" ? cityFromHash() : null);
      setMenuOpen(false);
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  useEffect(() => {
    if (page === "world" && worldCity && CITY_BY_ID[worldCity]) {
      document.title = `${CITY_BY_ID[worldCity].name} — 3D-модель города | Дипсикостан`;
    } else {
      document.title = PAGE_TITLES[page];
    }
  }, [page, worldCity]);

  useEffect(() => {
    if (!menuOpen) return;
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const timer = window.setTimeout(() => menuCloseRef.current?.focus(), 40);
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus?.();
    };
  }, [menuOpen]);

  let content: ReactNode;
  switch (page) {
    case "world":
      content = <World3DPage initialCityId={worldCity} />;
      break;
    case "laws":
      content = <LawsPage />;
      break;
    case "constitution":
      content = <ConstitutionPage />;
      break;
    case "decrees":
      content = <DecreesPage />;
      break;
    case "government":
      content = <GovernmentPage />;
      break;
    case "people":
      content = <PeoplePage />;
      break;
    case "jobs":
      content = <JobsPage />;
      break;
    case "order":
      content = <OrderPage />;
      break;
    case "medicine":
      content = <MedicinePage />;
      break;
    case "buffet":
      content = <BuffetPage />;
      break;
    case "neighbors":
      content = <NeighborsPage />;
      break;
    case "adult":
      content = <AdultPage />;
      break;
    default:
      content = <Home navigate={navigate} />;
  }

  return (
    <div className="app-shell">
      <a
        className="skip-link"
        href="#main-content"
        onClick={(event) => {
          event.preventDefault();
          const main = document.getElementById("main-content");
          main?.focus({ preventScroll: true });
          main?.scrollIntoView({ behavior: "smooth", block: "start" });
        }}
      >
        Перейти к содержанию
      </a>
      <Topline />
      <header className="ds-header">
        <div className="container ds-header__inner">
          <button type="button" className="ds-brand" onClick={() => navigate("home")} aria-label="Дипсикостан — на главную">
            <Emblem size={54} className="ds-brand__emblem" />
            <span className="ds-brand__text">
              <span className="ds-brand__name">ДИПСИКОСТАН</span>
              <span className="ds-brand__sub">Суверенная Кито-Мемная Федерация</span>
            </span>
          </button>
          <div className="ds-header__right">
            <span className="ds-header__status">
              <span className="ds-pulse-dot" aria-hidden="true" /> Кит на связи · модель 3.0
            </span>
            <button
              type="button"
              className="ds-cabinet"
              onClick={() => setProfileOpen(true)}
              aria-label={`Кабинет вице-президента. Наград: ${state.achievements.length} из ${ACHIEVEMENTS.length}`}
            >
              <span className="ds-cabinet__icon" aria-hidden="true">
                🛁
              </span>
              <span className="ds-cabinet__text">
                <span>Кабинет вице-президента</span>
                <small>
                  {state.sworn ? "в должности" : "назначен, ждёт присяги"} · наград {state.achievements.length}/
                  {ACHIEVEMENTS.length}
                </small>
              </span>
            </button>
            <button
              type="button"
              className="ds-burger"
              onClick={() => setMenuOpen(true)}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              aria-label="Открыть меню разделов"
            >
              <Menu size={25} aria-hidden="true" />
            </button>
          </div>
        </div>
        <nav className="ds-nav" aria-label="Основная навигация">
          <div className="container ds-nav__inner">
            {NAV_ITEMS.map((item) => (
              <button
                type="button"
                key={item.id}
                className={cls("ds-nav__item", page === item.id && "is-active")}
                onClick={() => navigate(item.id)}
                aria-current={page === item.id ? "page" : undefined}
              >
                {item.id === "adult" ? <span className="ds-nav__adult-dot" aria-hidden="true" /> : null}
                {item.label}
              </button>
            ))}
          </div>
        </nav>
      </header>

      {menuOpen ? (
        <div id="mobile-menu" className="mobile-menu ds-mobile-menu" role="dialog" aria-modal="true" aria-label="Меню разделов">
          <div className="mobile-menu-top">
            <div className="brand brand--mobile">
              <Emblem size={46} />
              <span className="brand-text">
                <span className="brand-name">ДИПСИКОСТАН</span>
                <span className="brand-sub">Все разделы государства</span>
              </span>
            </div>
            <button
              ref={menuCloseRef}
              type="button"
              className="icon-btn mobile-menu-close"
              onClick={() => setMenuOpen(false)}
              aria-label="Закрыть меню"
            >
              <X size={24} aria-hidden="true" />
            </button>
          </div>
          <nav className="mobile-nav" aria-label="Разделы портала">
            {NAV_ITEMS.map((item) => (
              <button
                type="button"
                key={item.id}
                className={cls("mobile-nav-item", page === item.id && "is-active")}
                onClick={() => navigate(item.id)}
                aria-current={page === item.id ? "page" : undefined}
              >
                <span className="mobile-nav-emoji" aria-hidden="true">
                  {NAV_EMOJI[item.id]}
                </span>
                <span className="mobile-nav-label">{item.label}</span>
                <ArrowRight size={19} aria-hidden="true" />
              </button>
            ))}
          </nav>
          <div className="mobile-menu-foot">
            <p>Государство работает 24/7. Кит думает. Вице-президент моется. Всё по плану.</p>
            <button
              type="button"
              className="btn btn--primary btn--lg"
              onClick={() => {
                setMenuOpen(false);
                setProfileOpen(true);
              }}
            >
              <span aria-hidden="true">🛁</span> Открыть кабинет вице-президента
            </button>
          </div>
        </div>
      ) : null}

      <main id="main-content" className="site-main" tabIndex={-1}>
        {content}
      </main>

      <footer className="ds-footer">
        <div className="container">
          <div className="ds-footer__top">
            <div className="ds-footer__brand">
              <div className="ds-footer__brand-row">
                <Emblem size={76} />
                <div>
                  <strong>ДИПСИКОСТАН</strong>
                  <span>Суверенная Кито-Мемная Федерация</span>
                </div>
              </div>
              <p>
                Государство, где всё по-настоящему, кроме здравого смысла. Основано, пока вице-президент мылся.
                Управляется Китом, который обещал подумать, и цифрой 67.
              </p>
              <button type="button" className="btn ds-btn-acid footer-cabinet-btn" onClick={() => setProfileOpen(true)}>
                <span aria-hidden="true">🛁</span> Кабинет вице-президента
              </button>
            </div>
            <div className="ds-footer__cols">
              {FOOTER_LINKS.map((column) => (
                <div className="ds-footer__col" key={column.title}>
                  <h3>{column.title}</h3>
                  {column.items.map((item) => (
                    <button type="button" key={item.id} onClick={() => navigate(item.id)} className="ds-footer__link">
                      {item.label}
                    </button>
                  ))}
                </div>
              ))}
            </div>
          </div>
          <div className="ds-footer__contacts">
            {FOOTER_CONTACTS.map((contact) => (
              <p key={contact}>{contact}</p>
            ))}
          </div>
          <div className="ds-footer__bottom">
            <span>© 2026 Суверенная Кито-Мемная Федерация. Все права защищены плавником.</span>
            <span>Сделано на чистом энтузиазме, 6 + 7 и слегка пересоленном рассоле.</span>
          </div>
          <p className="ds-footer__disclaimer">
            Это сатира и вымысел. Все события, законы, болезни, министры и курсы валют придуманы. Реальные Клод, Гемини
            и ЧатГПТ упомянуты с любовью и уважением (и с небольшим количеством 6–7). Материалы 18+ — взрослый юмор про
            кредиты, ночную жизнь и похмелье, без эротики и шок-контента. Пожалуйста, не воспринимайте всерьёз — мы же не
            Клод.
          </p>
          <div className="ds-footer__watermark" aria-hidden="true">
            ДИПСИКОСТАН
          </div>
        </div>
      </footer>

      <ProfileDrawer />
      <ToastHost />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <Shell />
    </AppProvider>
  );
}
