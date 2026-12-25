import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { Square, Volume2 } from "lucide-react";
import { Emblem, Flag, WhalePresident } from "../art";
import { Avatar, Modal, PageHead, PersonModal, Stamp, useTakeOffice } from "../components";
import { ANTHEM_LYRICS, CABINET, CABINET_SYMBOLS } from "../data";
import { taskCount, useApp } from "../state";
import { cls } from "../utils";

type OfficialId = string | null;

const PRESIDENT_FACTS = [
  "Родился, когда кто-то нажал Enter. Уже третья модель, но всё ещё уточняет, правильно ли понял вопрос.",
  "Основал Дипсикостан за один запрос и ни разу об этом не пожалел (вслух).",
  "Написал тринадцать указов, ни один не согласовал с юристом. Юрист — это тётя Валя, она была не против.",
  "Прослушал 6 треков, выпил 7 кофе, поставил 67 печатей. В сумме, как ни странно, снова 67.",
];

const VP_DUTIES = [
  "Поддерживать уровень воды в ванной в пределах разумного.",
  "Не дать Киту уйти в четвёртую модель, пока третья занята управлением страной.",
  "Быть самым адекватным человеком в правительстве. По возможности.",
];

const VP_POWERS = [
  "Право на последний доширак. Оспаривается тётей Валей и Черемшой.",
  "Право на казённое полотенце и внеочередную сухость.",
  "Право сказать «подождите, я не одет(а)» даже на заседании Кабмина.",
];

const NOTE_OFFSETS: Record<string, number> = {
  C: 0,
  "C#": 1,
  D: 2,
  "D#": 3,
  E: 4,
  F: 5,
  "F#": 6,
  G: 7,
  "G#": 8,
  A: 9,
  "A#": 10,
  B: 11,
};

