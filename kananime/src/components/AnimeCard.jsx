import { Link } from 'react-router-dom';

export default function AnimeCard({ anime, kind, wide = false }) {
  const { id, title, poster, episodes, score, day } = anime;
  const badge =
    episodes != null && episodes !== ''
      ? kind === 'ongoing' ? `EP ${episodes}` : `${episodes} EPS`
      : '';
  return (
    <Link to={`/anime/${id}`} className={`card${wide ? ' card--wide' : ''}`} title={title}>
      <div className="card__img">
        {poster ? (
          <img src={poster} alt={title} loading="lazy" decoding="async" referrerPolicy="no-referrer" />
        ) : (
          <div className="card__noimg">Kananime</div>
        )}
        {badge && <span className="badge">{badge}</span>}
        {score ? <span className="badge badge--score">★ {score}</span> : null}
      </div>
      <div className="card__title">{title}</div>
      {day ? <div className="card__sub">{day}</div> : null}
    </Link>
  );
}
