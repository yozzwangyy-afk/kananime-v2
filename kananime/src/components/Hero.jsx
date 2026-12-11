import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from './Icon';

export default function Hero({ items }) {
  const ref = useRef(null);
  const [idx, setIdx] = useState(0);
  const paused = useRef(false);

  const onScroll = () => {
    const el = ref.current;
    if (el) setIdx(Math.round(el.scrollLeft / el.clientWidth));
  };

  useEffect(() => {
    if (items.length < 2) return undefined;
    const t = setInterval(() => {
      const el = ref.current;
      if (!el || paused.current) return;
      const next = (Math.round(el.scrollLeft / el.clientWidth) + 1) % items.length;
      el.scrollTo({ left: next * el.clientWidth, behavior: 'smooth' });
    }, 5000);
    return () => clearInterval(t);
  }, [items.length]);

  return (
    <div className="hero">
      <div
        className="hero__track"
        ref={ref}
        onScroll={onScroll}
        onTouchStart={() => { paused.current = true; }}
        onTouchEnd={() => { setTimeout(() => { paused.current = false; }, 4000); }}
      >
        {items.map((a) => (
          <Link key={a.id} to={`/anime/${a.id}`} className="hero__slide">
            <div className="hero__bg" style={{ backgroundImage: `url("${a.poster}")` }} />
            <div className="hero__shade" />
            <img className="hero__poster" src={a.poster} alt="" referrerPolicy="no-referrer" />
            <div className="hero__info">
              {a.episodes != null && <span className="chip chip--accent">EP {a.episodes}</span>}
              <h3>{a.title}</h3>
              {a.day && <p>{a.day}</p>}
              <span className="btn btn--sm"><Icon name="play" size={14} fill /> Tonton</span>
            </div>
          </Link>
        ))}
      </div>
      <div className="dots" aria-hidden="true">
        {items.map((a, i) => <i key={a.id} className={i === idx ? 'on' : ''} />)}
      </div>
    </div>
  );
}
