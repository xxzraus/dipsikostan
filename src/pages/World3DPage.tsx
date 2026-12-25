import { useEffect, useMemo, useState, type CSSProperties } from "react";
import { ArrowLeft, Check, ChevronRight, MapPin, X } from "lucide-react";
import { Modal, PageHead, Stamp } from "../components";
import { PAGE_TITLES } from "../data";
import { useApp } from "../state";
import { cls } from "../utils";
import World3D, { type FocusRequest } from "../three/World3D";
import { ALL_BUILDINGS, CITIES, CITY_BY_ID, type BuildingType, type City, type CityBuilding } from "../worldData";

const TYPE_LABELS: Record<BuildingType, string> = {
  palace: "Резиденция президента",
  parliament: "Законодательная власть",
  ministry: "Министерство",
  police: "Полиция",
  prison: "Тюрьма",
  shop247: "Магазин 24/7",
  office: "Офис",
  apartment: "Жилой комплекс",
  datacenter: "Дата-центр",
  stadium: "Стадион",
  farm: "Ферма",
  cheremsha: "Дом-музей",
  bank: "Банк",
  casino: "Казино",
  factory: "Завод",
  kiosk: "Ларёк",
  club: "Клуб",
  monument67: "Памятник",
  gasStation: "Заправка",
  brine: "Рассольное заведение",
  hospital: "Больница",
  cafe: "Кафе",
};

function scrollToStage() {
  document.getElementById("world-stage")?.scrollIntoView({ behavior: "smooth", block: "start" });
}

function BuildingDossier({
  building,
  city,
  onClose,
  onAction,
}: {
  building: CityBuilding | null;
  city: City | null;
  onClose: () => void;
  onAction: (building: CityBuilding) => void;
}) {
  return (
    <Modal
      open={Boolean(building && city)}
      onClose={onClose}
      label={building ? `Досье здания: ${building.name}` : "Досье здания"}
      className="building-modal"
    >
      {building && city ? (
        <div className="building-dossier">
          <div className="building-dossier-head">
            <span className="building-dossier-emoji" style={{ background: building.color }} aria-hidden="true">
              {building.emoji}
            </span>
            <div>
              <span className="small-tag">
                {TYPE_LABELS[building.type]} · {city.name}
              </span>
              <h2>{building.name}</h2>
              <p className="building-dossier-sign">Вывеска: «{building.sign}»</p>
            </div>
          </div>
          <p className="modal-text">{building.description}</p>
          <div className="building-feature">
            <span>Местная фишка</span>
            <p>{building.feature}</p>
          </div>
          <div className="building-dossier-actions">
            <button type="button" className="btn btn--primary" onClick={() => onAction(building)}>
              {building.actionLabel}
            </button>
            <button type="button" className="btn btn--ghost" onClick={onClose}>
              Закрыть
            </button>
          </div>
          <p className="building-dossier-foot">
            {city.emoji} {city.name} · {city.status}. {city.law}
          </p>
        </div>
      ) : null}
    </Modal>
  );
}

