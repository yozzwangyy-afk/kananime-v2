import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../lib/api';
import { saveHistory } from '../lib/history';
import { useAsync, useTitle } from '../hooks/useAsync';
import Icon from '../components/Icon';
import { ErrorState } from '../components/State';

export default function Watch() {
  const { id } = useParams();
  const { data, error, loading, reload } = useAsync((s) => api.episode(id, s), [id]);
  const ep = data?.data;
  const animeId = ep?.animeId;
  const detail = useAsync(
    (s) => (animeId ? api.detail(animeId, s).catch(() => null) : Promise.resolve(null)),
    [animeId],
  );
  const anime = detail.data?.data;

  const [src, setSrc] = useState('');
  const [active, setActive] = useState(null);
  const [quality, setQuality] = useState(null);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  useTitle(ep?.title);

  // Reset pemutar tiap ganti episode, lalu pakai server bawaan dari sumber.
  useEffect(() => {
    setSrc(ep?.defaultStreamingUrl || '');
    setActive(null);
    setQuality(ep?.server?.qualities?.[0]?.title ?? null);
    setFailed(false);
  }, [ep]);

  // Simpan riwayat (judul & poster menyusul setelah detail anime termuat).
  useEffect(() => {
    if (!ep || !animeId) return;
    saveHistory({
      animeId,
      episodeId: id,
      episodeTitle: ep.title,
      title: anime?.title || ep.title,
      poster: anime?.poster || '',
    });
  }, [ep, animeId, id, anime]);

  const pick = async (server) => {
    setActive(server.serverId);
    setBusy(true);
    setFailed(false);
    try {
      const r = await api.server(server.serverId);
      const url = r?.data?.url;
      if (!url) throw new Error('URL kosong');
      setSrc(url);
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return (
      <>
        <div className="player skeleton" />
        <div className="skeleton skeleton--line" />
      </>
    );
  }
  if (error) return <ErrorState error={error} onRetry={reload} />;
  if (!ep) return null;

  const qualities = ep.server?.qualities ?? [];
  const servers = (qualities.find((q) => q.title === quality) ?? qualities[0])?.serverList ?? [];
  const prev = ep.hasPrevEpisode ? ep.prevEpisode?.episodeId : null;
  const next = ep.hasNextEpisode ? ep.nextEpisode?.episodeId : null;

  return (
    <>
      <div className="wbar">
        <Link to={animeId ? `/anime/${animeId}` : '/'} className="backlink">
          <Icon name="back" size={18} /> {anime?.title || 'Kembali'}
        </Link>
      </div>

      <div className="player">
        {src && !failed ? (
          <iframe
            key={src}
            src={src}
            title={ep.title}
            allowFullScreen
            allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
            referrerPolicy="no-referrer-when-downgrade"
          />
        ) : (
          <div className="player__empty">
            <img src="/mascot/cry.png" alt="" width="120" />
            <p>{failed ? 'Server ini gagal dimuat. Coba server lain.' : 'Belum ada video untuk episode ini.'}</p>
          </div>
        )}
        {busy && <div className="player__busy"><span className="spin" /></div>}
      </div>

      <h1 className="wtitle">{ep.title}</h1>
      {ep.releaseTime && <p className="muted">{ep.releaseTime}</p>}

      <div className="wnav">
        <Link className={`btn btn--ghost${prev ? '' : ' is-off'}`} to={prev ? `/watch/${prev}` : '#'} aria-disabled={!prev}>
          <Icon name="back" size={18} /> Sebelumnya
        </Link>
        <Link className={`btn${next ? '' : ' is-off'}`} to={next ? `/watch/${next}` : '#'} aria-disabled={!next}>
          Berikutnya <Icon name="next" size={18} />
        </Link>
      </div>

      {qualities.length > 0 && (
        <>
          <div className="seg seg--sm">
            {qualities.map((q) => (
              <button key={q.title} className={q.title === (quality ?? qualities[0].title) ? 'on' : ''} onClick={() => setQuality(q.title)}>
                {q.title}
              </button>
            ))}
          </div>
          <div className="chips chips--wrap">
            {servers.map((s) => (
              <button key={s.serverId} className={`chip chip--btn${active === s.serverId ? ' chip--accent' : ''}`} onClick={() => pick(s)}>
                {s.title}
              </button>
            ))}
          </div>
        </>
      )}

      {anime?.episodeList?.length > 0 && (
        <>
          <h2 className="subh">Semua episode</h2>
          <div className="eps">
            {anime.episodeList.map((e) => (
              <Link key={e.episodeId} to={`/watch/${e.episodeId}`} className={`ep${e.episodeId === id ? ' ep--now' : ''}`}>
                <strong>{e.eps ?? '•'}</strong>
              </Link>
            ))}
          </div>
        </>
      )}
    </>
  );
}
