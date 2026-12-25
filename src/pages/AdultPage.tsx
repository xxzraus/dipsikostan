import { useState } from "react";
import { Eye, LockKeyhole, MoonStar, ShieldAlert } from "lucide-react";
import { PageHead, Stamp } from "../components";
import { ADULT_BUDGET, ADULT_EXCUSES, ADULT_ORACLE, ADULT_RULES } from "../data";
import { celebrate, useApp } from "../state";
import { cls, formatKits, pickOne } from "../utils";

const CHILD_ACTIVITIES = [
  { emoji: "🐝", title: "Уважай пчёлок", text: "Пчёлки хорошие. Если ты их уважаешь, они тебя не тронут. Проверено Китом." },
  { emoji: "🥕", title: "Съешь морковку", text: "Черемша говорит, что в 1986-м морковка была вкуснее. Она говорит так про всё." },
  { emoji: "🧩", title: "Собери 6 и 7", text: "Сложи 6 и 7 вместе. Получится 67. Только не говори 13 — это не наша цифра." },
  { emoji: "🎨", title: "Нарисуй Кита", text: "Синий, большой, в короне. Если получилось похоже на Гемини — сотри лишние пальцы." },
];

const CREDIT_TOASTS = [
  "Кредит на доширак одобрен! Ставка — 6,7% в минуту. Вы даже не успели прочитать договор, а он уже закончился.",
  "Банк «Бурмалда» одобрил ещё один кредит. На этот раз вы взяли доширак, чтобы отметить предыдущий кредит.",
  "Тётя Валя посмотрела на вашу кредитную историю и молча выдала 670 китов. Это было больнее любых процентов.",
];

const DEBTORS_TOASTS = [
  "Здравствуйте, меня зовут бро, и я должен тёте Вале. Все хором: «Здравствуй, бро!»",
  "Первый шаг — признать долг. Второй — сделать вид, что не помнишь. Третий — занять ещё 670 у тёти Вали.",
  "Клуб анонимных должников прошёл успешно. Правда, за аренду зала теперь тоже надо платить. С вас 67 китов.",
];

