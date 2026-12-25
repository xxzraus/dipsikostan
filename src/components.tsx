import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
  type RefObject,
} from "react";
import { createPortal } from "react-dom";
import { Heart, Lock, RotateCcw, X } from "lucide-react";
import { ACHIEVEMENTS, celebrate, useApp } from "./state";
import { CABINET, RIVALS, STARS, type Official, type Star } from "./data";
import { CITIES } from "./worldData";
import { cls, formatKits, pickOne } from "./utils";

/* ------------------------------------------------------------------ */
/*  Overlay plumbing                                                    */
/* ------------------------------------------------------------------ */

function focusableInside(container: HTMLElement | null): HTMLElement[] {
  if (!container) return [];
  return Array.from(
    container.querySelectorAll<HTMLElement>(
      'button:not([disabled]), [href], input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])',
    ),
  ).filter((element) => element.offsetParent !== null);
}

function useOverlay(open: boolean, onClose: () => void, containerRef: RefObject<HTMLElement | null>) {
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    if (!open) return;
    const previouslyFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const timer = window.setTimeout(() => {
      const focusable = focusableInside(containerRef.current);
      (focusable[0] ?? containerRef.current)?.focus();
    }, 30);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeRef.current();
        return;
      }
      if (event.key !== "Tab") return;
      const focusable = focusableInside(containerRef.current);
      if (focusable.length === 0) {
        event.preventDefault();
        containerRef.current?.focus();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
      previouslyFocused?.focus?.();
    };
  }, [open, containerRef]);
}

