import { useState, type FormEvent } from "react";
import { Stethoscope } from "lucide-react";
import { Emblem } from "../art";
import { Avatar, PageHead, Stamp } from "../components";
import { AMBULANCE_MESSAGES, DOCTORS, SYMPTOMS } from "../data";
import { useApp } from "../state";
import { cls, dateLabel, pickOne } from "../utils";

const ADVICE = [
  "Не ставьте будильник на понедельник. Он всё равно не спит.",
  "Ешьте доширак медленно. Он этого заслужил. Кредит — нет.",
  "Если болит — покажите врачу. Если не болит — покажите Киту, пусть тоже посмотрит.",
  "Рассол утром не заменяет завтрак, но делает его достойнее.",
  "Тихий час — лучшее лекарство. Побочный эффект: вы выспитесь. Такое бывает.",
  "Не читайте новости перед сном. Особенно наши. Особенно после 03:00.",
  "Если чувствуете, что всё идёт по плану, — проверьте пульс. Возможно, вы просто голодны.",
  "Прогулка на свежем воздухе полезна. Но если на улице Клод, лучше наденьте шапку и не вступайте в дискуссию.",
  "Уважайте пчёлок. Это не совет, это назначение.",
];

const MEDICAL_FACTS = [
  { value: "36,7°", label: "средняя температура по больнице. Плюс-минус рассол" },
  { value: "100%", label: "пациентов получили хотя бы один огурец" },
  { value: "6–7", label: "минут длится приём. По документам. На деле — пока не расскажет Черемша" },
];