export function AdultPage() {
  const { state, update, pushToast, celebrate: fire } = useApp();
  const [underageMode, setUnderageMode] = useState(false);
  const [oracle, setOracle] = useState<string | null>(null);
  const [excuse, setExcuse] = useState<string | null>(null);

  const unlock = () => {
    update({ adultUnlocked: true });
    setUnderageMode(false);
    fire();
    pushToast(
      "Шлагбаум поднят. Добро пожаловать во взрослый Дипсикостан — страну, где после 03:00 всё ещё работает только совесть. И 24/7.",
      "🔞",
    );
  };

  const nextOracle = () => {
    let next = pickOne(ADULT_ORACLE);
    if (ADULT_ORACLE.length > 1 && next === oracle) next = ADULT_ORACLE[(ADULT_ORACLE.indexOf(next) + 1) % ADULT_ORACLE.length];
    setOracle(next);
  };

  const nextExcuse = () => {
    let next = pickOne(ADULT_EXCUSES);
    if (ADULT_EXCUSES.length > 1 && next === excuse) next = ADULT_EXCUSES[(ADULT_EXCUSES.indexOf(next) + 1) % ADULT_EXCUSES.length];
    setExcuse(next);
  };

  return (
    <div className="page page-adult">
      <div className="container">
        <PageHead
          kicker="Ночной Дипсикостан · строго 18+"
          title={
            <>
              После <span className="title-underline">03:00</span>
            </>
          }
          lead="Взрослый раздел для тех, кто уже умеет считать 6 + 7 = 67, но ещё не умеет отказывать себе в кредите на доширак. Здесь гадалка, генератор отмазок, бухгалтерия без цензуры и клуб анонимных должников. Никакой эротики — только последствия взрослой жизни."
          note={
            <div className="adult-note">
              <Stamp tone="tomato" rotate={-5}>
                18+ сатира
              </Stamp>
              <p>Всё вымышлено. Любые совпадения с вашей кредитной историей случайны. Кроме тех, которые нет.</p>
            </div>
          }
        />

        {!state.adultUnlocked ? (
          <section className="adult-gate" aria-labelledby="adult-gate-title">
            <div className="adult-gate-stripes" aria-hidden="true" />
            <div className="adult-gate-card">
              {!underageMode ? (
                <>
                  <span className="adult-gate-icon" aria-hidden="true">
                    <LockKeyhole size={40} />
                  </span>
                  <span className="adult-gate-sign" aria-hidden="true">
                    18+
                  </span>
                  <h2 id="adult-gate-title">Шлагбаум взросления</h2>
                  <p>
                    Дальше — разговоры про «после вчерашнего», кредиты на доширак, ночные звонки бывшим и то, что вы
                    обещали себе никогда не повторять. Уверены, что вам уже есть 18? Кит поверит на слово. Он всем верит.
                  </p>
                  <div className="adult-gate-actions">
                    <button type="button" className="btn btn--primary btn--lg" onClick={unlock}>
                      <Eye size={19} aria-hidden="true" /> Мне есть 18
                    </button>
                    <button type="button" className="btn btn--ghost btn--lg" onClick={() => setUnderageMode(true)}>
                      Мне меньше 18
                    </button>
                  </div>
                  <p className="adult-gate-fine">
                    Подсказка: если вы ещё не умеете считать до 03:00 — вам точно сюда нельзя. Хотя ладно, заходите.
                  </p>
                </>
              ) : (
                <>
                  <span className="adult-gate-icon adult-gate-icon--child" aria-hidden="true">
                    🐝
                  </span>
                  <h2 id="adult-gate-title">Детский режим: «Уважай пчёлок»</h2>
                  <p>
                    Никаких кредитов, ночных звонков и разговоров про «после вчерашнего». Вместо этого — полезные
                    активности, одобренные Министерством уважения к пчёлкам. Вот что можно делать, пока вам нет 18:
                  </p>
                  <div className="adult-child-grid">
                    {CHILD_ACTIVITIES.map((activity) => (
                      <div key={activity.title} className="adult-child-card">
                        <span aria-hidden="true">{activity.emoji}</span>
                        <strong>{activity.title}</strong>
                        <p>{activity.text}</p>
                      </div>
                    ))}
                  </div>
                  <div className="adult-gate-actions">
                    <button type="button" className="btn btn--butter btn--lg" onClick={unlock}>
                      Я соврал(а), мне 18
                    </button>
                    <button type="button" className="btn btn--ghost btn--lg" onClick={() => setUnderageMode(false)}>
                      Назад к шлагбауму
                    </button>
                  </div>
                  <p className="adult-gate-fine">Нажмёте «Я соврал(а)» — Кит запишет это в указ. Он всё записывает. Иногда даже читает.</p>
                </>
              )}
            </div>
            <div className="adult-gate-stripes" aria-hidden="true" />
          </section>
        ) : (
          <div className="adult-content">
            <section className="adult-warning" role="note" aria-label="Предупреждение">
              <span className="adult-warning-icon" aria-hidden="true">
                <ShieldAlert size={28} />
              </span>
              <div>
                <Stamp tone="tomato" rotate={-3}>
                  Пропуск подтверждён
                </Stamp>
                <h2>Вы внутри. Расслабьтесь, здесь все взрослые</h2>
                <p>
                  Взрослый Дипсикостан — это не то, о чём вы подумали. Это страна, где после 03:00 выясняется, что
                  каждый второй взял доширак в кредит, каждый первый ждёт концерт Канье, а бухгалтерия давно всё знает.
                  Юмор местами солёный, крепкий и с матом по делу. Ничего запрещённого: только сатира,
                  самоирония и кредитные обязательства.
                </p>
              </div>
            </section>

            <section className="adult-rules" aria-labelledby="adult-rules-title">
              <div className="section-head section-head--tight">
                <div>
                  <p className="page-kicker">Ночной устав</p>
                  <h2 id="adult-rules-title">Пять правил, которые начинаешь понимать после 03:00</h2>
                </div>
                <p>Правила обязательны к прочтению. К исполнению — по желанию. Кит говорит, что так честнее.</p>
              </div>
              <ol className="adult-rules-grid">
                {ADULT_RULES.map((rule, index) => (
                  <li key={rule}>
                    <span className="adult-rule-number" aria-hidden="true">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <p>{rule}</p>
                  </li>
                ))}
              </ol>
            </section>

            <div className="adult-tools">
              <section className="adult-tool adult-tool--oracle" aria-labelledby="adult-oracle-title">
                <div className="adult-tool-head">
                  <span className="adult-tool-emoji" aria-hidden="true">
                    🔮
                  </span>
                  <div>
                    <span className="small-tag">Интерактивная гадалка</span>
                    <h2 id="adult-oracle-title">Когда это закончится?</h2>
                  </div>
                </div>
                <p>
                  Универсальный вопрос для взрослого Дипсикостана: когда закончится концерт Канье, кредит, совещание,
                  понедельник или эта бурмалда? Гадалка знает. Гадалка всегда знает.
                </p>
                {oracle ? (
                  <blockquote className="adult-result" aria-live="polite">
                    <span>Гадалка говорит:</span>«{oracle}»
                  </blockquote>
                ) : (
                  <div className="adult-result adult-result--empty">Пока гадалка молчит и смотрит на ваш кошелёк.</div>
                )}
                <button type="button" className="btn btn--primary" onClick={nextOracle}>
                  Спросить гадалку
                </button>
              </section>

              <section className="adult-tool adult-tool--excuses" aria-labelledby="adult-excuses-title">
                <div className="adult-tool-head">
                  <span className="adult-tool-emoji" aria-hidden="true">
                    🎭
                  </span>
                  <div>
                    <span className="small-tag">Генератор отмазок</span>
                    <h2 id="adult-excuses-title">Почему ты не пришёл(ла)?</h2>
                  </div>
                </div>
                <p>
                  Опоздали на работу, не пришли на день рождения, не ответили бывшему? Не беда. Нажмите кнопку — и
                  Дипсикостан придумает за вас. Отмазки одобрены Министерством бурмалды.
                </p>
                {excuse ? (
                  <blockquote className="adult-result" aria-live="polite">
                    <span>Ваша официальная версия:</span>«{excuse}»
                  </blockquote>
                ) : (
                  <div className="adult-result adult-result--empty">Здесь появится отмазка. Если не появилась — скажите, что так и задумано.</div>
                )}
                <button type="button" className="btn btn--primary" onClick={nextExcuse}>
                  Сгенерировать отмазку
                </button>
              </section>

              <section className="adult-tool adult-tool--budget" aria-labelledby="adult-budget-title">
                <div className="adult-tool-head">
                  <span className="adult-tool-emoji" aria-hidden="true">
                    🧾
                  </span>
                  <div>
                    <span className="small-tag">Куда ушли ваши киты</span>
                    <h2 id="adult-budget-title">Бухгалтерия без цензуры</h2>
                  </div>
                </div>
                <p>
                  Официально это называется «расходы домохозяйства». Неофициально — «куда ушли деньги, которые я
                  откладывал(а) на что-то важное». Откройте, если готовы.
                </p>
                <details className="adult-budget">
                  <summary>Показать бухгалтерию без цензуры</summary>
                  <ul> 
                    {ADULT_BUDGET.map((row) => (
                      <li key={row.label}>
                        <div>
                          <strong>{row.label}</strong>
                          <span>{row.value.toString().replace(".", ",")}%</span>
                        </div>
                        <div className="adult-budget-bar" aria-hidden="true">
                          <span style={{ width: `${Math.min(100, row.value)}%` }} />
                        </div>
                        <p>{row.note}</p>
                      </li>
                    ))}
                  </ul>
                  <p className="adult-budget-total">
                    Итого: 100% ваших китов уже кому-то принадлежат. Скорее всего — тёте Вале. Она не переживает: ваш долг
                    записан в блокнот. Блокнот, правда, потерян. Но долг — нет.
                  </p>
                </details>
              </section>

              <section className="adult-tool adult-tool--stats" aria-labelledby="adult-stats-title">
                <div className="adult-tool-head">
                  <span className="adult-tool-emoji" aria-hidden="true">
                    📊
                  </span>
                  <div>
                    <span className="small-tag">Статистика 6,7</span>
                    <h2 id="adult-stats-title">Цифры, которые лучше не проверять</h2>
                  </div>
                </div>
                <div className="adult-stat-grid">
                  <div>
                    <strong>6,7 млн</strong>
                    <span>человек сказали, что уже выходят. Выходят до сих пор.</span>
                  </div>
                  <div>
                    <strong>7 из 10</strong>
                    <span>после 03:00 уверены, что завтра точно начнут новую жизнь. К 14:00 остаётся 6.</span>
                  </div>
                  <div>
                    <strong>0,67%</strong>
                    <span>помнят, зачем открыли приложение 24/7. Остальные просто листают.</span>
                  </div>
                  <div>
                    <strong>67%</strong>
                    <span>долгов оформлены под честное слово. Честное слово проверке не подлежит.</span>
                  </div>
                </div>
                <p className="adult-tool-foot">
                  Статистика собрана отделом статистики, который состоит из одного Кита. Он старался. Не проверяйте.
                </p>
              </section>

              <section className="adult-tool adult-tool--credit" aria-labelledby="adult-credit-title">
                <div className="adult-tool-head">
                  <span className="adult-tool-emoji" aria-hidden="true">
                    💳
                  </span>
                  <div>
                    <span className="small-tag">Микрозайм до зарплаты</span>
                    <h2 id="adult-credit-title">Кредит на доширак</h2>
                  </div>
                </div>
                <p>
                  Деньги закончились в среду, а доширак нужен уже вчера? Банк «Бурмалда» одобрит всё. Он даже не
                  спросит, зачем. И вы, кстати, уже должны {state.debt > 0 ? formatKits(state.debt) : "ноль китов — пока что"}.
                </p>
                <button
                  type="button"
                  className="btn btn--butter"
                  onClick={() => pushToast(pickOne(CREDIT_TOASTS), "💳")}
                >
                  Оформить ещё один кредит
                </button>
                <p className="adult-tool-foot">
                  Это шуточная кнопка: настоящий долг перед тётей Валей растёт только в Госбуфете. Здесь он растёт
                  только в вашей душе.
                </p>
              </section>

              <section className="adult-tool adult-tool--club" aria-labelledby="adult-club-title">
                <div className="adult-tool-head">
                  <span className="adult-tool-emoji" aria-hidden="true">
                    🫂
                  </span>
                  <div>
                    <span className="small-tag">Встреча по средам после 03:00</span>
                    <h2 id="adult-club-title">Клуб анонимных должников</h2>
                  </div>
                </div>
                <p>
                  Здесь не осуждают. Здесь просто напоминают. Тётя Валя ведёт собрание, Кит — протокол, а Черемша
                  рассказывает, как в 1986-м занимали до зарплаты у соседки и не считали это проблемой.
                </p>
                <div className="adult-debtors">
                  <span>🐋 Кит — должен 67 китов сам себе</span>
                  <span>🦁 Черемша — должна всем, но она не признаёт</span>
                  <span>🤖 Клод — не должен, но извиняется</span>
                </div>
                <button type="button" className="btn btn--primary" onClick={() => pushToast(pickOne(DEBTORS_TOASTS), "🫂")}>
                  Я тоже должен(на). Признать
                </button>
              </section>
            </div>

            <section className="adult-night" aria-labelledby="adult-night-title">
              <MoonStar size={28} aria-hidden="true" />
              <div>
                <h2 id="adult-night-title">Ночной Дипсикостан: что реально работает после 03:00</h2>
                <p>
                  Только три вещи: Госбуфет «Сикс-Севевен» 24/7, ларёк на парковке и ваша фантазия. Клуб «После 03:00»,
                  кстати, тоже открыт — но там все делают вид, что не замечают друг друга. Это не эротика, это этикет.
                </p>
              </div>
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
