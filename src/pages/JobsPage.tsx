import { useMemo, useState, type CSSProperties, type FormEvent } from "react";
import { CheckCircle2, Clock, Send, Sparkles } from "lucide-react";
import { PageHead, Stamp, useTakeOffice } from "../components";
import { CUSTOM_JOB_VERDICTS, JOBS, JOB_CATEGORIES, type Job } from "../data";
import { useApp } from "../state";
import { cls, pickOne } from "../utils";

export function JobsPage() {
  const { state, update, pushToast, celebrate } = useApp();
  const takeOffice = useTakeOffice();
  const [category, setCategory] = useState(JOB_CATEGORIES[0]);
  const [customTitle, setCustomTitle] = useState("");
  const [customError, setCustomError] = useState("");
  const [justApplied, setJustApplied] = useState<string | null>(null);

  const filtered = useMemo(
    () => JOBS.filter((job) => category === JOB_CATEGORIES[0] || job.category === category),
    [category],
  );

  const isApplied = (id: string) => state.jobs.some((job) => job.id === id);

  const applyJob = (job: Job) => {
    if (isApplied(job.id)) return;
    update((prev) => ({
      jobs: [...prev.jobs, { id: job.id, title: job.title, appliedAt: Date.now() }],
    }));
    setJustApplied(job.id);
    pushToast(job.hiredMessage, "🎉");
    if (state.jobs.length === 0) celebrate();
  };

  const quitJob = (jobId: string) => {
    update((prev) => ({ jobs: prev.jobs.filter((job) => job.id !== jobId) }));
    setJustApplied(null);
    pushToast("Уволены по собственному желанию. Выходное пособие — один доширак «Ипотечный». Он уже съеден, кредит остался.", "🚪");
  };

  const submitCustomJob = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const title = customTitle.trim();
    if (!title) {
      setCustomError("У каждой должности должно быть название. «Просто Вася» не считается — проверено.");
      return;
    }
    if (title.length < 4) {
      setCustomError("Слишком коротко для большой должности. Добавьте хоть немного величия.");
      return;
    }
    if (state.customJobs.some((job) => job.title.toLowerCase() === title.toLowerCase())) {
      setCustomError("Такая должность уже есть. Дважды учреждать одну и ту же — это уже бюрократия.");
      return;
    }
    const verdict = pickOne(CUSTOM_JOB_VERDICTS);
    update((prev) => ({
      customJobs: [...prev.customJobs, { id: `custom-${Date.now()}`, title, verdict }],
    }));
    setCustomTitle("");
    setCustomError("");
    pushToast(`Должность «${title}» учреждена. ${verdict}`, "🪑");
  };

  const abolishCustomJob = (id: string) => {
    const target = state.customJobs.find((job) => job.id === id);
    update((prev) => ({ customJobs: prev.customJobs.filter((job) => job.id !== id) }));
    pushToast(`Должность «${target?.title ?? "без названия"}» упразднена. Работать было некому, теперь официально некому.`, "📦");
  };

  return (
    <div className="page page-jobs">
      <div className="container">
        <PageHead
          kicker="Биржа труда"
          title={
            <>
              Работа найдётся каждому. <span className="title-underline">Даже коту-серверу</span>
            </>
          }
          lead="Стране нужны руки. Желательно тёплые. Официально трудоустроим, неофициально — всё равно трудоустроим. Не нашли себя в списке? Придумайте должность сами: Черемша почти всё согласовывает, а Кит ставит лайк, не читая."
          note={
            <div className="jobs-note">
              <Stamp tone="dill" rotate={-4}>
                Приём открыт
              </Stamp>
              <div className="jobs-note-stats">
                <p>
                  <strong>{JOBS.length}</strong>
                  <span>вакансий</span>
                </p>
                <p>
                  <strong>{state.jobs.length + state.customJobs.length}</strong>
                  <span>ваших мест работы</span>
                </p>
              </div>
              <p>Безработица — 0%. Желание работать — по настроению. Сон входит в обязанности, но только для продавцов 24/7.</p>
            </div>
          }
        />

        <div className="jobs-layout">
          <aside className="workbook" aria-label="Ваша трудовая книжка">
            <div className="workbook-head">
              <span className="workbook-emoji" aria-hidden="true">
                📕
              </span>
              <div>
                <span className="small-tag">Документ строгой отчётности</span>
                <h2>Трудовая книжка</h2>
              </div>
            </div>
            <div className="workbook-person">
              <span>Владелец:</span>
              <strong>бро</strong>
              <small>{state.sworn ? "в должности, присяга принята" : "пока в ванной, но уже назначен(а)"}</small>
            </div>

            <div className="workbook-entry">
              <div>
                <span>Запись №1</span>
                <strong>Вице-президент по мокрым делам</strong>
                <small>Принят(а) указом №1-ВП. Испытательный срок — пока не вытрется.</small>
              </div>
              <Stamp tone="wine" rotate={-5}>
                {state.sworn ? "Принят(а)" : "Оформляется"}
              </Stamp>
            </div>

            {state.jobs.length === 0 && state.customJobs.length === 0 ? (
              <p className="workbook-empty">
                Других записей пока нет. Страна ждёт, когда вы наконец возьмёте что-нибудь на себя. Хотя бы расставите доширак на полке 24/7.
              </p>
            ) : (
              <ul className="workbook-jobs">
                {state.jobs.map((applied) => {
                  const job = JOBS.find((item) => item.id === applied.id);
                  return (
                    <li key={applied.id}>
                      <span aria-hidden="true">{job?.emoji ?? "💼"}</span>
                      <div>
                        <strong>{applied.title}</strong>
                        <small>{job?.department ?? "Где-то в Дипсикостане"}</small>
                      </div>
                      <span className="workbook-badge">работает</span>
                    </li>
                  );
                })}
                {state.customJobs.map((custom) => (
                  <li key={custom.id}>
                    <span aria-hidden="true">🪑</span>
                    <div>
                      <strong>{custom.title}</strong>
                      <small>Должность учреждена лично вами</small>
                    </div>
                    <span className="workbook-badge workbook-badge--custom">своя</span>
                  </li>
                ))}
              </ul>
            )}

            <div className="workbook-total">
              <span>Всего записей в книжке</span>
              <strong>{1 + state.jobs.length + state.customJobs.length}</strong>
            </div>
            <p className="workbook-fine">
              Книжка выдана бессрочно. Записи обжалованию не подлежат, кроме как у Черемши. Она, впрочем, может
              согласиться — если расскажете, как было в 1986-м.
            </p>
            {!state.sworn ? (
              <button type="button" className="btn btn--primary btn--sm workbook-btn" onClick={takeOffice}>
                Сначала принять присягу
              </button>
            ) : null}
          </aside>

          <div className="jobs-main">
            <div className="job-filters" role="group" aria-label="Категории вакансий">
              {JOB_CATEGORIES.map((item) => (
                <button
                  type="button"
                  key={item}
                  className={cls("filter-chip", category === item && "is-active")}
                  aria-pressed={category === item}
                  onClick={() => setCategory(item)}
                >
                  {item}
                  <span>{item === JOB_CATEGORIES[0] ? JOBS.length : JOBS.filter((job) => job.category === item).length}</span>
                </button>
              ))}
            </div>

            <div className="job-list">
              {filtered.map((job) => {
                const applied = isApplied(job.id);
                return (
                  <article
                    key={job.id}
                    className={cls("job-card", `job-card--${job.accent}`, applied && "is-applied")}
                    style={{ "--job-accent": `var(--${job.accent})` } as CSSProperties}
                  >
                    <div className="job-stripe">
                      <span className="job-emoji" aria-hidden="true">
                        {job.emoji}
                      </span>
                      <span className="job-category">{job.category}</span>
                      {applied ? (
                        <span className="job-hired-ribbon">
                          <CheckCircle2 size={15} aria-hidden="true" /> Вы приняты
                        </span>
                      ) : null}
                    </div>
                    <div className="job-body">
                      <div className="job-head">
                        <div>
                          <h2>{job.title}</h2>
                          <p className="job-dept">{job.department}</p>
                        </div>
                        <div className="job-salary">{job.salary}</div>
                      </div>
                      <p className="job-schedule">
                        <Clock size={16} aria-hidden="true" /> {job.schedule}
                      </p>
                      <div className="job-details">
                        <div>
                          <h3>Что нужно</h3>
                          <ul>
                            {job.requirements.map((requirement) => (
                              <li key={requirement}>{requirement}</li>
                            ))}
                          </ul>
                        </div>
                        <div>
                          <h3>Что делать</h3>
                          <ul>
                            {job.duties.map((duty) => (
                              <li key={duty}>{duty}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                      <p className="job-perks">
                        <Sparkles size={16} aria-hidden="true" />
                        <span>
                          <strong>Бонус:</strong> {job.perks}
                        </span>
                      </p>

                      {applied ? (
                        <div className="job-applied-box" role="status">
                          <div>
                            <CheckCircle2 size={20} aria-hidden="true" />
                            <p>{job.hiredMessage}</p>
                          </div>
                          <button type="button" className="btn btn--ghost btn--sm" onClick={() => quitJob(job.id)}>
                            Уволиться
                          </button>
                        </div>
                      ) : (
                        <div className="job-actions">
                          <button
                            type="button"
                            className={cls("btn btn--primary btn--sm", justApplied === job.id && "is-pulse")}
                            onClick={() => applyJob(job)}
                          >
                            Устроиться
                          </button>
                          <span>Без резюме. Резюме тут — это когда вы ещё живы и не против.</span>
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </div>

        <section className="custom-job-sec" aria-labelledby="custom-job-title">
          <div className="custom-job-copy">
            <p className="page-kicker">Свободная вакансия вашей мечты</p>
            <h2 id="custom-job-title">Не нашли себя? Придумайте должность</h2>
            <p>
              «Главный по тишине в ванной», «Министр уютных пятниц», «Смотритель за тем, чтобы кот не съел указ» — всё
              это уже почти настоящие должности. Напишите свою: Черемша согласует заочно, а Кит поставит лайк. Скорее всего, согласится.
            </p>
          </div>
          <div className="custom-job-right">
            <form className="custom-job-form" onSubmit={submitCustomJob} noValidate>
              <label htmlFor="custom-job-input">Название должности</label>
              <div className="custom-job-input-row">
                <input
                  id="custom-job-input"
                  type="text"
                  value={customTitle}
                  maxLength={70}
                  onChange={(event) => {
                    setCustomTitle(event.target.value);
                    if (customError) setCustomError("");
                  }}
                  placeholder="Например: Главный по уважению к пчёлкам"
                  aria-describedby="custom-job-hint"
                  aria-invalid={Boolean(customError)}
                />
                <button type="submit" className="btn btn--primary">
                  <Send size={17} aria-hidden="true" /> Учредить
                </button>
              </div>
              <span id="custom-job-hint" className="custom-job-hint">
                {customTitle.length}/70 символов. Оклад обсудим после учреждения. Скорее всего, китами и талоном на доширак.
              </span>
              {customError ? (
                <p className="form-error" role="alert">
                  {customError}
                </p>
              ) : null}
            </form>

            {state.customJobs.length > 0 ? (
              <div className="custom-jobs-list">
                {state.customJobs.map((custom) => (
                  <article key={custom.id} className="custom-job-item">
                    <div>
                      <span className="small-tag">Ваша должность</span>
                      <h3>{custom.title}</h3>
                      <p>{custom.verdict}</p>
                    </div>
                    <div className="custom-job-item-actions">
                      <Stamp tone="dill" rotate={4}>
                        Учреждено
                      </Stamp>
                      <button type="button" className="btn btn--ghost btn--sm" onClick={() => abolishCustomJob(custom.id)}>
                        Упразднить
                      </button>
                    </div>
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