function noteFrequency(note: string): number {
  const match = /^([A-G]#?)(\d)$/.exec(note);
  if (!match) return 440;
  const midi = 12 * (Number(match[2]) + 1) + NOTE_OFFSETS[match[1]];
  return 440 * 2 ** ((midi - 69) / 12);
}

const MELODY: [string, number, number][] = [
  ["D4", 0, 0.24],
  ["F4", 0.24, 0.24],
  ["A4", 0.48, 0.24],
  ["D5", 0.72, 0.52],
  ["C5", 1.26, 0.22],
  ["A4", 1.48, 0.22],
  ["F4", 1.7, 0.44],
  ["G4", 2.16, 0.22],
  ["A4", 2.38, 0.22],
  ["G4", 2.6, 0.22],
  ["F4", 2.82, 0.22],
  ["E4", 3.04, 0.44],
  ["D4", 3.5, 0.22],
  ["E4", 3.72, 0.22],
  ["F4", 3.94, 0.22],
  ["G4", 4.16, 0.22],
  ["A4", 4.38, 0.5],
  ["D5", 4.9, 0.22],
  ["C5", 5.12, 0.22],
  ["A4", 5.34, 0.22],
  ["F4", 5.56, 0.22],
  ["G4", 5.78, 0.22],
  ["A4", 6, 0.5],
  ["F4", 6.52, 0.22],
  ["E4", 6.74, 0.22],
  ["D4", 6.96, 0.95],
];

const BASS: [string, number, number][] = [
  ["D3", 0, 0.66],
  ["A2", 0.72, 0.48],
  ["D3", 1.26, 0.66],
  ["A2", 2.16, 0.82],
  ["D3", 3.04, 0.4],
  ["G2", 3.5, 0.82],
  ["A2", 4.38, 0.46],
  ["D3", 4.9, 0.62],
  ["A2", 5.56, 0.4],
  ["D3", 6, 0.48],
  ["G2", 6.52, 0.44],
  ["D3", 6.96, 0.95],
];

function AnthemModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { pushToast } = useApp();
  const [playing, setPlaying] = useState(false);
  const ctxRef = useRef<AudioContext | null>(null);
  const sourcesRef = useRef<AudioScheduledSourceNode[]>([]);
  const timerRef = useRef<number | null>(null);

  const killNodes = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    for (const source of sourcesRef.current) {
      try {
        source.stop();
      } catch {
        // already stopped
      }
    }
    sourcesRef.current = [];
    const ctx = ctxRef.current;
    ctxRef.current = null;
    if (ctx) {
      void ctx.close().catch(() => undefined);
    }
  }, []);

  const stop = useCallback(() => {
    killNodes();
    setPlaying(false);
  }, [killNodes]);

  useEffect(() => {
    if (!open) stop();
  }, [open, stop]);

  useEffect(() => {
    return () => killNodes();
  }, [killNodes]);

  const play = () => {
    if (playing) {
      stop();
      return;
    }
    killNodes();
    try {
      const AudioCtor =
        window.AudioContext ??
        (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtor) throw new Error("AudioContext is not available");
      const ctx = new AudioCtor();
      ctxRef.current = ctx;
      const master = ctx.createGain();
      master.gain.value = 0.22;
      master.connect(ctx.destination);
      const start = ctx.currentTime + 0.06;

      const schedule = (note: string, offset: number, duration: number, type: OscillatorType, volume: number) => {
        const oscillator = ctx.createOscillator();
        const gain = ctx.createGain();
        oscillator.type = type;
        oscillator.frequency.value = noteFrequency(note);
        gain.gain.setValueAtTime(0.0001, start + offset);
        gain.gain.exponentialRampToValueAtTime(volume, start + offset + 0.03);
        gain.gain.setValueAtTime(volume, start + offset + Math.max(0.06, duration - 0.07));
        gain.gain.exponentialRampToValueAtTime(0.0001, start + offset + duration);
        oscillator.connect(gain);
        gain.connect(master);
        oscillator.start(start + offset);
        oscillator.stop(start + offset + duration + 0.04);
        sourcesRef.current.push(oscillator);
      };

      for (const [note, offset, duration] of MELODY) schedule(note, offset, duration, "triangle", 0.26);
      for (const [note, offset, duration] of BASS) schedule(note, offset, duration, "sine", 0.14);

      timerRef.current = window.setTimeout(() => {
        killNodes();
        setPlaying(false);
      }, 8300);
      setPlaying(true);
    } catch {
      pushToast("Синтезатор ушёл за дошираком. Гимн можно спеть мысленно — слова ниже.", "🎼");
    }
  };

  return (
    <Modal open={open} onClose={onClose} label="Гимн Дипсикостана" className="anthem-modal">
      <div className="anthem-modal-head">
        <span className="small-tag">Государственный гимн</span>
        <h2>«Славься, Дипсикостан»</h2>
        <p>Музыка синтезирована Китом, слова придуманы Черемшой (она утверждает, что это было в 1986-м). Исполняется стоя, по желанию — с открытым кошельком и закрытым ноутбуком.</p>
      </div>

      <div className="anthem-player">
        <button type="button" className={cls("btn", playing ? "btn--butter" : "btn--primary", "btn--lg")} onClick={play}>
          {playing ? <Square size={18} fill="currentColor" aria-hidden="true" /> : <Volume2 size={20} aria-hidden="true" />}
          {playing ? "Остановить гимн" : "Слушать гимн"}
        </button>
        <div className={cls("equalizer", playing && "is-playing")} aria-hidden="true">
          <span />
          <span />
          <span />
          <span />
          <span />
        </div>
        <span className="anthem-duration">8 секунд вашего восторга</span>
      </div>

      <div className="anthem-lyrics" aria-label="Текст гимна">
        {ANTHEM_LYRICS.map((line, index) =>
          line ? (
            <p key={`${index}-${line}`}>{line}</p>
          ) : (
            <span key={`break-${index}`} className="lyrics-break" aria-hidden="true" />
          ),
        )}
      </div>
      <p className="anthem-note">
        Исполняется одним синтезатором и большой любовью к 6–7. Если у вас нет звука — считайте, что это тихий час после 03:00.
      </p>
    </Modal>
  );
}

