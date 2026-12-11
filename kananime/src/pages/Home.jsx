import { Link } from 'react-router-dom';
import { api, toCard } from '../lib/api';
import { readHistory } from '../lib/history';
import { DAYS } from '../config';
import { useAsync, useTitle } from '../hooks/useAsync';
import Hero from '../components/Hero';
import { Row, SectionHead } from '../components/Section';
import { ErrorState, RowSkeleton } from '../components/State';

const dayItems = (res, today) => {
  const days = Array.isArray(res?.data) ? res.data : [];
  const d = days.find((x) => x.day === today);
  const list = d?.anime_list ?? d?.animeList ?? d?.list ?? [];
  return list.map(toCard).filter((c) => c.id);
};

export default function Home() {
  useTitle('');
  const today = DAYS[new Date().getDay()];
  const home = useAsync((s) => api.home(s), []);
  const sched = useAsync((s) => api.schedule(s).catch(() => null), []);
  const genres = useAsync((s) => api.genres(s).catch(() => null), []);
  const history = readHistory().slice(0, 10);

  if (home.error) return <ErrorState error={home.error} onRetry={home.reload} />;

  const ongoing = home.data?.data?.ongoing?.animeList?.map(toCard).filter((c) => c.id) ?? [];
  const completed = home.data?.data?.completed?.animeList?.map(toCard).filter((c) => c.id) ?? [];
  const todays = dayItems(sched.data, today);
  const genreList = genres.data?.data?.genreList ?? [];

  return (
    <>
      <header className="top">
        <img src="/logo.png" alt="Kananime" width="46" height="46" />
        <div>
          <small>Selamat datang</small>
          <strong>Kananime</strong>
        </div>
      </header>

      {home.loading ? <div className="hero skeleton hero--skel" /> : <Hero items={ongoing.slice(0, 6)} />}

      {genreList.length > 0 && (
        <div className="chips">
          {genreList.slice(0, 24).map((g) => (
            <Link key={g.genreId} to={`/genre/${g.genreId}`} className="chip"># {g.title}</Link>
          ))}
        </div>
      )}

      {history.length > 0 && (
        <section>
          <SectionHead title="Lanjutkan Nonton" sub="Lanjut dari terakhir ditonton" to="/history" />
          <div className="row">
            {history.map((h) => (
              <Link key={h.animeId} to={`/watch/${h.episodeId}`} className="card card--wide">
                <div className="card__img card__img--wide">
                  {h.poster && <img src={h.poster} alt="" loading="lazy" referrerPolicy="no-referrer" />}
                  <span className="badge">{h.episodeTitle?.match(/\d+/g)?.pop() ? `EP ${h.episodeTitle.match(/\d+/g).pop()}` : 'Lanjut'}</span>
                </div>
                <div className="card__title">{h.title}</div>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section>
        <SectionHead title="Sedang Tayang" sub="Episode baru rilis" to="/ongoing" />
        {home.loading ? <RowSkeleton /> : <Row items={ongoing} kind="ongoing" />}
      </section>

      {todays.length > 0 && (
        <section>
          <SectionHead title={today} sub="Tayang hari ini" to="/schedule" cta="Jadwal" />
          <Row items={todays} kind="ongoing" />
        </section>
      )}

      <section>
        <SectionHead title="Selesai Tayang" sub="Tamat dan siap maraton" to="/completed" />
        {home.loading ? <RowSkeleton /> : <Row items={completed} kind="completed" />}
      </section>

      <footer className="foot">
        <img src="/mascot/full.png" alt="" height="150" />
        <p>Kananime — nonton anime sub Indo, tanpa ribet.</p>
      </footer>
    </>
  );
}
