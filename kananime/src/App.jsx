import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';
import { GridSkeleton } from './components/State';

const lazyNamed = (loader, name) => lazy(() => loader().then((m) => ({ default: m[name] })));

const Ongoing = lazyNamed(() => import('./pages/Listing'), 'Ongoing');
const Completed = lazyNamed(() => import('./pages/Listing'), 'Completed');
const Schedule = lazy(() => import('./pages/Schedule'));
const Catalog = lazy(() => import('./pages/Catalog'));
const Genre = lazy(() => import('./pages/Genre'));
const Search = lazy(() => import('./pages/Search'));
const Detail = lazy(() => import('./pages/Detail'));
const Watch = lazy(() => import('./pages/Watch'));
const History = lazy(() => import('./pages/History'));
const NotFound = lazy(() => import('./pages/NotFound'));

export default function App() {
  return (
    <Suspense fallback={<div className="page"><GridSkeleton count={6} /></div>}>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="ongoing" element={<Ongoing />} />
          <Route path="completed" element={<Completed />} />
          <Route path="schedule" element={<Schedule />} />
          <Route path="catalog" element={<Catalog />} />
          <Route path="genre/:id" element={<Genre />} />
          <Route path="search" element={<Search />} />
          <Route path="anime/:id" element={<Detail />} />
          <Route path="watch/:id" element={<Watch />} />
          <Route path="history" element={<History />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
