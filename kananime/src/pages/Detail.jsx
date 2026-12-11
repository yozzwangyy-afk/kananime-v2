import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api, toCard } from '../lib/api';
import { useAsync, useTitle } from '../hooks/useAsync';
import Icon from '../components/Icon';
import { Row, SectionHead } from '../components/Section';
import { ErrorState } from '../components/State';

const epNum = (e) => {
  const n = parseFloat(e.eps ?? String(e.title || '').match(/(\d+(\.\d+)?)\s*$/)?.[1]);
  return Number.isNaN(n) ? null : n;
};

export default function Detail() {
  const { id } = useParams();
  const { data, error, loading, reload } = useAsync((s) => api.detail(id, s), [id]);
  const [more, setMore] = useState(false);
  const a = data?.data;
  useTitle(a?.title);

  if (loading) {
    return (
      <>
        <div className="skeleton skeleton--cover" />
        <div className="skeleton skeleton--line" />
        <div className="skeleton skeleton--block" />
      </>
    );
  }
  if (error) return <ErrorState error={error} onRetry={reload} />;
  if (!a) return null;

  const raw = Array.isArray(a.episodeList) ? a.episodeList : [];
  const numbered = raw.every((e) => epNum(e) != null);
  const episodes = numbered ? [...raw].sort((x, y) => epNum(y) - epNum(x)) : raw;
  const first = episodes.length ? episodes[episodes.length - 1] : null;
  const synopsis = (a.synopsis?.paragraphs ?? (typeof a.synopsis === 'string' ? [a.synopsis] : [])).filter(Boolean);
  const recs = (a.recommendedAnimeList ?? []).map(toCard).filter((c) => c.id);
  const score = a.score && typeof a.score === 'object' ? a.score.value : a.score;

  const meta = [
    ['Tipe', a.type], ['Status', a.status], ['Episode', a.episodes ?? (episodes.length || null)],
    ['Durasi', a.duration], ['Rilis', a.aired], ['Studio', a.studios],
  ].filter(([, v]) => v);

  return (
    <>
      <Link to="/" className="backlink"><Icon name="back" size={18} /> Beranda</Link>

      <section className="dhead">
        <div className="dhead__bg" style={{ backgroundImage: `url("${a.poster}")` }} />
        <img className="dhead__poster" src={a.poster} alt={a.title} referrerPolicy="no-referrer" />
        <div className="dhead__info">
          <h1>{a.title}</h1>
          {a.japanese && <p className="muted">{a.japanese}</p>}
          {score ? <span className="chip chip--accent">★ {score}</span> : null}
        </div>
      </section>

      {first && (
        <Link to={`/watch/${first.episodeId}`} className="btn btn--block">
          <Icon name="play" size={16} fill /> Mulai nonton
        </Link>
      )}

      <dl className="meta">
        {meta.map(([k, v]) => (
          <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
        ))}
      </dl>

      {a.genreList?.length > 0 && (
        <div className="chips chips--wrap">
          {a.genreList.map((g) => (
            <Link key={g.genreId} to={`/genre/${g.genreId}`} className="chip"># {g.title}</Link>
          ))}
        </div>
      )}

      {synopsis.length > 0 && (
        <section>
          <SectionHead title="Sinopsis" />
          <div className={`syn${more ? ' syn--open' : ''}`}>
            {synopsis.map((p, i) => <p key={i}>{p}</p>)}
          </div>
          <button className="linkbtn" onClick={() => setMore((m) => !m)}>
            {more ? 'Tutup' : 'Selengkapnya'}
          </button>
        </section>
      )}

      <section>
        <SectionHead title="Episode" sub={`${episodes.length} episode tersedia`} />
        {episodes.length === 0 ? (
          <p className="muted">Belum ada episode.</p>
        ) : (
          <div className="eps">
            {episodes.map((e) => (
              <Link key={e.episodeId} to={`/watch/${e.episodeId}`} className="ep" title={e.title}>
                <strong>{e.eps ?? epNum(e) ?? '•'}</strong>
                {e.date && <span>{e.date}</span>}
              </Link>
            ))}
          </div>
        )}
      </section>

      {recs.length > 0 && (
        <section>
          <SectionHead title="Rekomendasi" />
          <Row items={recs} kind="completed" />
        </section>
      )}
    </>
  );
}
