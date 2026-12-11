import { Link, useParams } from 'react-router-dom';
import { api } from '../lib/api';
import Icon from '../components/Icon';
import Listing from './Listing';

export default function Genre() {
  const { id } = useParams();
  const name = id.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
  return (
    <Listing
      title={name}
      sub="Genre"
      kind="completed"
      load={(p, s) => api.genre(id, p, s)}
      back={<Link to="/catalog" className="backlink"><Icon name="back" size={18} /> Katalog</Link>}
    />
  );
}
