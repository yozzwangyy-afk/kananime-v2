import { useState } from 'react';
import { Link } from 'react-router-dom';
import { clearHistory, readHistory } from '../lib/history';
import { useTitle } from '../hooks/useAsync';
import { EmptyState } from '../components/State';

export default function History() {
  useTitle('Riwayat');
  const [items, setItems] = useState(readHistory);
  return (
    <>
      <header className="ptitle">
        <h1>Riwayat</h1>
        <p>Tersimpan di perangkat ini</p>
      </header>
      {items.length === 0 ? (
        <EmptyState title="Belum ada riwayat" text="Anime yang kamu tonton akan muncul di sini." />
      ) : (
        <>
          <ul className="hist">
            {items.map((h) => (
              <li key={h.animeId}>
                <Link to={`/watch/${h.episodeId}`}>
                  {h.poster ? <img src={h.poster} alt="" loading="lazy" referrerPolicy="no-referrer" /> : <i />}
                  <div>
                    <strong>{h.title}</strong>
                    <span>{h.episodeTitle}</span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
          <button className="btn btn--ghost btn--block" onClick={() => { clearHistory(); setItems([]); }}>
            Hapus riwayat
          </button>
        </>
      )}
    </>
  );
}
