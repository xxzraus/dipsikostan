import { useState, type CSSProperties } from "react";
import { Heart } from "lucide-react";
import { Avatar, PageHead, PersonModal, Stamp, useStarLike } from "../components";
import { STARS, type Star } from "../data";
import { cls } from "../utils";

const SORTED_STARS = [...STARS].sort((a, b) => b.popularity - a.popularity);
const PODIUM = SORTED_STARS.slice(0, 3);
const REST = SORTED_STARS.slice(3);
const RANKS: Record<string, number> = Object.fromEntries(SORTED_STARS.map((star, index) => [star.id, index + 1]));

function StarCard({
  star,
  podium,
  liked,
  onLike,
  onOpen,
}: {
  star: Star;
  podium?: boolean;
  liked: boolean;
  onLike: () => void;
  onOpen: () => void;
}) {
  const pop = star.popularity + (liked ? 1 : 0);
  const rank = RANKS[star.id];
  return (
    <article
      className={cls("star-card", podium && "star-card--podium", liked && "is-liked")}
      style={{ "--star-bg": star.bg } as CSSProperties}
    >
      <button type="button" className="star-main" onClick={onOpen} aria-label={`Открыть досье: ${star.name}`}>
        <span className="star-topline">
          <Avatar emoji={star.emoji} bg="#FFF9ED" size={podium ? "lg" : "md"} />
          {podium ? (
            <span className="star-crown" aria-hidden="true">
              {rank === 1 ? "👑" : rank === 2 ? "🥈" : "🥉"}
            </span>
          ) : null}
        </span>
        {podium ? <span className="star-rank">№{rank} в народной любви</span> : null}
        <span className="star-name">{star.name}</span>
        <span className="star-role">{star.role}</span>
        <span className="star-quote">«{star.quote}»</span>
        <span className="star-pop">
          <span className="star-pop-label">
            <span>Народная любовь</span>
            <strong>{pop}%</strong>
          </span>
          <span className="rating-track" aria-hidden="true">
            <span style={{ width: `${Math.min(100, pop)}%` }} />
          </span>
        </span>
      </button>
      <div className="star-footer">
        <button
          type="button"
          className={cls("like-btn", liked && "is-liked")}
          aria-pressed={liked}
          aria-label={`${liked ? "Убрать лайк" : "Поставить лайк"}: ${star.name}`}
          onClick={onLike}
        >
          <Heart size={18} fill={liked ? "currentColor" : "none"} aria-hidden="true" />
          {liked ? "Лайк поставлен" : "Лайкнуть"}
        </button>
        <button type="button" className="star-more" onClick={onOpen}>
          Досье <span aria-hidden="true">→</span>
        </button>
      </div>
    </article>
  );
}

export function PeoplePage() {
  const { state, toggleLike } = useStarLike();
  const [selectedStarId, setSelectedStarId] = useState<string | null>(null);

  return (
    <div className="page page-people">
      <div className="container">
        <PageHead
          kicker="Зал народной любви"
          title={
            <>
              Звёзды, любимцы публики и <span className="title-underline">одна подозрительная Черемша</span>
            </>
          }
          lead="Народ — главный источник власти. Звёзды — главный источник сплетен. Иногда это одни и те же люди. Нажимайте на карточки, читайте досье, ставьте лайки: рейтинг народной любви обновляется в реальном времени (на единичку)."
          note={
            <div className="people-note">
              <Stamp tone="tomato" rotate={-5}>
                Одобрено народом
              </Stamp>
              <div className="people-likes-count">
                <strong>{state.likedPeople.length}</strong>
                <span>ваших лайков</span>
              </div>
              <p>
                Три лайка — награда «Фанат народа». Черемша уже знает, кому вы поставили первый, и рассказала об этом как о 1986-м.
              </p>
            </div>
          }
        />

        <section aria-labelledby="podium-title">
          <div className="section-head section-head--tight">
            <div>
              <p className="page-kicker">Пьедестал народной любви</p>
              <h2 id="podium-title">Топ-3. По версии тех, кто не побоялся проголосовать</h2>
            </div>
            <p>Рейтинг составляется на основании лайков, слухов и личного мнения Черемши. Черемша занимает первое место. Совпадение? Не думаем.</p>
          </div>
          <div className="podium-grid">
            {PODIUM.map((star) => (
              <StarCard
                key={star.id}
                star={star}
                podium
                liked={state.likedPeople.includes(star.id)}
                onLike={() => toggleLike(star)}
                onOpen={() => setSelectedStarId(star.id)}
              />
            ))}
          </div>
        </section>

        <section className="people-rest" aria-labelledby="rest-title">
          <div className="section-head section-head--tight">
            <div>
              <p className="page-kicker">Остальные, но не менее народные</p>
              <h2 id="rest-title">Те, кто делает эту страну смешной</h2>
            </div>
            <p>У каждого — своя история, свои поклонники и своя причина не здороваться с Клодом, который опять всё уточняет.</p>
          </div>
          <div className="people-grid">
            {REST.map((star) => (
              <StarCard
                key={star.id}
                star={star}
                liked={state.likedPeople.includes(star.id)}
                onLike={() => toggleLike(star)}
                onOpen={() => setSelectedStarId(star.id)}
              />
            ))}
          </div>
        </section>

        <section className="fame-tips" aria-labelledby="fame-tips-title">
          <div className="fame-tips-copy">
            <span className="small-tag">Инструкция для начинающих звёзд</span>
            <h2 id="fame-tips-title">Как попасть в зал народной любви?</h2>
            <p>Никаких кастингов и продюсеров. Достаточно быть собой — или хотя бы кем-то, кого интересно смотреть.</p>
          </div>
          <ol className="fame-tips-list">
            <li>
              <strong>Сделайте что-нибудь странное.</strong>
              <span>Спойте про пчёлок, наденьте корону, расскажите байку о 1986-м — неважно. Главное, чтобы это разошлось по соцсетям.</span>
            </li>
            <li>
              <strong>Расскажите об этом.</strong>
              <span>Громко, с душой и желательно после 03:00. Тогда точно запомнят. Или нет.</span>
            </li>
            <li>
              <strong>Не спорьте с Черемшой.</strong>
              <span>Она всё равно окажется права, а вы — в очереди за черемшой. У неё весь урожай.</span>
            </li>
          </ol>
        </section>
      </div>

      <PersonModal kind="star" personId={selectedStarId} onClose={() => setSelectedStarId(null)} />
    </div>
  );
}
