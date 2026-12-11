import { Link } from 'react-router-dom';
import AnimeCard from './AnimeCard';

export function SectionHead({ title, sub, to, cta = 'Lihat semua' }) {
  return (
    <div className="shead">
      <div>
        <h2>{title}</h2>
        {sub && <p>{sub}</p>}
      </div>
      {to && <Link to={to}>{cta}</Link>}
    </div>
  );
}

export function Row({ items, kind }) {
  return (
    <div className="row">
      {items.map((a) => <AnimeCard key={a.id} anime={a} kind={kind} />)}
    </div>
  );
}

export function Grid({ items, kind }) {
  return (
    <div className="grid">
      {items.map((a) => <AnimeCard key={a.id} anime={a} kind={kind} />)}
    </div>
  );
}
