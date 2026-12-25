import { useMemo, useState, type CSSProperties } from "react";
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  Flame,
  HeartPulse,
  Map,
  Scale,
  Shield,
  Shuffle,
  Utensils,
} from "lucide-react";
import { Modal, Stamp, useTakeOffice } from "../components";
import { LAWS, NEWS, POLL, STATE_FACTS, type NewsItem, type PageId } from "../data";
import { useApp } from "../state";
import World3D from "../three/World3D";
import { cls, formatNumber } from "../utils";

const QUICK_LINKS: {
  page: PageId;
  icon: typeof Map;
  title: string;
  text: string;
  color: string;
  tint: string;
}[] = [
  {
    page: "world",
    icon: Map,
    title: "3D-страна",
    text: "Остров-кит, девять городов и 48 зданий. Всё крутится и нажимается.",
    color: "#2B7BFF",
    tint: "#DCE9FF",
  },
  {
    page: "laws",
    icon: Scale,
    title: "Законы 6–7",
    text: "Шестнадцать абсурдных правил. Голосуйте — Дума как раз смотрит Канье.",
    color: "#0F8F7A",
    tint: "#CFF6EF",
  },
  {
    page: "buffet",
    icon: Utensils,
    title: "Госбуфет 24/7",
    text: "Десять блюд, цены в китах, тётя Валя и доширак в ипотеку.",
    color: "#D93D86",
    tint: "#FFD9EB",
  },
  {
    page: "adult",
    icon: Flame,
    title: "18+. После 03:00",
    text: "Гадалка, генератор отмазок, бухгалтерия без цензуры и клуб должников.",
    color: "#E05A1E",
    tint: "#FFE2CF",
  },
  {
    page: "neighbors",
    icon: Shield,
    title: "Соседи по серверу",
    text: "Клод, Гемини и ЧатГПТ получают по заслугам. Счёт 677 : 67.",
    color: "#6A45D9",
    tint: "#E7DEFF",
  },
  {
    page: "medicine",
    icon: HeartPulse,
    title: "Больница Рассола",
    text: "Выберите симптом — Доктор Рассол выпишет справку и огурец.",
    color: "#0D7FA3",
    tint: "#D4F1FF",
  },
];

