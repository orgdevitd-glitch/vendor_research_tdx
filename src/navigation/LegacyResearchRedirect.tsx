import { Navigate, useParams } from 'react-router-dom';
import { routes } from './route-config';

export function LegacyResearchRedirect({ kind }: { kind: 'status' | 'result' }) {
  const { publicToken } = useParams<{ publicToken: string }>();
  if (!publicToken) return <Navigate to="/" replace />;
  const target =
    kind === 'status'
      ? routes.researchStatus(publicToken)
      : routes.researchResult(publicToken);
  return <Navigate to={target} replace />;
}
