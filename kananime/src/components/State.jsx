import { Link } from 'react-router-dom';

export function ErrorState({ error, onRetry }) {
  const notFound = error?.status === 404;
  return (
    <div className="state">
      <img src="/mascot/cry.png" alt="" width="200" />
      <h3>{notFound ? 'Tidak ditemukan' : 'Terjadi kendala'}</h3>
      <p>{error?.message || 'Gagal memuat data.'}</p>
      <div className="state__actions">
        {onRetry && <button className="btn" onClick={onRetry}>Coba lagi</button>}
        <Link className="btn btn--ghost" to="/">Ke beranda</Link>
      </div>
    </div>
  );
}

export function EmptyState({ title = 'Belum ada hasil', text }) {
  return (
    <div className="state">
      <img src="/mascot/confused.png" alt="" width="190" />
      <h3>{title}</h3>
      {text && <p>{text}</p>}
    </div>
  );
}

export function GridSkeleton({ count = 12 }) {
  return (
    <div className="grid">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="card">
          <div className="card__img skeleton" />
          <div className="skeleton skeleton--line" />
        </div>
      ))}
    </div>
  );
}

export function RowSkeleton() {
  return (
    <div className="row">
      {Array.from({ length: 6 }, (_, i) => (
        <div key={i} className="card">
          <div className="card__img skeleton" />
          <div className="skeleton skeleton--line" />
        </div>
      ))}
    </div>
  );
}
