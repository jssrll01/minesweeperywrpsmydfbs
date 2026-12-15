import { Link } from 'react-router-dom';
import EmptyState from '../components/ui/EmptyState.jsx';

export default function NotFound() {
  return (
    <EmptyState icon="Compass" title="Page not found" text="That page does not exist." action={<Link to="/" className="btn btn-primary">Back to play</Link>} />
  );
}
