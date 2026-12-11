import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api, listOf } from '../lib/api';
import { useAsync, useDebounced, useTitle } from '../hooks/useAsync';
import Icon from '../components/Icon';
import { Grid } from '../components/Section';
import { EmptyState, ErrorState, GridSkeleton } from '../components/State';

export default function Search() {
  useTitle('Cari');
  const [params, setParams] = useSearchParams();
  const [text, setText] = useState(params.get('q') || '');
  const q = useDebounced(text.trim(), 450);

  useEffect(() => {
    setParams(q ? { q } : {}, { replace: true });
  }, [q, setParams]);

  const { data, error, loading, reload } = useAsync(
    (s) => (q.length >= 2 ? api.search(q, s) : Promise.resolve(null)),
    [q],
  );
  const items = data ? listOf(data) : [];

  return (
    <>
      <header className="ptitle"><h1>Cari</h1></header>
      <div className="searchbar">
        <Icon name="search" size={20} />
        <input
          autoFocus
          type="search"
          placeholder="Cari judul anime…"
          value={text}
          onChange={(e) => setText(e.target.value)}
          aria-label="Cari anime"
        />
        {text && (
          <button onClick={() => setText('')} aria-label="Hapus"><Icon name="close" size={18} /></button>
        )}
      </div>
      {q.length < 2 && <EmptyState title="Mau nonton apa?" text="Ketik minimal 2 huruf untuk mulai mencari." />}
      {q.length >= 2 && loading && <GridSkeleton count={9} />}
      {error && error.status !== 404 && <ErrorState error={error} onRetry={reload} />}
      {q.length >= 2 && !loading && (!error || error.status === 404) && items.length === 0 && (
        <EmptyState title="Tidak ada hasil" text={`Tidak menemukan “${q}”.`} />
      )}
      {items.length > 0 && <Grid items={items} kind="completed" />}
    </>
  );
}
