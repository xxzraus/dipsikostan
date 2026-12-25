import { useMemo, useState, type FormEvent } from "react";
import { ChevronDown, Search, Send, Shuffle, ThumbsDown, ThumbsUp, X } from "lucide-react";
import { PageHead, Stamp } from "../components";
import { LAWS, LAW_CATEGORIES } from "../data";
import { useApp } from "../state";
import { cls, formatNumber, pickOne } from "../utils";

const PROPOSAL_VERDICTS = [
  "Принято единогласно. Дума как раз досматривала концерт Канье и ничего не заметила.",
  "Отправлено Черемше. Она расскажет, как это было в 1986-м, и закон примут.",
  "Отклонено: слишком разумно для Дипсикостана. Попробуйте добавить бурмалды.",
  "Принято в первом чтении. Во втором его перепутали с мемом и разослали всем.",
  "Передано Киту. Кит поставил лайк, не читая. Это и есть подпись.",
  "Законопроект признан гениальным. Автор — тоже. Автору выдан бесплатный 24/7 на 6 часов.",
];

export function LawsPage() {
  const { state, update, pushToast } = useApp();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("Все");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [proposalText, setProposalText] = useState("");
  const [proposalError, setProposalError] = useState("");

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase().replace(/ё/g, "е");
    return LAWS.filter((law) => {
      if (category !== "Все" && law.category !== category) return false;
      if (!query) return true;
      const haystack = [law.title, law.short, law.number, law.category, law.punishment, law.loophole, ...law.text]
        .join(" ")
        .toLowerCase()
        .replace(/ё/g, "е");
      return haystack.includes(query);
    });
  }, [search, category]);

  const voteLaw = (lawId: string, choice: "for" | "against") => {
    if (state.lawVotes[lawId] === choice) return;
    update((prev) => ({ lawVotes: { ...prev.lawVotes, [lawId]: choice } }));
    pushToast(
      choice === "for"
        ? "Голос засчитан. 6 + 7 снова = 67. Дума делает вид, что считала сама."
        : "Голос против учтён. Бурмалда. Дума уже открыла концерт Канье и не заметила.",
      "🗳️",
    );
  };

  const pickRandom = () => {
    const pool = filtered.length > 0 ? filtered : LAWS;
    if (filtered.length === 0) {
      setSearch("");
      setCategory("Все");
    }
    let law = pickOne(pool);
    if (pool.length > 1 && law.id === expandedId) {
      law = pool[(pool.indexOf(law) + 1) % pool.length];
    }
    setExpandedId(law.id);
    window.setTimeout(() => {
      document.getElementById(`law-${law.id}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 80);
  };

  const submitProposal = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const text = proposalText.trim();
    if (!text) {
      setProposalError("Сначала напишите закон. Пустой закон уже есть — он называется «ничего не делать».");
      return;
    }
    if (text.length < 6) {
      setProposalError("Слишком коротко. Парламент не поймёт, а если поймёт — обидится.");
      return;
    }
    const verdict = pickOne(PROPOSAL_VERDICTS);
    const proposal = { id: `proposal-${Date.now()}`, text, verdict, createdAt: Date.now() };
    update((prev) => ({ proposedLaws: [proposal, ...prev.proposedLaws] }));
    setProposalText("");
    setProposalError("");
    pushToast(`Законопроект внесён. Вердикт парламента: ${verdict}`, "📜");
  };

  const forCount = Object.values(state.lawVotes).filter((vote) => vote === "for").length;
  const againstCount = Object.values(state.lawVotes).filter((vote) => vote === "against").length;

  return (
    <div className="page page-laws">
      <div className="container">
        <PageHead
          kicker="Свод законов · 6–7"
          title={
            <>
              Законов много. <span className="title-underline">Бурмалда — одна</span>
            </>
          }
          lead="Шестнадцать документов, принятых Думой имени Концерта Канье и одобренных Китом (после третьего кофе). Читайте, голосуйте, предлагайте свои. Если закон кажется вам абсурдным — вы просто ещё не дочитали до исключения."
          note={
            <div className="law-note">
              <Stamp tone="wine" rotate={-5}>
                Кит одобрил. Наверное
              </Stamp>
              <p>
                В своде {LAWS.length} законов. Нарушений — ноль. Потому что все нарушители уже на концерте Канье или в 24/7.
              </p>
              <p className="law-note-personal">
                Ваши голоса: <strong>{forCount} за</strong>, <strong>{againstCount} против</strong>. Парламент уже
                заинтригован.
              </p>
            </div>
          }
        />

        <div className="law-toolbar">
          <div className="law-search">
            <Search size={19} aria-hidden="true" />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Найти закон по букве, смыслу или бурмалде…"
              aria-label="Поиск по своду законов"
            />
            {search ? (
              <button type="button" className="law-search-clear" onClick={() => setSearch("")} aria-label="Очистить поиск">
                <X size={17} />
              </button>
            ) : null}
          </div>
          <button type="button" className="btn btn--butter" onClick={pickRandom}>
            <Shuffle size={18} aria-hidden="true" /> Закон наугад
          </button>
        </div>

        <div className="law-filters" role="group" aria-label="Категории законов">
          {LAW_CATEGORIES.map((item) => (
            <button
              type="button"
              key={item}
              className={cls("filter-chip", category === item && "is-active")}
              aria-pressed={category === item}
              onClick={() => setCategory(item)}
            >
              {item}
              {item !== "Все" ? <span>{LAWS.filter((law) => law.category === item).length}</span> : null}
            </button>
          ))}
        </div>

        <p className="law-results" role="status" aria-live="polite">
          {filtered.length > 0
            ? `Найдено законов: ${filtered.length}. Из них вредных — ${filtered.length}.`
            : "Ничего не найдено. Такого закона пока нет — может, вы его придумали? Это уже история."}
        </p>

        {filtered.length === 0 ? (
          <div className="empty-state">
            <span className="empty-emoji" aria-hidden="true">
              🕵️
            </span>
            <h3>В своде законов такой статьи нет</h3>
            <p>Попробуйте другое слово или сбросьте фильтры. А можете придумать свой закон внизу страницы — вдруг примут до третьего кофе.</p>
            <button
              type="button"
              className="btn btn--primary"
              onClick={() => {
                setSearch("");
                setCategory("Все");
              }}
            >
              Сбросить фильтры
            </button>
          </div>
        ) : (
          <div className="law-list">
            {filtered.map((law) => {
              const expanded = expandedId === law.id;
              const vote = state.lawVotes[law.id];
              const votesFor = law.votesFor + (vote === "for" ? 1 : 0);
              const votesAgainst = law.votesAgainst + (vote === "against" ? 1 : 0);
              return (
                <article id={`law-${law.id}`} key={law.id} className={cls("law-card", expanded && "is-open")}>
                  <button
                    type="button"
                    className="law-card-head"
                    onClick={() => setExpandedId(expanded ? null : law.id)}
                    aria-expanded={expanded}
                    aria-controls={`law-body-${law.id}`}
                  >
                    <span className="law-card-icon" aria-hidden="true">
                      {law.icon}
                    </span>
                    <span className="law-card-titles">
                      <span className="law-card-meta">
                        <span className="law-number">№ {law.number}</span>
                        <span>{law.category}</span>
                      </span>
                      <span className="law-card-title">{law.title}</span>
                      <span className="law-card-short">{law.short}</span>
                    </span>
                    <span className="law-expand" aria-hidden="true">
                      <ChevronDown size={24} />
                    </span>
                  </button>

                  {expanded ? (
                    <div className="law-card-body" id={`law-body-${law.id}`}>
                      <div className="law-text">
                        {law.text.map((paragraph) => (
                          <p key={paragraph}>{paragraph}</p>
                        ))}
                      </div>
                      <div className="law-notes">
                        <div className="law-note-block law-note-block--punish">
                          <span>Если нарушить</span>
                          <p>{law.punishment}</p>
                        </div>
                        <div className="law-note-block law-note-block--loophole">
                          <span>Лазейка для своих</span>
                          <p>{law.loophole}</p>
                        </div>
                      </div>
                    </div>
                  ) : null}

                  <div className="law-card-footer">
                    <div className="law-votes-info">
                      <span>Народное голосование</span>
                      <span>
                        {formatNumber(votesFor)} за · {formatNumber(votesAgainst)} против
                      </span>
                    </div>
                    <div className="law-vote-buttons">
                      <button
                        type="button"
                        className={cls("vote-btn vote-btn--for", vote === "for" && "is-active")}
                        aria-pressed={vote === "for"}
                        onClick={() => voteLaw(law.id, "for")}
                      >
                        <ThumbsUp size={16} aria-hidden="true" /> Одобряю
                      </button>
                      <button
                        type="button"
                        className={cls("vote-btn vote-btn--against", vote === "against" && "is-active")}
                        aria-pressed={vote === "against"}
                        onClick={() => voteLaw(law.id, "against")}
                      >
                        <ThumbsDown size={16} aria-hidden="true" /> Пересмотреть
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        <section className="proposal-sec" aria-labelledby="proposal-title">
          <div className="proposal-copy">
            <p className="page-kicker">Народная инициатива</p>
            <h2 id="proposal-title">Придумай свой закон. Дума всё равно смотрит Канье</h2>
            <p>
              Напишите абсурд, который давно просится в свод. Парламент рассмотрит его в порядке живой очереди и выдаст
              официальный вердикт. Авторство сохраняется за вами — в отличие от авторских отчислений.
            </p>
            <div className="proposal-perks">
              <span>✓ Вердикт сразу</span>
              <span>✓ Инициатива попадёт в список</span>
              <span>✓ Никакой ответственности</span>
            </div>
          </div>
          <div className="proposal-right">
            <form className="proposal-form" onSubmit={submitProposal} noValidate>
              <label htmlFor="proposal-text">Текст законопроекта</label>
              <textarea
                id="proposal-text"
                rows={3}
                maxLength={220}
                value={proposalText}
                onChange={(event) => {
                  setProposalText(event.target.value);
                  if (proposalError) setProposalError("");
                }}
                placeholder="Например: запретить будильник до 03:00. Начать с моего."
                aria-describedby="proposal-hint"
                aria-invalid={Boolean(proposalError)}
              />
              <div className="proposal-form-row">
                <span id="proposal-hint">Парламент прочитает. Или сделает вид. {proposalText.length}/220</span>
                <button type="submit" className="btn btn--primary">
                  <Send size={17} aria-hidden="true" /> Внести в парламент
                </button>
              </div>
              {proposalError ? (
                <p className="form-error" role="alert">
                  {proposalError}
                </p>
              ) : null}
            </form>

            {state.proposedLaws.length > 0 ? (
              <div className="proposals-list">
                <h3>Ваши инициативы ({state.proposedLaws.length})</h3>
                {state.proposedLaws.slice(0, 4).map((proposal) => (
                  <article key={proposal.id} className="proposal-item">
                    <div>
                      <span className="small-tag">Законопроект</span>
                      <p>{proposal.text}</p>
                      <small>{proposal.verdict}</small>
                    </div>
                    <Stamp tone="dill" rotate={5}>
                      Внесено
                    </Stamp>
                  </article>
                ))}
              </div>
            ) : null}
          </div>
        </section>
      </div>
    </div>
  );
}
