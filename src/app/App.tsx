import { AppProviders } from './providers';
import { AppRoutes } from './routes';
import { AppErrorBoundary } from '@/components/feedback/AppErrorBoundary';

export function App() {
  return (
    <AppErrorBoundary>
      <AppProviders>
        <AppRoutes />
      </AppProviders>
    </AppErrorBoundary>
  );
}
