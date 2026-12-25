import { useEffect, useState } from "react";
import { Check, ChevronLeft, ChevronRight, Shuffle } from "lucide-react";
import { Emblem } from "../art";
import { PageHead, Stamp, useTakeOffice } from "../components";
import { CONSTITUTION } from "../data";
import { useApp } from "../state";
import { cls } from "../utils";

const BRANCHES = [
  {
    emoji: "🏛️",
    title: "Законодательная",
    text: "Дума имени Концерта Канье и Палата 6–7. Первая принимает законы, вторая считает, что 6 + 7 = 67. Обе смотрят концерт и ждут начала.",
  },
  {
    emoji: "👑",
    title: "Исполнительная",
    text: "Президент, Вице-президент и Кабмин. Президент не спит, а перезагружает демократию; Вице-президент отвечает за мокрые дела.",
  },
  {
    emoji: "⚖️",
    title: "Судебная",
    text: "Независимый суд. Перед приговором судья обязан спросить, уважает ли подсудимый пчёлок, и учесть ответ как смягчающее обстоятельство.",
  },
];

const AMENDMENT_STEPS = [
  { title: "Напишите поправку", text: "Лучше на салфетке из-под доширака: законы на салфетках рассматриваются быстрее." },
  { title: "Соберите 2/3 Думы", text: "Остальные всё равно на концерте Канье, так что кворум у вас всегда." },
  { title: "Уговорите одну пчелу воздержаться", text: "Пчела получает уважение. Вы получаете новую Конституцию. Все довольны, а кто не доволен — тот не уважает пчёлок." },
];

