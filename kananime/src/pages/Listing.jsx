import { useSearchParams } from 'react-router-dom';
import { api, listOf, pageInfo } from '../lib/api';
import { useAsync, useTitle } from '../hooks/useAsync';
import { Grid } from '../components/Section';
import { EmptyState, ErrorState, GridSkeleton } from '../components/State';
import Pagination from '../components/Pagination';

// Halaman daftar berpaginasi: dipakai untuk Sedang Tayang, Selesai, dan Genre.
export default function Listing({ title, sub, kind, load, back }) {
  useTitle(title);
  const [params, setParams] = useSearchParams();
  const page = Math.max(1, parseInt(params.get('page') || '1', 10) || 1);
  const { data, error, loading, reload } = useAsync((s) => load(page, s), [page, title]);

  const items = data ? listOf(data) : [];
  const info = pageInfo(data, page, items.length);

  return (
    <>
      <header className="ptitle">
        {back}
        <h1>{title}</h1>
        {sub && <p>{sub}</p>}
      </header>
      {loading && <GridSkeleton />}
      {error && <ErrorState error={error} onRetry={reload} />}
      {!loading && !error && items.length === 0 && <EmptyState title="Belum ada anime" />}
      {items.length > 0 && <Grid items={items} kind={kind} />}
      {!loading && !error && items.length > 0 && (
        <Pagination info={info} onChange={(p) => setParams(p > 1 ? { page: String(p) } : {})} />
      )}
    </>
  );
}

export const Ongoing = () => (
  <Listing title="Sedang Tayang" sub="Anime yang masih berjalan" kind="ongoing" load={(p, s) => api.ongoing(p, s)} />
);

export const Completed = () => (
  <Listing title="Selesai Tayang" sub="Anime yang sudah tamat" kind="completed" load={(p, s) => api.completed(p, s)} />
);
