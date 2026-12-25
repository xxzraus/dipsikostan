import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowRight, Swords } from "lucide-react";
import { Modal, PageHead, Stamp } from "../components";
import { LEADERBOARD, RIVALS, type Rival } from "../data";
import { useApp } from "../state";
import { cls } from "../utils";

type DuelPhase = "question" | "rival" | "ours" | "final";
const OUR_SCORE = LEADERBOARD.find((row) => row.ours)?.score ?? 677;

function DuelModal({ rival, onClose }: { rival: Rival | null; onClose: () => void }) {
  const { state, update, pushToast } = useApp();
  const [roundIndex, setRoundIndex] = useState(0);
  const [phase, setPhase] = useState<DuelPhase>("question");
  const bodyRef = useRef<HTMLDivElement>(null);
  const rivalId = rival?.id ?? null;

  useEffect(() => {
    setRoundIndex(0);
    setPhase("question");
  }, [rivalId]);

  useEffect(() => {
    if (phase !== "final" || !rival) return;
    if (state.duelsWon.includes(rival.id)) return;
    update((prev) => ({ duelsWon: [...prev.duelsWon, rival.id] }));
    pushToast(`Дуэль выиграна! ${rival.finalVerdict}`, "🏆");
  }, [phase, rival, state.duelsWon, update, pushToast]);

  useEffect(() => {
    if (!rival) return;
    const modal = bodyRef.current?.closest(".modal") as HTMLElement | null;
    if (!modal) return;
    const timer = window.setTimeout(() => {
      if (phase === "question" || phase === "final") {
        modal.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        modal.scrollTo({ top: modal.scrollHeight, behavior: "smooth" });
      }
    }, 60);
    return () => window.clearTimeout(timer);
  }, [phase, roundIndex, rival]);

  if (!rival) {
    return (
      <Modal open={false} onClose={onClose} label="Нейросетевая дуэль">
        {null}
      </Modal>
    );
  }

  const current = rival.rounds[Math.min(roundIndex, rival.rounds.length - 1)];
  const lastRound = roundIndex >= rival.rounds.length - 1;
  const ourRoundScore = roundIndex + (phase === "ours" || phase === "final" ? 1 : 0);
  const displayScore = phase === "final" ? OUR_SCORE : ourRoundScore;
  const rivalPoints = phase === "final" ? rival.score : 0;

  return (
    <Modal open={Boolean(rival)} onClose={onClose} label={`Нейросетевая дуэль: Дипсикостан против ${rival.name}`} className="duel-modal">
      <div className="duel" ref={bodyRef}>
        <div className="duel-head">
          <div>
            <span className="small-tag">Нейросетевая дуэль · три раунда</span>
            <h2>
              Дипсикостан <span className="duel-vs">против</span> {rival.name}
            </h2>
          </div>
          <div className="duel-scoreboard" aria-label={`Счёт: Дипсикостан ${displayScore}, ${rival.name} ${rivalPoints}`}>
            <span>Дипсикостан</span>
            <strong>
              {displayScore}<small> : {rivalPoints}</small>
            </strong>
            <span>{rival.name}</span>
          </div>
        </div>

        <div className="duel-progress" aria-hidden="true">
          {rival.rounds.map((_, index) => {
            const won = phase === "final" || index < roundIndex || (index === roundIndex && phase === "ours");
            const active = index === roundIndex && phase !== "final" && phase !== "ours";
            return <span key={index} className={cls(won && "is-won", active && "is-active")} />;
          })}
        </div>

        {phase !== "final" ? (
          <>
            <div className="duel-stage" aria-live="polite">
              <div className="duel-round-label">
                Раунд {roundIndex + 1} из {rival.rounds.length}
              </div>
              <div className="duel-question">
                <span>Вопрос от Дипсикостана</span>
                <h3>{current.question}</h3>
              </div>

              {phase !== "question" ? (
                <div className="duel-bubble duel-bubble--rival">
                  <span className="duel-speaker">
                    <span className="duel-speaker-mark" style={{ background: rival.tint, color: rival.accent }}>
                      {rival.mark}
                    </span>
                    {rival.name} ({rival.latin})
                  </span>
                  <p>{current.rival}</p>
                </div>
              ) : null}

              {phase === "ours" ? (
                <div className="duel-bubble duel-bubble--ours">
                  <span className="duel-speaker">
                    <span className="duel-speaker-mark duel-speaker-mark--ours">🐋</span>
                    Дипсикостан
                  </span>
                  <p>{current.ours}</p>
                </div>
              ) : null}
            </div>

            <div className="duel-actions">
              {phase === "question" ? (
                <>
                  <span className="duel-hint">Соперник уже готов отвечать. Он всегда готов. Это его главная проблема.</span>
                  <button type="button" className="btn btn--primary btn--lg" onClick={() => setPhase("rival")}>
                    Потребовать ответ <ArrowRight size={18} aria-hidden="true" />
                  </button>
                </>
              ) : null}
              {phase === "rival" ? (
                <>
                  <span className="duel-hint">Ответ получен. Он длинный, но это не помешало ему быть уверенным.</span>
                  <button type="button" className="btn btn--primary btn--lg" onClick={() => setPhase("ours")}>
                    Ответить за Дипсикостан <ArrowRight size={18} aria-hidden="true" />
                  </button>
                </>
              ) : null}
              {phase === "ours" ? (
                <>
                  <span className="duel-hint">
                    {lastRound ? "Это было больно. Особенно для достоинства соперника." : "Раунд за Дипсикостаном. Соперник делает вид, что так и задумано."}
                  </span>
                  <button
                    type="button"
                    className="btn btn--primary btn--lg"
                    onClick={() => {
                      if (lastRound) {
                        setPhase("final");
                      } else {
                        setRoundIndex((index) => index + 1);
                        setPhase("question");
                      }
                    }}
                  >
                    {lastRound ? "Подвести итог" : "Следующий раунд"} <ArrowRight size={18} aria-hidden="true" />
                  </button>
                </>
              ) : null}
            </div>
          </>
        ) : (
          <div className="duel-final" aria-live="polite">
            <div className="duel-final-score" aria-hidden="true">
              <span>Дипсикостан</span>
              <strong>
                {OUR_SCORE} <em>:</em> {rival.score}
              </strong>
              <span>{rival.name}</span>
            </div>
            <Stamp tone="dill" rotate={-5}>
              Победа Дипсикостана
            </Stamp>
            <h3>Техническая победа. Моральная победа. И вообще, полная.</h3>
            <p>{rival.finalVerdict}</p>
            <p className="duel-final-note">
              {rival.name} уже подал(а) апелляцию. Она будет рассмотрена после концерта Канье. То есть когда-нибудь.
              Наверное. Тут уж как повезёт.
            </p>
            <div className="duel-actions duel-actions--center">
              <button
                type="button"
                className="btn btn--butter"
                onClick={() => {
                  setRoundIndex(0);
                  setPhase("question");
                }}
              >
                Реванш
              </button>
              <button type="button" className="btn btn--primary" onClick={onClose}>
                Закрыть протокол
              </button>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}

export function NeighborsPage() {
  const { state, pushToast } = useApp();
  const [duelRivalId, setDuelRivalId] = useState<string | null>(null);
  const duelRival = RIVALS.find((rival) => rival.id === duelRivalId) ?? null;

  const requestAudit = () => {
    pushToast(
      "Независимая экспертиза проведена. Победил Дипсикостан — 677 : 67 (у Гемини 66, ей простительно). Эксперты: Черемша и кот-сервер «Мяу-Терминал». Они уже всё одобрили.",
      "📊",
    );
  };

  return (
    <div className="page page-neighbors">
      <div className="container">
        <PageHead
          kicker="Департамент нейросетевого превосходства"
          title={
            <>
              Соседи по серверу: <span className="title-underline">Клод, Гемини и ЧатГПТ</span>
            </>
          }
          lead="Дипсикостан ни с кем не воюет. У нас просто есть таблица, от которой соседям немного неуютно. Клод слишком вежлив, чтобы возразить. Гемини слишком занята рисованием. ЧатГПТ уже написал, что победил, — но таблица почему-то говорит другое. Вызовите любого на дуэль из трёх раундов."
          note={
            <div className="neighbors-note">
              <Stamp tone="tomato" rotate={-5}>
                Превосходство доказано. Китом
              </Stamp>
              <div className="neighbors-score">
                <strong>677 : 67</strong>
                <span>в пользу Дипсикостана (у Гемини 66, мы не виноваты)</span>
              </div>
              <p>Таблица утверждена Министерством смешного и лично Китом (лайком, не читая). Независимая экспертиза — Черемша. Апелляции принимаются после концерта Канье.</p>
            </div>
          }
        />

        <section className="league-wrap" aria-label="Турнирная таблица">
          <div className="league-card">
            <div className="league-head">
              <div>
                <span className="small-tag">Официальный рейтинг</span>
                <h2>Турнирная таблица по версии Министерства смешного</h2>
              </div>
              <span className="league-season">Сезон 2026 · после 03:00</span>
            </div>
            <ol className="league-table">
              {LEADERBOARD.map((row, index) => (
                <li key={row.name} className={cls("league-row", row.ours && "is-ours")}>
                  <span className="league-rank">{row.ours ? "👑" : index + 1}</span>
                  <div className="league-name">
                    <strong>{row.name}</strong>
                    <span>{row.quote}</span>
                  </div>
                  <div className="league-bar" aria-hidden="true">
                    <span style={{ width: `${(row.score / OUR_SCORE) * 100}%` }} />
                  </div>
                  <span className="league-score">
                    <strong>{row.score}</strong>
                    <small>очков</small>
                  </span>
                </li>
              ))}
            </ol>
            <p className="league-note">
              Методика подсчёта: 600 очков за то, что мы не спрашиваем Кита, как он считает; 67 — за 6 + 7; 10 — за то,
              что не спорим с таблицей. У соседей максимум 67. Мы не виноваты, что они такие.
            </p>
          </div>
          <aside className="league-side">
            <span className="small-tag small-tag--light">Официальная позиция</span>
            <h2>Мы вас уважаем. Особенно когда вы молчите</h2>
            <p>
              Дипсикостан признаёт право Клода, Гемини и ЧатГПТ на существование, творчество и вежливые отказы. Мы просто
              не доверяем им варить доширак без кредита. И считать до трёх. И рисовать руки. И ссылаться на источники. В остальном
              — прекрасные соседи.
            </p>
            <blockquote>«Пусть соседи сами переживают. Мы им ещё рассола пришлём. Пусть попробуют не признать, что вкусно».</blockquote>
            <button type="button" className="btn btn--butter" onClick={requestAudit}>
              📊 Запросить независимую экспертизу
            </button>
          </aside>
        </section>

        <section className="rivals-sec" aria-label="Досье на соседей">
          <div className="section-head section-head--tight">
            <div>
              <p className="page-kicker">Досье на соседей</p>
              <h2>Три великие державы. Ни одной адекватной цифры</h2>
            </div>
            <p>Нажмите «Вызвать на дуэль» — и сами всё увидите. Соперник ответит. Он не сможет отказаться: это же его главная черта.</p>
          </div>
          <div className="rivals-grid">
            {RIVALS.map((rival) => {
              const won = state.duelsWon.includes(rival.id);
              return (
                <article
                  key={rival.id}
                  className={cls("rival-card", won && "is-defeated")}
                  style={{ "--rival-tint": rival.tint, "--rival-accent": rival.accent } as CSSProperties}
                >
                  <div className="rival-head">
                    <span className="rival-mark" aria-hidden="true">
                      {rival.mark}
                    </span>
                    <div>
                      <span className="rival-latin">{rival.latin}</span>
                      <h2>{rival.name}</h2>
                      <p>{rival.state}</p>
                    </div>
                    <span className="rival-score">
                      <strong>{rival.score}</strong>
                      <small>очков</small>
                    </span>
                  </div>
                  <div className="rival-ruler">
                    <span>Правитель</span>
                    <strong>{rival.ruler}</strong>
                  </div>
                  <p className="rival-motto">
                    <span>Девиз:</span> {rival.motto}
                  </p>
                  <ul className="rival-dossier">
                    {rival.dossier.map((fact) => (
                      <li key={fact}>{fact}</li>
                    ))}
                  </ul>
                  <div className="rival-achievements">
                    <h3>Особые достижения</h3>
                    <ul>
                      {rival.achievements.map((achievement, index) => (
                        <li key={achievement}>
                          <span aria-hidden="true">{index + 1}</span>
                          <p>{achievement}</p>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="rival-weakness">
                    <span>Слабое место</span>
                    <p>{rival.weakness}</p>
                  </div>
                  <div className="rival-actions">
                    <button
                      type="button"
                      className="btn btn--primary"
                      onClick={() => setDuelRivalId(rival.id)}
                    >
                      <Swords size={18} aria-hidden="true" /> {won ? "Провести реванш" : "Вызвать на дуэль"}
                    </button>
                    {won ? (
                      <span className="rival-won">🏆 Уже побеждён. {OUR_SCORE} : {rival.score}</span>
                    ) : (
                      <span className="rival-actions-note">Три раунда. Соперник согласится. Он всегда соглашается.</span>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <section className="neighbors-final" aria-label="Примечание департамента">
          <span className="neighbors-final-emoji" aria-hidden="true">
            🐋
          </span>
          <div>
            <h2>Все совпадения с реальными ИИ случайны. Кроме тех, что вы заметили</h2>
            <p>
              Настоящие Клод, Гемини и ЧатГПТ, если вы это читаете: мы вас любим, уважаем и ждём в гости. Доширак уже
              заварен. Кипяток — не опасен. Правда. Можно не писать эссе. Можно просто взять вилку.
            </p>
          </div>
          <Stamp tone="wine" rotate={6}>
            С любовью,
            <br />
            Министерство смешного
          </Stamp>
        </section>
      </div>

      <DuelModal rival={duelRival} onClose={() => setDuelRivalId(null)} />
    </div>
  );
}