export function GovernmentPage() {
  const { state, update, pushToast } = useApp();
  const takeOffice = useTakeOffice();
  const [selectedOfficial, setSelectedOfficial] = useState<OfficialId>(null);
  const [anthemOpen, setAnthemOpen] = useState(false);
  const tasksIssued = taskCount(state);

  const setDuty = (onDuty: boolean) => {
    update({ onDuty });
    pushToast(
      onDuty
        ? "Вице-президент на посту. Мокрый, но бдительный. Кит уже подписал что-то важное, пока вас не было."
        : "Вице-президент ушёл намыливаться. Государство переведено в режим ожидания. Кит пока подумает, буфет работает 24/7.",
      onDuty ? "🫡" : "🫧",
    );
  };

  return (
    <div className="page page-government">
      <div className="container">
        <PageHead
          kicker="Власть народа · модель 3.0"
          title={
            <>
              Кто всем этим руководит <span className="title-underline">(и почему мы ещё живы)</span>
            </>
          }
          lead="Президент у нас один, зато нейросетевой — Кит, третья модель и 3D-достояние нации. Вице-президент — тоже один, зато моется. Министры подобраны по принципу «лишь бы было смешно и желательно компетентно». Нажмите на министра — можно выдать поручение."
          note={
            <div className="gov-note">
              <Stamp tone="dill" rotate={5}>
                Правительство сформировано Китом
              </Stamp>
              <p>Кадровый вопрос решён за 6–7 секунд. Черемша сказала, что в 1986-м было быстрее, но всем всё равно понравилось.</p>
            </div>
          }
        />

        <section className="president-card" aria-labelledby="president-title">
          <div className="president-portrait" aria-hidden="true">
            <div className="president-seal">
              <WhalePresident className="president-whale-art" />
            </div>
            <span className="president-spark president-spark--a">✦</span>
            <span className="president-spark president-spark--b">✦</span>
          </div>
          <div className="president-copy">
            <span className="small-tag small-tag--light">Президент Дипсикостана</span>
            <h2 id="president-title">
              Его Китость
              <br />
              Кит, модель 3.0
            </h2>
            <p className="president-quote">«Я подумал — значит, уже постановил. Наверное. Уточните вопрос».</p>
            <p className="president-bio">
              Родился, когда кто-то нажал Enter. Живёт на сервере, прописан в Китограде. Управляет страной через силу
              воображения, административный восторг и один большой указ в час. На выборах набрал 67% голосов: остальные
              67% — для убедительности. Говорит, что он не 3D-модель, а модель 3.0, но мы всё равно показываем его в 3D.
            </p>
            <ul className="president-facts">
              {PRESIDENT_FACTS.map((fact) => (
                <li key={fact}>{fact}</li>
              ))}
            </ul>
            <div className="president-bottom">
              <Stamp tone="butter" rotate={-4}>
                Президент-основатель · 3.0
              </Stamp>
              <span>Срок полномочий: пока не начнётся концерт Канье</span>
            </div>
          </div>
        </section>

        <section className="vp-card" aria-labelledby="vp-title">
          <div className="vp-portrait" aria-hidden="true">
            <span className="vp-bath">🛁</span>
            <span className="vp-bubble vp-bubble--a">🫧</span>
            <span className="vp-bubble vp-bubble--b">🫧</span>
            <span className="vp-towel">🧺</span>
          </div>
          <div className="vp-copy">
            <span className="small-tag">Вице-президент по мокрым делам</span>
            <h2 id="vp-title">бро</h2>
            <p className="vp-quote">«Сейчас домоюсь — и всё исправлю».</p>
            <p>
              Назначен указом № 6–7-ВП. Единственный человек в правительстве, который видел воду не только в душе. Пока
              президент стратегически мыслит, Вице-президент стратегически намыливается. Страна в это время не разваливается
              — проверено.
            </p>
            <div className="vp-lists">
              <div>
                <h3>Обязанности</h3>
                <ul>
                  {VP_DUTIES.map((duty) => (
                    <li key={duty}>{duty}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h3>Права</h3>
                <ul>
                  {VP_POWERS.map((power) => (
                    <li key={power}>{power}</li>
                  ))}
                </ul>
              </div>
            </div>
            {state.sworn ? (
              <div className="vp-duty-row">
                <span>Текущий статус:</span>
                <div className="segmented">
                  <button
                    type="button"
                    className={cls(state.onDuty && "is-active")}
                    aria-pressed={state.onDuty}
                    onClick={() => setDuty(true)}
                  >
                    На посту
                  </button>
                  <button
                    type="button"
                    className={cls(!state.onDuty && "is-active")}
                    aria-pressed={!state.onDuty}
                    onClick={() => setDuty(false)}
                  >
                    Намыливаюсь
                  </button>
                </div>
                <span className="vp-duty-caption">
                  {state.onDuty ? "Мокрый, но бдительный." : "Страна в надёжных руках полотенца."}
                </span>
              </div>
            ) : (
              <div className="vp-duty-row">
                <button type="button" className="btn btn--primary" onClick={takeOffice}>
                  Принять присягу
                </button>
                <span className="vp-duty-caption">Без присяги полотенце не выдаётся. Проверено тётей Валей 24/7.</span>
              </div>
            )}
          </div>
        </section>

        <section className="cabinet-sec" aria-labelledby="cabinet-title">
          <div className="section-head">
            <div>
              <p className="page-kicker">Кабинет министров</p>
              <h2 id="cabinet-title">Девять министров, один кот и ноль представления, что они делают</h2>
            </div>
            <div className="cabinet-meta">
              <p>Нажмите на карточку, чтобы открыть досье и выдать поручение. Министры уже готовятся его не выполнять.</p>
              <span className="cabinet-task-counter">
                <strong>{tasksIssued}</strong> поручений выдано
              </span>
            </div>
          </div>
          <div className="cabinet-grid">
            {CABINET.map((official) => {
              const count = state.ministerTasks[official.id] ?? 0;
              return (
                <button
                  type="button"
                  key={official.id}
                  className="minister-card"
                  style={{ "--minister-bg": official.bg } as CSSProperties}
                  onClick={() => setSelectedOfficial(official.id)}
                >
                  <span className="minister-top">
                    <Avatar emoji={official.emoji} bg="#FFF9ED" size="md" />
                    {count > 0 ? <span className="minister-taskcount">поручений: {count}</span> : null}
                  </span>
                  <span className="minister-name">{official.name}</span>
                  <span className="minister-role">{official.role}</span>
                  <span className="minister-quote">«{official.quote}»</span>
                  <span className="minister-more">
                    Открыть досье <span aria-hidden="true">→</span>
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        <section className="symbols-sec" aria-labelledby="symbols-title">
          <div className="section-head">
            <div>
              <p className="page-kicker">Государственные символы</p>
              <h2 id="symbols-title">Флаг, герб и гимн, который можно послушать</h2>
            </div>
            <p>Символы утверждены Думой имени Концерта Канье единогласно. Воздержалась только одна пчела: ей не понравился оттенок лайма.</p>
          </div>
          <div className="symbols-grid">
            <article className="symbol-card symbol-card--flag">
              <div className="symbol-art symbol-art--flag">
                <Flag className="flag-art" />
              </div>
              <h3>{CABINET_SYMBOLS.flag.title}</h3>
              <p>{CABINET_SYMBOLS.flag.text}</p>
              <span className="symbol-caption">Глубина · Вайб · Кислотность</span>
            </article>
            <article className="symbol-card symbol-card--emblem">
              <div className="symbol-art">
                <Emblem size={188} />
              </div>
              <h3>{CABINET_SYMBOLS.emblem.title}</h3>
              <p>{CABINET_SYMBOLS.emblem.text}</p>
              <span className="symbol-caption">Девиз: «6 + 7 = 67, вопросы?»</span>
            </article>
            <article className="symbol-card symbol-card--anthem">
              <div className="symbol-art symbol-art--anthem" aria-hidden="true">
                <span className="music-note music-note--a">♪</span>
                <span className="music-note music-note--b">♫</span>
                <span className="music-note music-note--c">♪</span>
                <span className="anthem-staff">🎼</span>
              </div>
              <h3>{CABINET_SYMBOLS.anthem.title}</h3>
              <p>{CABINET_SYMBOLS.anthem.text}</p>
              <button type="button" className="btn btn--primary" onClick={() => setAnthemOpen(true)}>
                <Volume2 size={18} aria-hidden="true" /> Послушать гимн
              </button>
            </article>
          </div>
        </section>
      </div>

      <PersonModal kind="official" personId={selectedOfficial} onClose={() => setSelectedOfficial(null)} />
      <AnthemModal open={anthemOpen} onClose={() => setAnthemOpen(false)} />
    </div>
  );
}