export function MedicinePage() {
  const { state, update, pushToast } = useApp();
  const [selectedSymptomId, setSelectedSymptomId] = useState<string | null>(null);
  const [patientName, setPatientName] = useState("");
  const [advice, setAdvice] = useState(ADVICE[0]);
  const diagnosisSymptom = state.diagnosis
    ? (SYMPTOMS.find((symptom) => symptom.id === state.diagnosis?.symptomId) ?? null)
    : null;
  const ambulanceCount = state.ambulanceCalls;
  const ambulanceMessage =
    ambulanceCount > 0 ? AMBULANCE_MESSAGES[Math.min(ambulanceCount - 1, AMBULANCE_MESSAGES.length - 1)] : null;

  const makeDiagnosis = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedSymptomId) return;
    const symptom = SYMPTOMS.find((item) => item.id === selectedSymptomId);
    if (!symptom) return;
    const sequence = state.diagnosisCount + 1;
    const name = patientName.trim() || "Вице-президент (по умолчанию)";
    update({
      diagnosisCount: sequence,
      diagnosis: {
        symptomId: symptom.id,
        name,
        certNumber: `№ ${4200 + sequence}-С`,
        createdAt: Date.now(),
      },
    });
    pushToast(
      sequence === 1
        ? "Диагноз поставлен. Справка уже в медкарте. Лечение — по настроению врача."
        : "Новый диагноз! Предыдущий, впрочем, тоже остаётся в силе. Такой уж у нас организм.",
      "🩺",
    );
  };

  const callAmbulance = () => {
    update({ ambulanceCalls: ambulanceCount + 1 });
    pushToast(
      ambulanceCount === 0
        ? "Скорая вызвана. Бригада уже едет. Через 6–7 минут будет. В прошлом году уже выехала, так что вы почти наверняка дождётесь."
        : "Вы вызвали скорую ещё раз. Бригады теперь соревнуются. Ставки принимаются в 24/7.",
      "🚑",
    );
  };

  const bookDoctor = (doctorName: string, appointment: string) => {
    pushToast(`Выдан ${appointment} Талон № ${300 + Math.floor(Math.random() * 699)}. Очередь — как повезёт.`, "🎫");
  };

  return (
    <div className="page page-medicine">
      <div className="container">
        <PageHead
          kicker="Медицина и рассолотерапия"
          title={
            <>
              Больница имени <span className="title-underline">Доктора Рассола</span>
            </>
          }
          lead="Доказательная медицина у нас тоже есть. Доказали, что рассол помогает почти от всего, а если не помогает — значит, мало рассола. Выберите симптом, получите диагноз и официальную справку. Справка действительна в пределах 24/7."
          note={
            <div className="medicine-note">
              <Stamp tone="dill" rotate={-5}>
                Лицензия имеется. Наверное
              </Stamp>
              <div className="medicine-note-diagnosis">
                <span>Главный диагноз нации</span>
                <strong>«Ничего страшного, но полежать надо»</strong>
              </div>
              <p>Диагноз поставлен Доктором Рассолом. Врачи подтвердили: полежать действительно надо. Лучше до 14:00.</p>
            </div>
          }
        />

        <section className="clinic-banner" aria-label="Главный врач и скорая помощь">
          <div className="clinic-doctor">
            <Avatar emoji="🧑‍⚕️" bg="#A9EEE1" size="lg" />
            <div>
              <span className="small-tag">Ваш лечащий врач</span>
              <h2>Доктор Рассол</h2>
              <p className="clinic-quote">«Рассол лечит всё. Если не лечит — значит, это была не та доза».</p>
              <p>
                Главврач, похмелолог-нарколог, кандидат огуречных наук. Принимает после 14:00: раньше сам не проснётся.
                Обычно — в 24/7. Запас рассола пополняется по мере вашего отчаивания.
              </p>
            </div>
          </div>
          <div className="ambulance-panel">
            <span className="small-tag small-tag--light">Экстренная помощь</span>
            <h3>Скорая помощь</h3>
            <p>Одна кнопка — и к вам выедут. Мы не обещаем, что быстро. Мы обещаем, что через 6–7 минут и с душой. В прошлом году уже выехали.</p>
            <button type="button" className="btn btn--butter btn--lg" onClick={callAmbulance}>
              <span aria-hidden="true">🚑</span> Вызвать скорую
            </button>
            {ambulanceMessage ? (
              <div className="ambulance-status" role="status" aria-live="polite">
                <span className="ambulance-driving" aria-hidden="true">
                  🚑
                </span>
                <p>{ambulanceMessage}</p>
                <small>Вызовов за сегодня: {ambulanceCount}. Все — с любовью.</small>
              </div>
            ) : null}
          </div>
        </section>

        <div className="diagnostic-layout">
          <section className="symptom-card" aria-labelledby="symptom-title">
            <div className="symptom-head">
              <span className="check-emoji" aria-hidden="true">
                🩺
              </span>
              <div>
                <span className="small-tag">Кабинет диагностики</span>
                <h2 id="symptom-title">Что вас беспокоит?</h2>
              </div>
            </div>
            <form className="symptom-form" onSubmit={makeDiagnosis}>
              <fieldset>
                <legend>Выберите симптом. Можно только один: организационно мы не готовы к нескольким болезням сразу.</legend>
                <div className="symptom-options">
                  {SYMPTOMS.map((symptom) => {
                    const active = selectedSymptomId === symptom.id;
                    return (
                      <button
                        type="button"
                        key={symptom.id}
                        className={cls("symptom-option", active && "is-active")}
                        aria-pressed={active}
                        onClick={() => setSelectedSymptomId(symptom.id)}
                      >
                        <span className="symptom-emoji" aria-hidden="true">
                          {symptom.emoji}
                        </span>
                        <span>{symptom.label}</span>
                        <span className="symptom-check" aria-hidden="true">
                          {active ? "✓" : ""}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </fieldset>
              <div className="patient-field">
                <label htmlFor="patient-name">Как вас записать в медкарту?</label>
                <input
                  id="patient-name"
                  type="text"
                  value={patientName}
                  maxLength={60}
                  onChange={(event) => setPatientName(event.target.value)}
                  placeholder="По умолчанию — «Вице-президент»"
                />
              </div>
              <div className="symptom-submit">
                <button type="submit" className="btn btn--primary btn--lg" disabled={!selectedSymptomId}>
                  <Stethoscope size={19} aria-hidden="true" /> Поставить диагноз
                </button>
                <span>
                  {selectedSymptomId
                    ? "Доктор уже кивает. Сейчас что-нибудь придумает."
                    : "Сначала выберите симптом — доктор не умеет читать мысли (он же не Клод)."}
                </span>
              </div>
            </form>
          </section>

          <section className="prescription-wrap" aria-label="Медицинская справка" aria-live="polite">
            {state.diagnosis && diagnosisSymptom ? (
              <article className="prescription">
                <div className="prescription-head">
                  <div>
                    <span>Министерство здравоохранения и рассолотерапии</span>
                    <h2>Медицинская справка</h2>
                  </div>
                  <Emblem size={58} />
                </div>
                <div className="prescription-meta">
                  <p>
                    <span>Пациент</span>
                    <strong>{state.diagnosis.name}</strong>
                  </p>
                  <p>
                    <span>Справка</span>
                    <strong>{state.diagnosis.certNumber}</strong>
                  </p>
                  <p>
                    <span>Дата</span>
                    <strong>{dateLabel(state.diagnosis.createdAt)}</strong>
                  </p>
                </div>
                <div className="diagnosis-box">
                  <span>Диагноз</span>
                  <h3>
                    {diagnosisSymptom.emoji} {diagnosisSymptom.diagnosis}
                  </h3>
                </div>
                <div className="treatment-box">
                  <span>Лечение</span>
                  <p>{diagnosisSymptom.treatment}</p>
                </div>
                <div className="exemption-box">
                  <span>Освобождение</span>
                  <strong>{diagnosisSymptom.exemption}</strong>
                </div>
                <p className="prescription-note">
                  <strong>Примечание врача:</strong> {diagnosisSymptom.note}
                </p>
                <div className="prescription-footer">
                  <div>
                    <span>Врач</span>
                    <strong>Доктор Рассол</strong>
                    <small>главврач, похмелолог-нарколог</small>
                  </div>
                  <Stamp tone="wine" rotate={-6}>
                    Справка действительна
                  </Stamp>
                </div>
                <p className="prescription-fine">
                  Действительна в пределах 24/7. При предъявлении в буфете даёт скидку 0 китов. Не является документом,
                  если вы сами решили, что здоровы. Доктор Рассол уже не помнит, что выписывал.
                </p>
              </article>
            ) : (
              <div className="prescription-empty">
                <span className="prescription-empty-emoji" aria-hidden="true">
                  📋
                </span>
                <span className="small-tag">Справка пока не выписана</span>
                <h2>Здесь появится ваш диагноз</h2>
                <p>
                  Выберите симптом слева и нажмите «Поставить диагноз». Доктор Рассол уже достал ручку, огурец и
                  запас рассола.
                </p>
                <Stamp tone="dill" rotate={5}>
                  Ждём пациента
                </Stamp>
              </div>
            )}
          </section>
        </div>

        <section className="doctors-sec" aria-labelledby="doctors-title">
          <div className="section-head">
            <div>
              <p className="page-kicker">Наши специалисты</p>
              <h2 id="doctors-title">Врачи, которым вы доверите даже горло</h2>
            </div>
            <p>Запись открыта. Талон выдаётся мгновенно, очередь формируется по законам жанра. Кот-Сервер «Мяу-Терминал» проходит вне очереди: он на приёме спит.</p>
          </div>
          <div className="doctors-grid">
            {DOCTORS.map((doctor, index) => (
              <article key={doctor.id} className="doctor-card">
                <div className="doctor-top">
                  <Avatar emoji={doctor.emoji} bg={doctor.bg} size="lg" />
                  <span className="doctor-number" aria-hidden="true">
                    0{index + 1}
                  </span>
                </div>
                <h3>{doctor.name}</h3>
                <span className="doctor-specialty">{doctor.specialty}</span>
                <p className="doctor-quote">«{doctor.quote}»</p>
                <p className="doctor-bio">{doctor.bio}</p>
                <button
                  type="button"
                  className="btn btn--ghost btn--sm doctor-book"
                  onClick={() => bookDoctor(doctor.name, doctor.appointment)}
                >
                  Записаться на приём
                </button>
              </article>
            ))}
          </div>
        </section>

        <section className="medicine-advice" aria-label="Совет дня">
          <div>
            <span className="small-tag">Совет дня от Минздрава</span>
            <p className="medicine-advice-text" aria-live="polite">
              «{advice}»
            </p>
          </div>
          <button
            type="button"
            className="btn btn--butter"
            onClick={() => {
              let next = pickOne(ADVICE);
              if (next === advice && ADVICE.length > 1) next = ADVICE[(ADVICE.indexOf(next) + 1) % ADVICE.length];
              setAdvice(next);
            }}
          >
            Получить ещё совет
          </button>
        </section>

        <div className="medicine-facts">
          {MEDICAL_FACTS.map((fact) => (
            <div key={fact.label}>
              <strong>{fact.value}</strong>
              <span>{fact.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
