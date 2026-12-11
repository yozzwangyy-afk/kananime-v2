import { useEffect } from 'react';
import { NavLink, Outlet, useLocation, Link } from 'react-router-dom';
import Icon from './Icon';

const TABS = [
  { to: '/', icon: 'home', label: 'Beranda', end: true },
  { to: '/schedule', icon: 'calendar', label: 'Jadwal' },
  { to: '/catalog', icon: 'grid', label: 'Katalog' },
  { to: '/history', icon: 'history', label: 'Riwayat' },
];

export default function Layout() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  const hideNav = pathname.startsWith('/watch');

  return (
    <>
      <main className="page" key={pathname}>
        <Outlet />
      </main>
      <nav className={`dock${hideNav ? ' dock--hidden' : ''}`} aria-label="Navigasi utama">
        <div className="dock__pill">
          {TABS.map((t) => (
            <NavLink key={t.to} to={t.to} end={t.end} className="dock__item">
              <Icon name={t.icon} size={22} />
              <span>{t.label}</span>
            </NavLink>
          ))}
        </div>
        <Link to="/search" className="dock__search" aria-label="Cari anime">
          <Icon name="search" size={22} />
        </Link>
      </nav>
    </>
  );
}