export function World3DPage({ initialCityId = null }: { initialCityId?: string | null }) {
  const { state, update, pushToast } = useApp();
  const validInitial = initialCityId && CITY_BY_ID[initialCityId] ? initialCityId : null;
  const [cityId, setCityId] = useState<string | null>(validInitial);
  const [selectedBuildingId, setSelectedBuildingId] = useState<string | null>(null);
  const [dossierBuildingId, setDossierBuildingId] = useState<string | null>(null);
  const [focusRequest, setFocusRequest] = useState<FocusRequest | null>(null);

  useEffect(() => {
    const next = initialCityId && CITY_BY_ID[initialCityId] ? initialCityId : null;
    setCityId(next);
    setSelectedBuildingId(null);
    setDossierBuildingId(null);
  }, [initialCityId]);

  useEffect(() => {
    const active = cityId ? CITY_BY_ID[cityId] : null;
    document.title = active ? `${active.name} — 3D-модель города | Дипсикостан` : PAGE_TITLES.world;
  }, [cityId]);

  const city = cityId ? (CITY_BY_ID[cityId] ?? null) : null;
  const selectedBuilding = useMemo(
    () => (city && selectedBuildingId ? (city.buildings.find((item) => item.id === selectedBuildingId) ?? null) : null),
    [city, selectedBuildingId],
  );
  const dossierBuilding = useMemo(
    () => (city && dossierBuildingId ? (city.buildings.find((item) => item.id === dossierBuildingId) ?? null) : null),
    [city, dossierBuildingId],
  );

  // Каждый открытый город засчитывается как посещённый в 3D.
  useEffect(() => {
    if (!cityId) return;
    if (!state.visitedCities3D.includes(cityId)) {
      update((prev) => ({ visitedCities3D: [...prev.visitedCities3D, cityId] }));
    }
  }, [cityId, state.visitedCities3D, update]);

  const syncHash = (nextCityId: string | null) => {
    try {
      window.history.replaceState(null, "", nextCityId ? `#/world/${nextCityId}` : "#/world");
    } catch {
      window.location.hash = nextCityId ? `#/world/${nextCityId}` : "#/world";
    }
  };

  const openCity = (id: string, scroll = true) => {
    if (!CITY_BY_ID[id]) return;
    setCityId(id);
    setSelectedBuildingId(null);
    setDossierBuildingId(null);
    setFocusRequest(null);
    syncHash(id);
    if (scroll) {
      window.setTimeout(() => {
        document.getElementById("world-stage")?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 120);
    }
  };

  const backToCountry = () => {
    setCityId(null);
    setSelectedBuildingId(null);
    setDossierBuildingId(null);
    setFocusRequest(null);
    syncHash(null);
  };

  const markBuilding = (id: string) => {
    if (!state.visitedBuildings.includes(id)) {
      update((prev) => ({ visitedBuildings: [...prev.visitedBuildings, id] }));
    }
  };

  // Клик по зданию прямо в 3D: выделяем и показываем карточку, «Подробнее» откроет досье.
  const pickBuildingIn3D = (id: string) => {
    if (!city || !city.buildings.some((item) => item.id === id)) return;
    setSelectedBuildingId(id);
    markBuilding(id);
  };

  // Клик по списку справа: выделяем, наводим камеру и сразу открываем досье.
  const pickBuildingFromList = (id: string) => {
    if (!city || !city.buildings.some((item) => item.id === id)) return;
    setSelectedBuildingId(id);
    setFocusRequest((prev) => ({ id, nonce: (prev?.nonce ?? 0) + 1 }));
    setDossierBuildingId(id);
    markBuilding(id);
    if (window.innerWidth < 900) scrollToStage();
  };

  const closeSelection = () => setSelectedBuildingId(null);

  const runBuildingAction = (building: CityBuilding) => {
    pushToast(building.actionToast, building.emoji);
    if (!state.visitedBuildings.includes(building.id)) markBuilding(building.id);
  };

  const visitedCitiesCount = state.visitedCities3D.length;
  const visitedBuildingsCount = state.visitedBuildings.length;

  return (
    <div className="page page-world">
      <div className="container world-page-container">
        <PageHead
          kicker="3D-страна · модель 3.0"
          title={
            <>
              Весь Дипсикостан в <span className="title-underline">3D</span>
            </>
          }
          lead="Не картинка и не метафора: остров-кит, девять городов и 48 зданий — от Главного Кит-Дома до ларька 24/7 на парковке. Нажми на город, потом на любое здание: откроется его досье. Крути мышкой или пальцем, приближай щипком."
          note={
            <div className="world-note">
              <Stamp tone="dill" rotate={-5}>
                Кит развернул страну
              </Stamp>
              <div className="world-note-stats">
                <p>
                  <strong>{CITIES.length}</strong>
                  <span>городов в 3D</span>
                </p>
                <p>
                  <strong>{ALL_BUILDINGS.length}</strong>
                  <span>зданий и объектов</span>
                </p>
                <p>
                  <strong>
                    {visitedCitiesCount}/{CITIES.length}
                  </strong>
                  <span>вы уже открыли</span>
                </p>
              </div>
              <p className="world-note-progress">
                Осмотрено зданий: <strong>{visitedBuildingsCount}</strong> из {ALL_BUILDINGS.length}. Награда «Картограф 3D» — за 5 городов, «Ревизор зданий» — за 5 разных объектов.
              </p>
            </div>
          }
        />

        <div className="world-layout">
          <div className="world-main">
            <div className="world-stage" id="world-stage">
              <World3D
                key={cityId ?? "country"}
                mode={city ? "city" : "country"}
                city={city}
                visitedCities={state.visitedCities3D}
                selectedBuildingId={selectedBuildingId}
                focusRequest={focusRequest}
                onPickCity={(id) => openCity(id, false)}
                onPickBuilding={pickBuildingIn3D}
              />

              {city && selectedBuilding ? (
                <div className="world-selection" role="status" aria-live="polite">
                  <span className="world-selection__emoji" style={{ background: selectedBuilding.color }} aria-hidden="true">
                    {selectedBuilding.emoji}
                  </span>
                  <div className="world-selection__copy">
                    <span>{TYPE_LABELS[selectedBuilding.type]} · {city.name}</span>
                    <strong>{selectedBuilding.name}</strong>
                    <p>{selectedBuilding.short}</p>
                  </div>
                  <div className="world-selection__actions">
                    <button
                      type="button"
                      className="btn btn--butter btn--sm"
                      onClick={() => setDossierBuildingId(selectedBuilding.id)}
                    >
                      Подробнее
                    </button>
                    <button type="button" className="world-selection__close" onClick={closeSelection} aria-label="Снять выделение">
                      <X size={18} aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ) : null}

              {!city ? (
                <div className="world-stage__tip" aria-hidden="true">
                  <MapPin size={15} /> Нажми на город — провалишься прямо в его 3D
                </div>
              ) : null}
            </div>

            <div className="world-under-stage">
              <p>
                <strong>Это настоящая 3D-сцена</strong> на Three.js: её можно вращать, приближать и нажимать на объекты. Модель собрана из примитивов и процедурных деталей — ни одной внешней картинки или подгрузки.
              </p>
              <div className="world-under-links">
                <a href="#/buffet" className="world-mini-link">🍜 Госбуфет 24/7</a>
                <a href="#/laws" className="world-mini-link">⚖️ Законы 6–7</a>
                <a href="#/adult" className="world-mini-link">🔞 После 03:00</a>
              </div>
            </div>
          </div>

          <aside className="world-panel" aria-label={city ? `Город ${city.name}` : "Города Дипсикостана"}>
            {city ? (
              <>
                <button type="button" className="world-back" onClick={backToCountry}>
                  <ArrowLeft size={17} aria-hidden="true" /> Вся страна
                </button>
                <div className="world-city-head" style={{ "--city-accent": city.accent } as CSSProperties}>
                  <span className="world-city-emoji" aria-hidden="true">
                    {city.emoji}
                  </span>
                  <div>
                    <span className="small-tag">{city.status}</span>
                    <h2>{city.name}</h2>
                    <p>{city.tagline}</p>
                  </div>
                </div>

                <div className="world-city-facts">
                  <p>
                    <span>Мэр</span>
                    <strong>
                      {city.mayorEmoji} {city.mayor}
                    </strong>
                    <small>{city.mayorRole}</small>
                  </p>
                  <p>
                    <span>Население</span>
                    <strong>{city.population}</strong>
                  </p>
                  <p>
                    <span>Основан</span>
                    <strong>{city.founded}</strong>
                  </p>
                  <p>
                    <span>Местный закон</span>
                    <strong>{city.law}</strong>
                  </p>
                </div>
                <div className="world-city-reputation">
                  <p>
                    <span>🌟 Чем гордится</span>
                    {city.famous}
                  </p>
                  <p>
                    <span>🙈 Чем не очень</span>
                    {city.shame}
                  </p>
                </div>

                <div className="world-panel-title">
                  <h3>Здания и объекты</h3>
                  <span>{city.buildings.length} шт. · нажми, чтобы открыть досье</span>
                </div>
                <ul className="world-building-list">
                  {city.buildings.map((building) => {
                    const visited = state.visitedBuildings.includes(building.id);
                    const selected = selectedBuildingId === building.id;
                    return (
                      <li key={building.id}>
                        <button
                          type="button"
                          className={cls("world-building-item", selected && "is-selected", visited && "is-visited")}
                          onClick={() => pickBuildingFromList(building.id)}
                          aria-pressed={selected}
                        >
                          <span
                            className="world-building-emoji"
                            style={{ background: building.color }}
                            aria-hidden="true"
                          >
                            {building.emoji}
                          </span>
                          <span className="world-building-copy">
                            <strong>{building.name}</strong>
                            <small>{building.short}</small>
                          </span>
                          <span className="world-building-tail" aria-hidden="true">
                            {visited ? <Check size={15} /> : <ChevronRight size={17} />}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </>
            ) : (
              <>
                <div className="world-panel-heading">
                  <span className="small-tag">Маршрут по стране</span>
                  <h2>Выбери город — откроется его 3D</h2>
                  <p>
                    Китоград — столица и главный Кит-Дом. Дальше — куда захочешь: в офисный плен Бекрумска, на ферму к Черемше или на парковку, где круглосуточно горит ларёк.
                  </p>
                </div>
                <div className="world-progress" aria-label="Открыто городов">
                  <span>Открыто городов в 3D</span>
                  <strong>
                    {visitedCitiesCount} / {CITIES.length}
                  </strong>
                  <div className="progress-track" aria-hidden="true">
                    <span style={{ width: `${(visitedCitiesCount / CITIES.length) * 100}%` }} />
                  </div>
                </div>
                <ul className="world-city-list">
                  {CITIES.map((item) => {
                    const visited = state.visitedCities3D.includes(item.id);
                    return (
                      <li key={item.id}>
                        <button type="button" className={cls("world-city-item", visited && "is-visited")} onClick={() => openCity(item.id)}>
                          <span className="world-city-item-emoji" style={{ background: item.accent }} aria-hidden="true">
                            {item.emoji}
                          </span>
                          <span className="world-city-item-copy">
                            <strong>{item.name}</strong>
                            <small>{item.status}</small>
                          </span>
                          <span className="world-city-item-tail">
                            {visited ? "открыт ✓" : "открыть →"}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
                <p className="world-panel-foot">
                  🐋 Все 48 объектов — интерактивные: у каждого есть вывеска, история и кнопка в досье. Прогресс сохраняется в кабинете.
                </p>
              </>
            )}
          </aside>
        </div>
      </div>

      <BuildingDossier
        building={dossierBuilding}
        city={city}
        onClose={() => setDossierBuildingId(null)}
        onAction={runBuildingAction}
      />
    </div>
  );
}
