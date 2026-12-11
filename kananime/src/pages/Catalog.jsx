import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../lib/api';
import { useAsync, useTitle } from '../hooks/useAsync';
import { ErrorState } from '../components/State';

function Genres() {
  const { data, error, loading, reload } = useAsync((s) => api.genres(s), []);
  if (error) return <ErrorState error={error} onRetry={reload} />;
  if (loading) return <div className="skeleton skeleton--block" />;
  const list = data?.data?.genreList ?? [];
  return (
    <div className="chips chips--wrap">
      {list.map((g) => (
        <Link key={g.genreId} to={`/genre/${g.genreId}`} className="chip"># {g.title}</Link>
      ))}
    </div>
  );
}

function AZ() {
  const { data, error, loading, reload } = useAsync((s) => api.unlimited(s), []);
  const [letter, setLetter] = useState('A');
  const [q, setQ] = useState('');

  const groups = useMemo(() => {
    const g = data?.data?.list ?? data?.list ?? [];
    return Array.isArray(g) ? g : [];
  }, [data]);

  const all = useMemo(
    () => groups.flatMap((g) => (g.animeList ?? []).map((a) => ({ ...a, id: a.animeId || a.slug }))),
    [groups],
  );

  if (error) return <ErrorState error={error} onRetry={reload} />;
  if (loading) return <div className="skeleton skeleton--block" />;

  const query = q.trim().toLowerCase();
  const shown = query
    ? all.filter((a) => a.title?.toLowerCase().includes(query)).slice(0, 120)
    : (groups.find((g) => String(g.startWith).toUpperCase() === letter)?.animeList ?? [])
        .map((a) => ({ ...a, id: a.animeId || a.slug }));

  return (
    <>
      <input
        className="field"
        placeholder="Filter judul…"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        aria-label="Filter judul"
      />
      {!query && (
        <div className="letters">
          {groups.map((g) => {
            const l = String(g.startWith).toUpperCase();
            return (
              <button key={l} className={l === letter ? 'on' : ''} onClick={() => setLetter(l)}>{l}</button>
            );
          })}
        </div>
      )}
      <ul className="az">
        {shown.map((a) => (
          <li key={a.id}><Link to={`/anime/${a.id}`}>{a.title}</Link></li>
        ))}
      </ul>
    </>
  );
}

export default function Catalog() {
  useTitle('Katalog');
  const [params, setParams] = useSearchParams();
  const tab = params.get('tab') === 'az' ? 'az' : 'genre';
  return (
    <>
      <header className="ptitle">
        <h1>Katalog</h1>
        <p>Telusuri berdasarkan genre atau abjad</p>
      </header>
      <div className="seg seg--two">
        <button className={tab === 'genre' ? 'on' : ''} onClick={() => setParams({})}>Genre</button>
        <button className={tab === 'az' ? 'on' : ''} onClick={() => setParams({ tab: 'az' })}>A–Z</button>
      </div>
      {tab === 'genre' ? <Genres /> : <AZ />}
    </>
  );
}
