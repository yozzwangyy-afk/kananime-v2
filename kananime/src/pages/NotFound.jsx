import { EmptyState } from '../components/State';
import { Link } from 'react-router-dom';
import { useTitle } from '../hooks/useAsync';

export default function NotFound() {
  useTitle('Halaman tidak ditemukan');
  return (
    <>
      <EmptyState title="Halaman tidak ditemukan" text="Alamat yang kamu buka tidak ada." />
      <div className="state__actions"><Link className="btn" to="/">Ke beranda</Link></div>
    </>
  );
}
