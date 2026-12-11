import Icon from './Icon';

export default function Pagination({ info, onChange }) {
  if (!info.hasPrev && !info.hasNext) return null;
  const go = (p) => { onChange(p); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  return (
    <div className="pager">
      <button className="btn btn--ghost" disabled={!info.hasPrev} onClick={() => go(info.current - 1)}>
        <Icon name="back" size={18} /> Sebelumnya
      </button>
      <span className="pager__now">
        {info.current}{info.total ? ` / ${info.total}` : ''}
      </span>
      <button className="btn btn--ghost" disabled={!info.hasNext} onClick={() => go(info.current + 1)}>
        Berikutnya <Icon name="next" size={18} />
      </button>
    </div>
  );
}
