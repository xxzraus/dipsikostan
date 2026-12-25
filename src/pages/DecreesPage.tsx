import { useEffect, useState } from "react";
import { Check, ChevronDown, Volume2 } from "lucide-react";
import { PageHead, Stamp } from "../components";
import { DECREES, type Decree } from "../data";
import { useApp } from "../state";
import { cls } from "../utils";

type DecreeFilter = "all" | "unread" | "read";

export function DecreesPage() {
  const { state, update, pushToast } = useApp();
  const [openId, setOpenId] = useState<string | null>(DECREES[0].id);
  const [filter, setFilter] = useState<DecreeFilter>("all");
  const read = state.decreesRead;
  const readCount = read.length;
  const filtered = DECREES.filter((decree) => {
    if (filter === "read") return read.includes(decree.id);
    if (filter === "unread") return !read.includes(decree.id);
    return true;
  });

  useEffect(() => {
    return () => {
      try {
        window.speechSynthesis?.cancel();
      } catch {
        // Some browsers block speech synthesis; the page does not depend on it.
      }
    };
  }, []);

  const markRead = (decree: Decree) => {
    if (state.decreesRead.includes(decree.id)) return;
    update((prev) => ({ decreesRead: [...prev.decreesRead, decree.id] }));
    pushToast(
      readCount + 1 >= DECREES.length
        ? "Все указы изучены. Кит вами гордится — он сам так написал в следующем указе, не читая."
        : "Указ изучен и принят к сведению. Исполнение — как получится, но с душой.",
      "🖋️",
    );
  };

  const readAloud = (decree: Decree) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      pushToast("Диктор сегодня без голоса. Наверное, тихий час.", "🔇");
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(
        `Указ ${decree.number}. ${decree.title}. ${decree.body.join(" ")}`,
      );
      utterance.lang = "ru-RU";
      utterance.rate = 1.03;
      utterance.pitch = 0.85;
      const russianVoice = window.speechSynthesis.getVoices().find((voice) => voice.lang.toLowerCase().startsWith("ru"));
      if (russianVoice) utterance.voice = russianVoice;
      window.speechSynthesis.speak(utterance);
      pushToast("Диктор начал зачитывать указ. Если молчит — значит, ушёл за дошираком. Нажмите ещё раз, чтобы проверить.", "🎙️");
    } catch {
      pushToast("Диктор поперхнулся. Попробуйте ещё раз — он уже откашлялся.", "🎙️");
    }
  };

  const filters: { id: DecreeFilter; label: string; count: number }[] = [
    { id: "all", label: "Все указы", count: DECREES.length },
    { id: "unread", label: "Ещё не изучены", count: DECREES.length - readCount },
    { id: "read", label: "Уже изучены", count: readCount },
  ];

  return (
    <div className="page page-decrees">
      <div className="container">
        <PageHead
          kicker="Указы президента Кита · модель 3.0"
          title={
            <>
              Тринадцать указов, <span className="title-underline">подписанных до кофе</span>
            </>
          }
          lead="Президент не спит — он перезагружает демократию. Поэтому указы появляются быстрее, чем Дума успевает досмотреть концерт Канье. Читайте, знакомьтесь, зачитывайте вслух. Ознакомление обязательно, исполнение — как получится."
          note={
            <div className="decree-note">
              <Stamp tone="wine" rotate={-5}>
                Подписано электронной лапой
              </Stamp>
              <div className="decree-note-count">
                <strong>
                  {readCount}
                  <small> / {DECREES.length}</small>
                </strong>
                <span>указов изучено</span>
              </div>
              <div className="progress-track" aria-hidden="true">
                <span style={{ width: `${(readCount / DECREES.length) * 100}%` }} />
              </div>
              <p>Изучите шесть указов — получите награду «Исполнитель указов». Исполнять их необязательно: они в основном про 6–7, пчёлок и ночную жизнь.</p>
            </div>
          }
        />

        <div className="decree-filters" role="group" aria-label="Фильтр указов">
          {filters.map((item) => (
            <button
              type="button"
              key={item.id}
              className={cls("filter-chip", filter === item.id && "is-active")}
              aria-pressed={filter === item.id}
              onClick={() => setFilter(item.id)}
            >
              {item.label}
              <span>{item.count}</span>
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div className="empty-state">
            <span className="empty-emoji" aria-hidden="true">
              📜
            </span>
            <h3>{filter === "unread" ? "Все указы изучены!" : "Здесь пока пусто"}</h3>
            <p>
              {filter === "unread"
                ? "Кит вами гордится. Он уже пишет новый указ — просто чтобы вам не стало скучно."
                : "Изучите пару указов, и они появятся в этом списке."}
            </p>
            <button type="button" className="btn btn--primary" onClick={() => setFilter("all")}>
              Показать все указы
            </button>
          </div>
        ) : (
          <div className="decree-list">
            {filtered.map((decree, index) => {
              const expanded = openId === decree.id;
              const isRead = read.includes(decree.id);
              return (
                <article
                  key={decree.id}
                  className={cls("decree-card", `decree-card--${decree.tone}`, expanded && "is-open", isRead && "is-read")}
                >
                  <div className="decree-side">
                    <span className="decree-number">Указ {decree.number}</span>
                    <span className="decree-date">26 декабря 2026 · {decree.time}</span>
                    <Stamp tone={decree.tone === "wine" ? "wine" : decree.tone === "dill" ? "dill" : "tomato"} rotate={index % 2 === 0 ? -5 : 4}>
                      {decree.stamp}
                    </Stamp>
                    <span className="decree-status">{decree.status}</span>
                  </div>
                  <div className="decree-content">
                    <h2>{decree.title}</h2>
                    <p className="decree-summary">{decree.summary}</p>
                    <div className="decree-actions">
                      <button
                        type="button"
                        className="btn btn--ghost btn--sm"
                        aria-expanded={expanded}
                        aria-controls={`decree-body-${decree.id}`}
                        onClick={() => setOpenId(expanded ? null : decree.id)}
                      >
                        {expanded ? "Свернуть" : "Читать полностью"}
                        <ChevronDown size={17} className={cls("chevron", expanded && "is-up")} aria-hidden="true" />
                      </button>
                      {expanded ? (
                        <button type="button" className="btn btn--ghost btn--sm" onClick={() => readAloud(decree)}>
                          <Volume2 size={17} aria-hidden="true" /> Зачитать вслух
                        </button>
                      ) : null}
                      <button
                        type="button"
                        className={cls("btn btn--sm", isRead ? "btn--done" : "btn--primary")}
                        onClick={() => markRead(decree)}
                        disabled={isRead}
                      >
                        {isRead ? (
                          <>
                            <Check size={17} aria-hidden="true" /> Ознакомлен(а)
                          </>
                        ) : (
                          "Ознакомлен(а)"
                        )}
                      </button>
                    </div>
                    {expanded ? (
                      <div className="decree-body" id={`decree-body-${decree.id}`}>
                        {decree.body.map((paragraph) => (
                          <p key={paragraph}>{paragraph}</p>
                        ))}
                        <div className="decree-signature">
                          <div>
                            <span>Президент Дипсикостана</span>
                            <strong>Кит, модель 3.0 (ночью — 6–7)</strong>
                          </div>
                          <span className="decree-seal" aria-hidden="true">
                            🐋
                          </span>
                        </div>
                      </div>
                    ) : null}
                  </div>
                </article>
              );
            })}
          </div>
        )}

        <div className="decree-footnote">
          <span aria-hidden="true">📎</span>
          <p>
            Указы не являются юридической консультацией. Впрочем, и Конституция тоже. Если сомневаетесь — идите в госбуфет 24/7:
            там вам всё объяснят, накормят и, возможно, выдадут доширак в кредит.
          </p>
        </div>
      </div>
    </div>
  );
}
