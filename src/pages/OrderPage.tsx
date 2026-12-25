import { useState, type FormEvent } from "react";
import { RotateCcw, Search } from "lucide-react";
import { Avatar, Modal, PageHead, Stamp } from "../components";
import { CHECK_CASES, INCIDENTS, INMATES, type Inmate } from "../data";
import { useApp } from "../state";
import { cls, pickOne, shuffled } from "../utils";

function randomIncidents(previous: typeof INCIDENTS): typeof INCIDENTS {
  let next = shuffled(INCIDENTS).slice(0, 3);
  for (let attempt = 0; attempt < 4; attempt++) {
    if (next.map((item) => item.time).join("|") !== previous.map((item) => item.time).join("|")) break;
    next = shuffled(INCIDENTS).slice(0, 3);
  }
  return next;
}

export function OrderPage() {
  const { state, update, pushToast, celebrate } = useApp();
  const [nameInput, setNameInput] = useState("");
  const [nameError, setNameError] = useState("");
  const [incidents, setIncidents] = useState(() => INCIDENTS.slice(0, 3));
  const [selectedInmateId, setSelectedInmateId] = useState<string | null>(null);
  const selectedInmate = INMATES.find((inmate) => inmate.id === selectedInmateId) ?? null;
  const lastCase = state.lastCheck ? CHECK_CASES[state.lastCheck.caseIndex] : null;

  const runCheck = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const name = nameInput.trim();
    if (!name) {
      setNameError("Без имени не проверим. Мы же не Клод — угадывать не будем.");
      return;
    }
    if (name.length < 2) {
      setNameError("Слишком короткое имя. Даже у кота-сервера их два: «Мяу-Терминал» и «кис-кис».");
      return;
    }
    let caseIndex = Math.floor(Math.random() * CHECK_CASES.length);
    if (CHECK_CASES.length > 1 && state.lastCheck?.caseIndex === caseIndex) {
      caseIndex = (caseIndex + 1) % CHECK_CASES.length;
    }
    const sequence = state.checksDone + 1;
    update((prev) => ({
      checksDone: sequence,
      lastCheck: {
        name,
        caseIndex,
        caseNumber: `№ ${1040 + sequence}-П`,
        createdAt: Date.now(),
      },
    }));
    setNameError("");
    pushToast(
      sequence === 1
        ? "Проверка окончена. Вы свободны. Наверное."
        : "Проверка окончена. Полиция уже знает о вас больше, чем вы сами.",
      "🚨",
    );
  };

  const pardon = (inmate: Inmate) => {
    if (state.pardoned.includes(inmate.id)) return;
    update((prev) => ({ pardoned: [...prev.pardoned, inmate.id] }));
    if (state.pardoned.length === 0) celebrate();
    pushToast(`Помилование подписано. ${inmate.pardonText}`, "🕊️");
  };

  const refreshIncidents = () => {
    setIncidents((previous) => randomIncidents(previous));
    pushToast("Сводка обновлена. Новости те же, но это уже другие происшествия.", "🗞️");
  };

  return (
    <div className="page page-order">
      <div className="container">
        <PageHead
          kicker="Правопорядок 6–7 и тюрьма «Бурмалда»"
          title={
            <>
              Порядок есть. <span className="title-underline">Справедливость — по возможности</span>
            </>
          }
          lead="Уровень преступности — 0%. Уровень раскрываемости — 67%. Объяснить это невозможно, поэтому мы не просим. Проверьте любого гражданина, обновите сводку происшествий и загляните в тюрьму «Бурмалда»: там сидят те, кто не уважает пчёлок, рисует лишние пальцы или произнёс 13 вслух."
          note={
            <div className="order-note">
              <Stamp tone="tomato" rotate={-5}>
                Всё под контролем. Почти
              </Stamp>
              <div className="order-note-stats">
                <p>
                  <strong>67%</strong>
                  <span>раскрываемость</span>
                </p>
                <p>
                  <strong>0%</strong>
                  <span>преступность</span>
                </p>
                <p>
                  <strong>{state.pardoned.length}</strong>
                  <span>помилований</span>
                </p>
              </div>
              <p>Все происшествия расследуются. Некоторые — дважды. Виновные уже пьют рассол под присмотром.</p>
            </div>
          }
        />

        <section className="police-banner" aria-label="Полиция Дипсикостана">
          <Avatar emoji="👮" bg="#F6C453" size="lg" />
          <div className="police-copy">
            <span className="small-tag">Полиция 6–7</span>
            <h2>Генерал Патрулькин</h2>
            <p>«У нас все под колпаком. Колпак — от кофе 24/7». Личный транспорт — патрульная пчела на колёсах. Задерживает нарушителей до выяснения, кто они вообще.</p>
          </div>
          <div className="police-hotline">
            <span>Телефон доверия</span>
            <strong>6–7</strong>
            <button
              type="button"
              className="btn btn--butter btn--sm"
              onClick={() =>
                pushToast(
                  "Телефон доверия: 6–7. Оператор — пчела. Она жужжит, но вы поймёте: «Уважайте пчёлок».",
                  "📞",
                )
              }
            >
              Позвонить в полицию
            </button>
          </div>
        </section>

        <div className="order-grid">
          <section className="check-card" aria-labelledby="check-title">
            <div className="check-head">
              <span className="check-emoji" aria-hidden="true">
                🔎
              </span>
              <div>
                <span className="small-tag">Проверка на благонадёжность</span>
                <h2 id="check-title">Проверить гражданина</h2>
              </div>
            </div>
            <p className="check-intro">
              Введите имя, фамилию или ник. Полиция уже достала дело. Дела у нас короткие, зато формулировки длинные.
            </p>
            <form className="check-form" onSubmit={runCheck} noValidate>
              <label htmlFor="citizen-name">Имя проверяемого</label>
              <div className="check-input-row">
                <input
                  id="citizen-name"
                  type="text"
                  value={nameInput}
                  maxLength={60}
                  onChange={(event) => {
                    setNameInput(event.target.value);
                    if (nameError) setNameError("");
                  }}
                  placeholder="Например: бро"
                  aria-invalid={Boolean(nameError)}
                  aria-describedby={nameError ? "citizen-name-error" : undefined}
                />
                <button type="submit" className="btn btn--primary">
                  <Search size={18} aria-hidden="true" /> Проверить
                </button>
              </div>
              {nameError ? (
                <p className="form-error" id="citizen-name-error" role="alert">
                  {nameError}
                </p>
              ) : null}
            </form>

            {state.lastCheck && lastCase ? (
              <div className="check-result" role="status" aria-live="polite">
                <div className="check-result-top">
                  <div>
                    <span>Протокол проверки</span>
                    <strong>Дело {state.lastCheck.caseNumber}</strong>
                  </div>
                  <Stamp tone="tomato" rotate={5}>
                    {lastCase.stamp}
                  </Stamp>
                </div>
                <h3>Проверяемый: {state.lastCheck.name}</h3>
                <dl className="check-result-facts">
                  <div>
                    <dt>Подозрение</dt>
                    <dd>{lastCase.charge}</dd>
                  </div>
                  <div>
                    <dt>Статья</dt>
                    <dd>{lastCase.article}</dd>
                  </div>
                  <div>
                    <dt>Решение</dt>
                    <dd>{lastCase.decision}</dd>
                  </div>
                </dl>
                <p className="check-result-sign">Проверку провёл лично Генерал Патрулькин. Вы свободны. Наверное.</p>
              </div>
            ) : (
              <div className="check-empty">
                <span aria-hidden="true">🕵️</span>
                <p>
                  Пока никто не проверен. Введите имя — и узнаете, что вы (или ваш знакомый) натворили с бурмалдой,
                  носками или тринадцатью рублями.
                </p>
              </div>
            )}
          </section>

          <section className="incidents-card" aria-labelledby="incidents-title">
            <div className="incidents-head">
              <div>
                <span className="small-tag">Сводка происшествий</span>
                <h2 id="incidents-title">Что случилось в стране</h2>
              </div>
              <button type="button" className="btn btn--ghost btn--sm" onClick={refreshIncidents}>
                <RotateCcw size={16} aria-hidden="true" /> Обновить
              </button>
            </div>
            <ul className="incidents-list">
              {incidents.map((incident) => (
                <li key={`${incident.time}-${incident.text}`}>
                  <time>{incident.time}</time>
                  <p>{incident.text}</p>
                </li>
              ))}
            </ul>
            <p className="incidents-foot">
              Сводка составлена дежурным по 24/7. Все совпадения с реальностью — плановые.
            </p>
          </section>
        </div>

        <section className="prison-sec" aria-labelledby="prison-title">
          <div className="prison-head">
            <div>
              <span className="small-tag small-tag--light">Исправительное учреждение</span>
              <h2 id="prison-title">Тюрьма «Бурмалда»</h2>
              <p>
                Режим строгий. Кормят три раза в день, но без рассола. Срок — до выяснения. Нажмите на карточку, чтобы
                открыть дело и решить судьбу заключённого. Помилование — это как 6 + 7: приятно, но не всем понятно.
              </p>
            </div>
            <div className="prison-stats">
              <span>
                <strong>{INMATES.length}</strong>
                заключённых
              </span>
              <span>
                <strong>{state.pardoned.length}</strong>
                помиловано вами
              </span>
            </div>
          </div>
          <div className="inmate-grid">
            {INMATES.map((inmate) => {
              const isPardoned = state.pardoned.includes(inmate.id);
              return (
                <button
                  type="button"
                  key={inmate.id}
                  className={cls("inmate-card", isPardoned && "is-pardoned")}
                  onClick={() => setSelectedInmateId(inmate.id)}
                  aria-label={`${isPardoned ? "Дело закрыто" : "Открыть дело"}: ${inmate.name}`}
                >
                  <span className="mugshot" aria-hidden="true">
                    <span className="mugshot-lines" />
                    <span className="mugshot-number">№ {inmate.id.length * 137}</span>
                    <span className="mugshot-emoji">{inmate.emoji}</span>
                    {isPardoned ? <span className="mugshot-pardoned">🕊️</span> : null}
                  </span>
                  <span className="inmate-name">{inmate.name}</span>
                  <span className="inmate-article">{inmate.article}</span>
                  <span className="inmate-term">{inmate.term}</span>
                  <span className="inmate-status">{isPardoned ? "Помилован(а). Дело закрыто." : inmate.status}</span>
                  <span className="inmate-more">
                    {isPardoned ? "Дело закрыто" : "Открыть дело"} <span aria-hidden="true">→</span>
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      </div>

      <Modal
        open={Boolean(selectedInmate)}
        onClose={() => setSelectedInmateId(null)}
        label={selectedInmate ? `Уголовное дело: ${selectedInmate.name}` : "Уголовное дело"}
        className="inmate-modal"
      >
        {selectedInmate ? (
          <InmateCase
            inmate={selectedInmate}
            isPardoned={state.pardoned.includes(selectedInmate.id)}
            onPardon={() => pardon(selectedInmate)}
          />
        ) : null}
      </Modal>
    </div>
  );
}

function InmateCase({
  inmate,
  isPardoned,
  onPardon,
}: {
  inmate: Inmate;
  isPardoned: boolean;
  onPardon: () => void;
}) {
  return (
    <>
      <div className="inmate-modal-head">
        <div className="mugshot mugshot--modal" aria-hidden="true">
          <span className="mugshot-lines" />
          <span className="mugshot-number">№ {inmate.id.length * 137}</span>
          <span className="mugshot-emoji">{inmate.emoji}</span>
          {isPardoned ? <span className="mugshot-pardoned">🕊️</span> : null}
        </div>
        <div>
          <span className="small-tag">Уголовное дело</span>
          <h2>{inmate.name}</h2>
          <p className="inmate-modal-article">{inmate.article}</p>
        </div>
      </div>
      <div className="case-grid">
        <div>
          <span>Обвинение</span>
          <p>{inmate.charge}</p>
        </div>
        <div>
          <span>Срок</span>
          <p>{inmate.term}</p>
        </div>
      </div>
      <p className="modal-text">{inmate.caseText}</p>
      <blockquote className="quote-card">
        <span className="quote-caption">Статус заключённого</span>«{inmate.status}»
      </blockquote>
      {isPardoned ? (
        <div className="pardon-done">
          <Stamp tone="dill" rotate={-4}>
            Помилован(а)
          </Stamp>
          <p>{inmate.pardonText}</p>
        </div>
      ) : (
        <div className="pardon-box">
          <p>
            У вас есть право помиловать. У вас также есть право не помиловать. И есть право на доширак после заседания —
            независимо от решения. Только кредит всё равно ваш.
          </p>
          <button type="button" className="btn btn--primary" onClick={onPardon}>
            <span aria-hidden="true">🕊️</span> Помиловать
          </button>
        </div>
      )}
    </>
  );
}