export function Modal({
  open,
  onClose,
  label,
  children,
  className,
}: {
  open: boolean;
  onClose: () => void;
  label: string;
  children: ReactNode;
  className?: string;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  useOverlay(open, onClose, panelRef);

  if (!open) return null;

  return createPortal(
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div ref={panelRef} className={cls("modal", className)} role="dialog" aria-modal="true" aria-label={label} tabIndex={-1}>
        <button type="button" className="icon-btn modal-close" onClick={onClose} aria-label="Закрыть окно">
          <X size={22} />
        </button>
        {children}
      </div>
    </div>,
    document.body,
  );
}

/* ------------------------------------------------------------------ */
/*  Little shared visual bits                                           */
/* ------------------------------------------------------------------ */

export function Stamp({
  children,
  tone = "wine",
  rotate = -4,
  className,
}: {
  children: ReactNode;
  tone?: "wine" | "dill" | "tomato" | "butter" | "cream";
  rotate?: number;
  className?: string;
}) {
  return (
    <span className={cls("stamp", `stamp--${tone}`, className)} style={{ "--stamp-rot": `${rotate}deg` } as CSSProperties}>
      {children}
    </span>
  );
}

export function Avatar({
  emoji,
  bg,
  size = "md",
  className,
}: {
  emoji: string;
  bg: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  return (
    <span className={cls("avatar", `avatar--${size}`, className)} style={{ "--avatar-bg": bg } as CSSProperties} aria-hidden="true">
      {emoji}
    </span>
  );
}

export function PageHead({ kicker, title, lead, note }: { kicker: string; title: ReactNode; lead: ReactNode; note?: ReactNode }) {
  return (
    <header className="page-head">
      <div className="page-head-copy">
        <p className="page-kicker">{kicker}</p>
        <h1>{title}</h1>
        <p className="page-lead">{lead}</p>
      </div>
      {note ? <div className="page-head-note">{note}</div> : null}
    </header>
  );
}

/* ------------------------------------------------------------------ */
/*  Toasts                                                              */
/* ------------------------------------------------------------------ */

export function ToastHost() {
  const { toasts, dismissToast } = useApp();
  if (toasts.length === 0) return null;
  return createPortal(
    <div className="toast-host" role="status" aria-live="polite">
      {toasts.map((toast) => (
        <div className="toast" key={toast.id}>
          <span className="toast-icon" aria-hidden="true">
            {toast.icon}
          </span>
          <p>{toast.text}</p>
          <button type="button" className="toast-close" onClick={() => dismissToast(toast.id)} aria-label="Скрыть уведомление">
            <X size={16} />
          </button>
        </div>
      ))}
    </div>,
    document.body,
  );
}

/* ------------------------------------------------------------------ */
/*  Office, stars & their shared actions                                */
/* ------------------------------------------------------------------ */

export function useTakeOffice() {
  const { update, pushToast } = useApp();
  return useCallback(() => {
    update({ sworn: true, onDuty: true });
    celebrate();
    pushToast(
      "Присяга принята! Ты официально — Вице-президент по мокрым делам. Кит уже забыл, что подписал, но ты в должности.",
      "🐋",
    );
  }, [update, pushToast]);
}

export function useStarLike() {
  const { state, update, pushToast } = useApp();
  const toggleLike = useCallback(
    (star: Star) => {
      const liked = state.likedPeople.includes(star.id);
      update((prev) => ({
        likedPeople: liked ? prev.likedPeople.filter((id) => id !== star.id) : [...prev.likedPeople, star.id],
      }));
      if (liked) {
        pushToast(`Лайк отозван. ${star.name} делает вид, что не заметил(а).`, "💔");
      } else {
        pushToast(`Лайк отправлен. ${star.name} уже готовит благодарственную речь.`, "💛");
      }
    },
    [state.likedPeople, update, pushToast],
  );
  return { state, toggleLike };
}

const STAR_LOOKUP: Record<string, Star> = Object.fromEntries(STARS.map((star) => [star.id, star]));

export function PersonModal({ kind, personId, onClose }: { kind: "official" | "star"; personId: string | null; onClose: () => void }) {
  const { state, update, pushToast } = useApp();
  const { toggleLike } = useStarLike();
  const official: Official | null = kind === "official" ? (CABINET.find((person) => person.id === personId) ?? null) : null;
  const star: Star | null = kind === "star" ? (STAR_LOOKUP[personId ?? ""] ?? null) : null;
  const person = official ?? star;
  const open = Boolean(person);
  const label = person ? `${official ? "Досье министра" : "Досье звезды"}: ${person.name}` : "Досье";

  const assignTask = () => {
    if (!official) return;
    const previous = state.lastMinisterTask[official.id];
    const variants = official.tasks.filter((task) => task !== previous);
    const task = pickOne(variants.length > 0 ? variants : official.tasks);
    update((prev) => ({
      ministerTasks: { ...prev.ministerTasks, [official.id]: (prev.ministerTasks[official.id] ?? 0) + 1 },
      lastMinisterTask: { ...prev.lastMinisterTask, [official.id]: task },
    }));
    pushToast(`Поручение выдано: «${task}». ${official.name} уже сделал(а) вид, что приступил(а).`, "📋");
  };

  return (
    <Modal open={open} onClose={onClose} label={label}>
      {official ? (
        <>
          <div className="person-modal-head">
            <Avatar emoji={official.emoji} bg={official.bg} size="lg" />
            <div>
              <span className="small-tag">Член кито-правительства</span>
              <h2>{official.name}</h2>
              <p className="person-role">{official.role}</p>
              <p className="person-meta">{official.meta}</p>
            </div>
          </div>
          <p className="modal-text">{official.bio}</p>
          <blockquote className="quote-card">«{official.quote}»</blockquote>
          <ul className="fact-list">
            {official.facts.map((fact) => (
              <li key={fact}>{fact}</li>
            ))}
          </ul>
          <div className="task-box">
            <span className="small-tag">Президентское поручение Киту от Кита</span>
            {state.lastMinisterTask[official.id] ? (
              <p className="task-result" aria-live="polite">
                «{state.lastMinisterTask[official.id]}»
              </p>
            ) : (
              <p className="task-empty">Поручений пока нет. Министр наслаждается тишиной (до первого звонка из приёмной Кита).</p>
            )}
            {state.ministerTasks[official.id] ? (
              <p className="task-counter">Выдано поручений: {state.ministerTasks[official.id]}. Исполнено: 0. Кит говорит, что это план.</p>
            ) : null}
            <button type="button" className="btn btn--primary btn--sm" onClick={assignTask}>
              {state.lastMinisterTask[official.id] ? "Дать ещё одно поручение" : "Дать поручение"}
            </button>
          </div>
        </>
      ) : null}
      {star ? <StarDossier star={star} liked={state.likedPeople.includes(star.id)} onLike={() => toggleLike(star)} /> : null}
    </Modal>
  );
}

function StarDossier({ star, liked, onLike }: { star: Star; liked: boolean; onLike: () => void }) {
  const pop = star.popularity + (liked ? 1 : 0);
  return (
    <>
      <div className="person-modal-head">
        <Avatar emoji={star.emoji} bg={star.bg} size="lg" />
        <div>
          <span className="small-tag">Народная знаменитость</span>
          <h2>{star.name}</h2>
          <p className="person-role">{star.role}</p>
          <p className="person-meta">{star.age}</p>
        </div>
      </div>
      <div className="star-modal-rating">
        <div>
          <span className="rating-number">{pop}%</span>
          <span className="rating-caption">народной любви{pop > 100 ? " (перебор, но приятно)" : ""}</span>
        </div>
        <div className="rating-track" aria-hidden="true">
          <span style={{ width: `${Math.min(100, pop)}%` }} />
        </div>
      </div>
      <p className="modal-text">{star.bio}</p>
      <blockquote className="quote-card">«{star.quote}»</blockquote>
      <ul className="fact-list">
        {star.facts.map((fact) => (
          <li key={fact}>{fact}</li>
        ))}
      </ul>
      <div className="modal-actions">
        <button type="button" className={cls("btn", liked ? "btn--butter" : "btn--primary")} onClick={onLike} aria-pressed={liked}>
          <Heart size={18} fill={liked ? "currentColor" : "none"} aria-hidden="true" />
          {liked ? "Лайк поставлен" : "Поставить лайк"}
        </button>
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ */
/*  Vice-president's private cabinet                                    */
/* ------------------------------------------------------------------ */

export function ProfileDrawer() {
  const { state, update, reset, profileOpen, setProfileOpen, pushToast } = useApp();
  const drawerRef = useRef<HTMLElement>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const close = useCallback(() => setProfileOpen(false), [setProfileOpen]);
  const takeOffice = useTakeOffice();
  useOverlay(profileOpen, close, drawerRef);

  useEffect(() => {
    if (!profileOpen) setConfirmReset(false);
  }, [profileOpen, setConfirmReset]);

  if (!profileOpen) return null;

  const achievements = state.achievements;
  const nextTask = (() => {
    for (const official of CABINET) {
      if (state.lastMinisterTask[official.id]) return { official, task: state.lastMinisterTask[official.id] };
    }
    return null;
  })();

  return createPortal(
    <div
      className="drawer-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) close();
      }}
    >
      <aside ref={drawerRef} className="profile-drawer" role="dialog" aria-modal="true" aria-label="Кабинет вице-президента" tabIndex={-1}>
        <div className="drawer-top">
          <div>
            <span className="small-tag">Личный кабинет</span>
            <h2>Кабинет вице-президента</h2>
          </div>
          <button type="button" className="icon-btn" onClick={close} aria-label="Закрыть кабинет">
            <X size={22} />
          </button>
        </div>

        <div className="vp-pass drawer-pass">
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
              <span>Допуск</span>
              <strong>{state.sworn ? "полный (сухой и официальный)" : "временный (мокрый)"}</strong>
            </p>
            <p>
              <span>Настроение</span>
              <strong>{state.onDuty ? "на посту, но в полотенце" : "намыливается, но бдителен"}</strong>
            </p>
          </div>
          <div className="vp-pass-stamp">
            <Stamp tone="wine" rotate={-7}>
              {state.sworn ? "Присяга принята" : "Ждём присягу"}
            </Stamp>
          </div>
        </div>

        <div className="drawer-stats">
          <div>
            <strong>
              {achievements.length}/{ACHIEVEMENTS.length}
            </strong>
            <span>наград</span>
          </div>
          <div>
            <strong>
              {state.visitedCities3D.length}/{CITIES.length}
            </strong>
            <span>городов в 3D</span>
          </div>
          <div>
            <strong>
              {state.duelsWon.length}/{RIVALS.length}
            </strong>
            <span>дуэлей с ИИ</span>
          </div>
          <div>
            <strong>{state.orders.length}</strong>
            <span>заказов в буфете</span>
          </div>
        </div>

        <div className="drawer-wallet">
          <span>
            В кошельке: <strong>{formatKits(state.wallet)}</strong>
          </span>
          <span>
            Долг тёте Вале: <strong>{formatKits(state.debt)}</strong>
          </span>
        </div>

        {!state.sworn ? (
          <button type="button" className="btn btn--primary drawer-main-btn" onClick={takeOffice}>
            Принять присягу и вступить в должность
          </button>
        ) : (
          <div className="drawer-duty">
            <span>Режим работы:</span>
            <div className="segmented">
              <button type="button" className={cls(state.onDuty && "is-active")} aria-pressed={state.onDuty} onClick={() => update({ onDuty: true })}>
                На посту
              </button>
              <button
                type="button"
                className={cls(!state.onDuty && "is-active")}
                aria-pressed={!state.onDuty}
                onClick={() => {
                  update({ onDuty: false });
                  pushToast("Вице-президент ушёл намыливаться. Государство переведено в режим ожидания. Кит пока подумает.", "🫧");
                }}
              >
                Намыливаюсь
              </button>
            </div>
          </div>
        )}

        {nextTask ? (
          <p className="drawer-last-task">
            <span>Последнее поручение</span>«{nextTask.task}» — {nextTask.official.name}
          </p>
        ) : null}

        <div className="achievements-head">
          <h3>Награды и регалии</h3>
          <span>
            {achievements.length} из {ACHIEVEMENTS.length}
          </span>
        </div>
        <div className="achievement-list">
          {ACHIEVEMENTS.map((achievement) => {
            const unlocked = achievements.includes(achievement.id);
            return (
              <div key={achievement.id} className={cls("achievement", unlocked && "is-unlocked")}>
                <span className="achievement-icon" aria-hidden="true">
                  {unlocked ? achievement.icon : <Lock size={17} />}
                </span>
                <div>
                  <strong>{achievement.title}</strong>
                  <p>{achievement.description}</p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="drawer-footer">
          {confirmReset ? (
            <div className="reset-confirm">
              <p>Точно всё обнулить? Награды, заказы, голоса, 3D-маршруты и лайки исчезнут. Кит говорит, что так и было. Доширак в буфете, впрочем, останется.</p>
              <div>
                <button
                  type="button"
                  className="btn btn--primary btn--sm"
                  onClick={() => {
                    reset();
                    setConfirmReset(false);
                  }}
                >
                  Да, начать заново
                </button>
                <button type="button" className="btn btn--ghost btn--sm" onClick={() => setConfirmReset(false)}>
                  Нет, я ещё не всё попробовал(а)
                </button>
              </div>
            </div>
          ) : (
            <button type="button" className="btn btn--ghost btn--sm" onClick={() => setConfirmReset(true)}>
              <RotateCcw size={16} aria-hidden="true" /> Сбросить прогресс
            </button>
          )}
        </div>
      </aside>
    </div>,
    document.body,
  );
}
