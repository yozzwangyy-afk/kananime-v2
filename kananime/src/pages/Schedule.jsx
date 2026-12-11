import { useEffect, useState } from 'react';
import { api, toCard } from '../lib/api';
import { DAYS } from '../config';
import { useAsync, useTitle } from '../hooks/useAsync';
import { Grid } from '../components/Section';
import { EmptyState, ErrorState, GridSkeleton } from '../components/State';

export default function Schedule() {
  useTitle('Jadwal Tayang');
  const { data, error, loading, reload } = useAsync((s) => api.schedule(s), []);
  const [day, setDay] = useState(null);

  const days = (Array.isArray(data?.data) ? data.data : [])
    .map((d) => ({
      day: d.day,
      list: (d.anime_list ?? d.animeList ?? d.list ?? []).map(toCard).filter((c) => c.id),
    }))
    .filter((d) => d.day)
    .sort((a, b) => DAYS.indexOf(a.day) - DAYS.indexOf(b.day));

  const today = DAYS[new Date().getDay()];
  useEffect(() => {
    if (!days.length || day) return;
    setDay(days.some((d) => d.day === today) ? today : days[0].day);
  }, [days, day, today]);

  const current = days.find((d) => d.day === day);

  return (
    <>
      <header className="ptitle">
        <h1>Jadwal Tayang</h1>
        <p>Jadwal rilis anime mingguan</p>
      </header>
      {loading && <GridSkeleton count={9} />}
      {error && <ErrorState error={error} onRetry={reload} />}
      {days.length > 0 && (
        <>
          <div className="seg" role="tablist">
            {days.map((d) => (
              <button
                key={d.day}
                role="tab"
                aria-selected={d.day === day}
                className={d.day === day ? 'on' : ''}
                onClick={() => setDay(d.day)}
              >
                {d.day}{d.day === today ? ' •' : ''}
                <em>{d.list.length}</em>
              </button>
            ))}
          </div>
          {current && current.list.length > 0 ? (
            <Grid items={current.list} kind="ongoing" />
          ) : (
            <EmptyState title="Belum ada jadwal" text="Tidak ada anime di hari ini." />
          )}
        </>
      )}
    </>
  );
}