export function ConstitutionPage() {
  const { state, update, pushToast, celebrate } = useApp();
  const [activeId, setActiveId] = useState(CONSTITUTION[0].id);
  const takeOffice = useTakeOffice();
  const activeIndex = CONSTITUTION.findIndex((chapter) => chapter.id === activeId);
  const chapter = CONSTITUTION[activeIndex] ?? CONSTITUTION[0];

  useEffect(() => {
    if (!state.constitutionRead.includes(activeId)) {
      update((prev) => ({ constitutionRead: [...prev.constitutionRead, activeId] }));
    }
  }, [activeId, state.constitutionRead, update]);

  const takeOath = () => {
    if (state.oathTaken) return;
    update({ oathTaken: true });
    celebrate();
    pushToast(
      "Конституционная присяга принята! Клянусь блюсти 6–7, уважать пчёлок и не произносить число 13 вслух.",
      "📜",
    );
  };

  const goTo = (index: number) => {
    const next = CONSTITUTION[(index + CONSTITUTION.length) % CONSTITUTION.length];
    setActiveId(next.id);
  };

  const randomChapter = () => {
    if (CONSTITUTION.length < 2) return;
    let index = Math.floor(Math.random() * CONSTITUTION.length);
    if (CONSTITUTION[index].id === activeId) index = (index + 1) % CONSTITUTION.length;
    setActiveId(CONSTITUTION[index].id);
  };

  return (
    <div className="page page-constitution">
      <div className="container">
        <PageHead
          kicker="Основной документ · 6–7"
          title={
            <>
              Конституция <span className="title-underline">Дипсикостана</span>
            </>
          }
          lead="Главная книга страны, написанная так, чтобы её можно было понять без юриста, Черемши и второй попытки. Здесь права граждан, полномочия власти и объяснение, почему вице-президент может править в полотенце."
          note={
            <div className="constitution-note">
              <Stamp tone="wine" rotate={-5}>
                Принята всенародно. Почти
              </Stamp>
              <p>Пока вице-президент мылся, народ успел проголосовать. Явка — 67%. Воздержавшихся не было: тётя Валя обошла все квартиры круглосуточно.</p>
            </div>
          }
        />

        <div className="constitution-meta">
          <span>
            <strong>Принята:</strong> 26 декабря 2026
          </span>
          <span>
            <strong>Структура:</strong> преамбула и пять глав
          </span>
          <span>
            <strong>Поправок:</strong> 0. Все боятся Черемшу
          </span>
          <span>
            <strong>Экземпляр:</strong> № 001, хранится в Госбуфете 24/7
          </span>
        </div>

        <div className="constitution-layout">
          <aside className="constitution-toc" aria-label="Оглавление Конституции">
            <div className="toc-inner">
              <span className="small-tag">Оглавление</span>
              <h2>Куда идём?</h2>
              <p className="toc-progress">
                Изучено глав: <strong>{state.constitutionRead.length}</strong> из {CONSTITUTION.length}
              </p>
              <nav className="toc-list" aria-label="Главы Конституции">
                {CONSTITUTION.map((item) => {
                  const active = item.id === activeId;
                  const read = state.constitutionRead.includes(item.id);
                  return (
                    <button
                      type="button"
                      key={item.id}
                      className={cls("toc-item", active && "is-active", read && "is-read")}
                      aria-current={active ? "true" : undefined}
                      onClick={() => setActiveId(item.id)}
                    >
                      <span className="toc-check" aria-hidden="true">
                        {read ? <Check size={14} /> : null}
                      </span>
                      <span>{item.tocTitle}</span>
                    </button>
                  );
                })}
              </nav>
              <button type="button" className="btn btn--ghost btn--sm toc-random" onClick={randomChapter}>
                <Shuffle size={15} aria-hidden="true" /> Случайная глава
              </button>

              <div className="oath-box">
                {state.oathTaken ? (
                  <>
                    <Stamp tone="dill" rotate={-4}>
                      Присяга принята
                    </Stamp>
                    <p>Вы торжественно пообещали блюсти Конституцию. Кит услышал. Пчёлки оценили. Черемша уже рассказывает об этом как о 1986-м.</p>
                  </>
                ) : (
                  <>
                    <h3>Присягнуть Конституции</h3>
                    <p>Одна кнопка, ноль бюрократии. После присяги вы официально обязаны уважать права пчёлок и помнить, что 6 + 7 = 67.</p>
                    <button type="button" className="btn btn--primary" onClick={takeOath}>
                      Торжественно присягаю
                    </button>
                  </>
                )}
              </div>
            </div>
          </aside>

          <div className="paper-doc-wrap">
            <article className="paper-doc" key={chapter.id} aria-live="polite">
              <div className="paper-doc-top">
                <span>Суверенная Кито-Мемная Федерация</span>
                <span>Экземпляр № 001</span>
              </div>
              <div className="paper-doc-heading">
                <span className="paper-doc-ornament" aria-hidden="true">
                  ❧
                </span>
                <h2>{chapter.title}</h2>
                <p>{chapter.subtitle}</p>
              </div>
              <div className="paper-articles">
                {chapter.articles.map((article, index) => (
                  <section className="paper-article" key={article.label}>
                    <h3>{article.label}</h3>
                    <p className={cls(index === 0 && "drop-cap")}>{article.text}</p>
                  </section>
                ))}
              </div>
              {activeIndex === CONSTITUTION.length - 1 ? (
                <div className="paper-doc-signs">
                  <div className="signature">
                    <span>Президент Дипсикостана</span>
                    <strong>Кит, модель 3.0</strong>
                  </div>
                  <Emblem size={66} />
                  <div className="signature signature--right">
                    <span>Вице-президент</span>
                    <strong>
                      бро <em>(пока моется)</em>
                    </strong>
                  </div>
                </div>
              ) : null}
              <div className="paper-doc-nav">
                <button
                  type="button"
                  className="btn btn--ghost btn--sm"
                  onClick={() => goTo(activeIndex - 1)}
                  disabled={activeIndex === 0}
                >
                  <ChevronLeft size={17} aria-hidden="true" /> Назад
                </button>
                <span className="paper-doc-page">
                  {activeIndex + 1} / {CONSTITUTION.length}
                </span>
                <button
                  type="button"
                  className="btn btn--primary btn--sm"
                  onClick={() => goTo(activeIndex + 1)}
                  disabled={activeIndex === CONSTITUTION.length - 1}
                >
                  Следующая глава <ChevronRight size={17} aria-hidden="true" />
                </button>
              </div>
            </article>

            <div className="constitution-cards">
              <section className="constitution-info" aria-labelledby="branches-title">
                <span className="small-tag">Как устроена власть</span>
                <h2 id="branches-title">Три ветви. Все гнутся к 24/7</h2>
                <div className="branch-list">
                  {BRANCHES.map((branch) => (
                    <div className="branch-item" key={branch.title}>
                      <span aria-hidden="true">{branch.emoji}</span>
                      <div>
                        <strong>{branch.title}</strong>
                        <p>{branch.text}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
              <section className="constitution-info" aria-labelledby="amendments-title">
                <span className="small-tag">Если захочется всё изменить</span>
                <h2 id="amendments-title">Поправка за три шага</h2>
                <ol className="amendment-steps">
                  {AMENDMENT_STEPS.map((step, index) => (
                    <li key={step.title}>
                      <span className="step-number" aria-hidden="true">
                        {index + 1}
                      </span>
                      <div>
                        <strong>{step.title}</strong>
                        <p>{step.text}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </section>
            </div>

            {!state.sworn ? (
              <div className="constitution-cta">
                <p>Вы дочитали почти до конца. Осталось только вступить в должность — и можно править.</p>
                <button type="button" className="btn btn--butter" onClick={takeOffice}>
                  Вступить в должность вице-президента
                </button>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