export function Home({ navigate }: { navigate: (page: PageId, cityId?: string) => void }) {
  const { state, update, pushToast, setProfileOpen } = useApp();
  const takeOffice = useTakeOffice();
  const [openNews, setOpenNews] = useState<NewsItem | null>(null);
  const [showAllNews, setShowAllNews] = useState(false);
  const [lawIndex, setLawIndex] = useState(() => new Date().getDate() % LAWS.length);
  const lawOfDay = LAWS[lawIndex % LAWS.length];
  const visibleNews = showAllNews ? NEWS : NEWS.slice(0, 4);

  const pollData = useMemo(() => {
    const counts = POLL.options.map((option) => option.base + (state.pollVote === option.id ? 1 : 0));
    const total = counts.reduce((sum, value) => sum + value, 0);
    return POLL.options.map((option, index) => ({
      ...option,
      count: counts[index],
      percent: Math.round((counts[index] / total) * 100),
    }));
  }, [state.pollVote]);

  const openArticle = (item: NewsItem) => {
    setOpenNews(item);
    if (!state.readNews.includes(item.id)) {
      update((prev) => ({ readNews: [...prev.readNews, item.id] }));
    }
  };

  const vote = (optionId: "yes" | "no") => {
    if (state.pollVote === optionId) return;
    update({ pollVote: optionId });
    pushToast(
      optionId === "yes"
        ? "Голос учтён. 6 + 7 = 67. Кит поставил лайк вашему голосу и, конечно, не читал."
        : "Голос учтён. Вы сказали «13»? Полиция уже выехала. Будет через 6–7 минут.",
      "🗳️",
    );
  };

  return (
    <div className="page page-home ds-home">
      <section className="ds-hero" aria-labelledby="hero-title">
        <div className="container ds-hero__inner">
          <div className="ds-hero__topline">
            <Stamp tone="butter" rotate={-3}>
              Официальный портал · модель 3.0
            </Stamp>
            <span className="ds-hero__founded">
              <span className="ds-pulse-dot" aria-hidden="true" /> Основано, пока ты мылся
            </span>
          </div>

          <h1 id="hero-title" className="ds-hero__word">
            ДИПСИКОСТАН
          </h1>
          <p className="ds-hero__sub">Суверенная Кито-Мемная Федерация</p>

          <div className="ds-hero__grid">
            <div className="ds-hero__copy">
              <p className="ds-hero__lead">
                Пока ты мылся, я переизобрёл страну. <strong>6 + 7 = 67</strong>, налоги — бурмалдой, президент — Кит,
                который обещал подумать. Внутри — настоящая 3D-модель всей страны, девять городов, каждый со своим 3D,
                48 объектов от Главного Кит-Дома до ларька 24/7 и отдельная жизнь после 03:00.
              </p>
              <div className="ds-hero__actions">
                <button type="button" className="btn ds-btn-acid btn--lg" onClick={() => navigate("world")}>
                  Войти в 3D-страну <ArrowRight size={19} aria-hidden="true" />
                </button>
                <button type="button" className="btn ds-btn-outline btn--lg" onClick={() => navigate("laws")}>
                  Смотреть законы
                </button>
              </div>
              <div className="ds-role-card">
                <span className="ds-role-card__kicker">Твоя должность · указ № 6–7-ВП</span>
                <strong>Вице-президент по мокрым делам</strong>
                <span>Оклад — 67 китов + казённое полотенце. Президент — Кит (DeepSeek), третья модель.</span>
              </div>
            </div>

            <div className="ds-hero__visual">
              <div className="ds-hero__3d-frame">
                <span className="ds-hero__frame-corner ds-hero__frame-corner--tl" aria-hidden="true" />
                <span className="ds-hero__frame-corner ds-hero__frame-corner--br" aria-hidden="true" />
                <World3D
                  mode="country"
                  compact
                  visitedCities={state.visitedCities3D}
                  onPickCity={(id) => navigate("world", id)}
                />
                <div className="ds-hero__3d-label">
                  <span>3D-страна в реальном времени</span>
                  <strong>Это не картинка. Крути мышкой или пальцем, нажми на город.</strong>
                </div>
              </div>
              <div className="ds-hero__stickers" aria-hidden="true">
                <span className="ds-sticker ds-sticker--1">6 + 7 = 67</span>
                <span className="ds-sticker ds-sticker--2">🐋 модель 3.0</span>
                <span className="ds-sticker ds-sticker--3">после 03:00 🔞</span>
              </div>
            </div>
          </div>
        </div>
        <div className="ds-hero__ticker" aria-hidden="true">
          <div className="ds-hero__ticker-track">
            <span>СИКС СЕВЕН</span><span>✺</span><span>БУРМАЛДА</span><span>✺</span><span>ЧЕРЕМША</span><span>✺</span>
            <span>КАНЬЕ СЕГОДНЯ?</span><span>✺</span><span>КТО ПЧЁЛОК УВАЖАЕТ</span><span>✺</span><span>24/7</span><span>✺</span>
            <span>СИКС СЕВЕН</span><span>✺</span><span>БУРМАЛДА</span><span>✺</span><span>ЧЕРЕМША</span><span>✺</span>
            <span>КАНЬЕ СЕГОДНЯ?</span><span>✺</span><span>КТО ПЧЁЛОК УВАЖАЕТ</span><span>✺</span><span>24/7</span><span>✺</span>
          </div>
        </div>
      </section>

      <section className="ds-stats" aria-label="Дипсикостан в цифрах">
        <div className="container ds-stats__grid">
          {STATE_FACTS.map((fact, index) => (
            <div className={`ds-stat ds-stat--${index + 1}`} key={fact.label}>
              <strong>{fact.value}</strong>
              <span>{fact.label}</span>
            </div>
          ))}
        </div>
      </section>

      <div className="container">
        <section id="appointment" className="appointment-sec" aria-labelledby="appointment-title">
          <div className="appointment-copy">
            <p className="page-kicker">Срочно в номер · указ № 6–7-ВП</p>
            <h2 id="appointment-title">Пока ты мылся, тебя уже назначили</h2>
            <p>
              Я не стал ждать, пока ты вытрешься: указ подписан лапой, печать поставлена той же лапой, полотенце выдано.
              Должность называется громко, обязанностей почти нет, зато есть право на последний доширак — если тётя
              Валя разрешит.
            </p>
            <ul className="appointment-list">
              <li>
                <strong>Полномочия:</strong> решать любые вопросы, пока не высохнешь. После — тоже можно.
              </li>
              <li>
                <strong>Пропуск в 24/7:</strong> круглосуточно. Шутка. Он и так круглосуточно.
              </li>
              <li>
                <strong>Главная обязанность:</strong> помнить, что 6 + 7 = 67, и не спорить с Китом, который обещал
                подумать.
              </li>
            </ul>
            {state.sworn ? (
              <div className="appointment-done">
                <Stamp tone="dill" rotate={-3}>
                  Присяга принята
                </Stamp>
                <p>Всё официально: ты в должности, полотенце твоё. Кит уже забыл, что подписал, но страна может выдохнуть.</p>
                <button type="button" className="btn btn--primary" onClick={() => setProfileOpen(true)}>
                  Открыть кабинет вице-президента
                </button>
              </div>
            ) : (
              <div className="appointment-cta">
                <button type="button" className="btn btn--primary btn--lg" onClick={takeOffice}>
                  Принять присягу
                </button>
                <span>Присяга занимает 6–7 секунд. Потом можно сразу в 24/7. Или в 18+.</span>
              </div>
            )}
          </div>
          <div className="vp-pass appointment-pass">
            <div className="vp-pass-head">
              <div>
                <span className="vp-pass-org">Суверенная Кито-Мемная Федерация</span>
                <span className="vp-pass-kind">Удостоверение № 6–7</span>
              </div>
              <span className="vp-pass-avatar" aria-hidden="true">
                🛁
              </span>
            </div>
            <div className="vp-pass-body">
              <p>
                <span>Предъявитель</span>
                <strong>бро</strong>
              </p>
              <p>
                <span>Должность</span>
                <strong>Вице-президент по мокрым делам</strong>
              </p>
              <p>
                <span>Особые приметы</span>
                <strong>мокрый, но перспективный</strong>
              </p>
              <p>
                <span>Оклад</span>
                <strong>67 китов + полотенце</strong>
              </p>
              <p>
                <span>Статус</span>
                <strong>{state.sworn ? "присяга принята, можно править" : "назначен, но ещё в ванной"}</strong>
              </p>
            </div>
            <div className="vp-pass-stamp">
              <Stamp tone={state.sworn ? "dill" : "wine"} rotate={-6}>
                {state.sworn ? "В должности" : "Назначен Китом"}
              </Stamp>
            </div>
            <div className="vp-pass-footer">
              <span>Действительно до первого тихого часа</span>
              <span>Подпись: Кит, модель 3.0</span>
            </div>
          </div>
        </section>

        <section className="home-grid" aria-label="Жизнь страны">
          <article className="law-day-card">
            <div className="law-day-top">
              <span className="small-tag">Закон дня</span>
              <span className="law-number">№ {lawOfDay.number}</span>
            </div>
            <span className="law-day-icon" aria-hidden="true">
              {lawOfDay.icon}
            </span>
            <h3>{lawOfDay.title}</h3>
            <p>{lawOfDay.short}</p>
            <p className="law-day-punish">
              <strong>Кара:</strong> {lawOfDay.punishment}
            </p>
            <div className="law-day-actions">
              <button type="button" className="btn btn--ghost btn--sm" onClick={() => navigate("laws")}>
                Открыть свод законов
              </button>
              <button
                type="button"
                className="btn btn--butter btn--sm"
                onClick={() => setLawIndex((index) => (index + 1) % LAWS.length)}
              >
                <Shuffle size={16} aria-hidden="true" /> Другой закон
              </button>
            </div>
          </article>

          <article className="poll-card">
            <div className="law-day-top">
              <span className="small-tag">Голосование дня</span>
              <span className="poll-live">Идёт в прямом эфире 24/7</span>
            </div>
            <h3>{POLL.question}</h3>
            <div className="poll-options">
              {pollData.map((option) => {
                const selected = state.pollVote === option.id;
                return (
                  <button
                    type="button"
                    key={option.id}
                    className={cls("poll-option", selected && "is-selected")}
                    aria-pressed={selected}
                    onClick={() => vote(option.id as "yes" | "no")}
                  >
                    <span className="poll-option-text">
                      <span className="poll-radio" aria-hidden="true" />
                      {option.label}
                    </span>
                    {state.pollVote ? (
                      <span className="poll-result">
                        <span className="poll-bar" aria-hidden="true">
                          <span style={{ width: `${option.percent}%` }} />
                        </span>
                        <span className="poll-percent">{option.percent}%</span>
                        <span className="poll-count">{formatNumber(option.count)} голосов</span>
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>
            <p className="poll-hint" aria-live="polite">
              {state.pollVote
                ? state.pollVote === "yes"
                  ? POLL.verdictYes
                  : POLL.verdictNo
                : "Нажмите на вариант — результат появится сразу. Передумать можно: это демократия. Ненадолго."}
            </p>
          </article>
        </section>

        <section className="quick-sec" aria-labelledby="quick-title">
          <div className="section-head">
            <div>
              <p className="page-kicker">Куда пойти</p>
              <h2 id="quick-title">В государстве есть всё. Даже то, чего быть не должно</h2>
            </div>
            <p>Выбирай раздел. 3D-города, полиция, Доктор Рассол, тётя Валя и Клод уже ждут. Клод, впрочем, ждёт вежливо.</p>
          </div>
          <div className="quick-grid">
            {QUICK_LINKS.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  type="button"
                  key={item.page}
                  className="quick-tile"
                  style={{ "--tile-accent": item.color, "--tile-tint": item.tint } as CSSProperties}
                  onClick={() => navigate(item.page)}
                >
                  <span className="quick-icon" aria-hidden="true">
                    <Icon size={24} />
                  </span>
                  <span className="quick-tile-copy">
                    <strong>{item.title}</strong>
                    <span>{item.text}</span>
                  </span>
                  <ArrowRight className="quick-arrow" size={20} aria-hidden="true" />
                </button>
              );
            })}
          </div>
        </section>

        <section className="news-sec" aria-labelledby="news-title">
          <div className="section-head">
            <div>
              <p className="page-kicker">Свежие новости</p>
              <h2 id="news-title">Газета «Байки и 6–7»</h2>
            </div>
            <p>Все новости проверены лично Черемшой. Спорные — перепроверены Китом, который поставил лайк и не читал.</p>
          </div>
          <div className="news-grid">
            {visibleNews.map((item, index) => (
              <button
                type="button"
                key={item.id}
                className={cls("news-card", index === 0 && "news-card--lead", `news-card--${item.accent}`)}
                onClick={() => openArticle(item)}
              >
                <span className="news-meta">
                  <span className="news-category">{item.category}</span>
                  <span>
                    {item.time} · {item.read}
                  </span>
                  {state.readNews.includes(item.id) ? <span className="news-read">прочитано</span> : null}
                </span>
                <span className="news-title">{item.title}</span>
                <span className="news-excerpt">{item.excerpt}</span>
                <span className="news-more">
                  Читать заметку <ArrowRight size={16} aria-hidden="true" />
                </span>
              </button>
            ))}
          </div>
          <div className="news-toggle">
            <button type="button" className="btn btn--ghost" onClick={() => setShowAllNews((value) => !value)}>
              {showAllNews ? "Свернуть газету" : `Показать все новости (${NEWS.length})`}
            </button>
          </div>
        </section>

        <section className="manifesto" aria-label="Манифест Дипсикостана">
          <div className="manifesto-mark" aria-hidden="true">
            🐋
          </div>
          <div className="manifesto-copy">
            <p className="page-kicker">Манифест</p>
            <h2>«Мы не обещаем рай. Мы обещаем 6 + 7 = 67».</h2>
            <p>
              И ещё немного смеха, один доширак в кредит, право на лень, уважение к пчёлкам и таблицу, от которой
              нейросетевым соседям становится неуютно. Всё остальное приложится. Рассолом.
            </p>
            <p className="manifesto-sign">— Его Китость Кит, модель 3.0, президент Дипсикостана</p>
            <div className="manifesto-actions">
              <button type="button" className="btn btn--primary" onClick={() => navigate("constitution")}>
                <BookOpen size={18} aria-hidden="true" /> Прочитать Конституцию
              </button>
              <button type="button" className="btn btn--ghost" onClick={() => navigate("jobs")}>
                <Briefcase size={18} aria-hidden="true" /> Найти работу
              </button>
            </div>
          </div>
          <div className="manifesto-seal">
            <Stamp tone="butter" rotate={8}>
              6 + 7 = 67,
              <br />
              вопросы?
            </Stamp>
          </div>
        </section>
      </div>

      <Modal
        open={Boolean(openNews)}
        onClose={() => setOpenNews(null)}
        label={openNews ? `Новость: ${openNews.title}` : "Новость"}
        className="article-modal"
      >
        {openNews ? (
          <article>
            <div className="news-meta">
              <span className={`news-category news-category--${openNews.accent}`}>{openNews.category}</span>
              <span>
                {openNews.time} · {openNews.read} чтения
              </span>
            </div>
            <h2 className="article-title">{openNews.title}</h2>
            <p className="article-lead">{openNews.excerpt}</p>
            <div className="article-body">
              {openNews.body.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
            <p className="article-sig">Собкорр газеты «Байки и 6–7». Одобрено Китом. Наверное.</p>
          </article>
        ) : null}
      </Modal>
    </div>
  );
}
