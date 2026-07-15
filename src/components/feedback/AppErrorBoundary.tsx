import * as React from 'react';
import { Button } from '@/components/ui/Button';

export class AppErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { error: Error | null }
> {
  state = { error: null as Error | null };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  render() {
    if (this.state.error) {
      return (
        <div className="flex min-h-screen flex-col items-start justify-center gap-4 px-8">
          <p className="text-meta">Ошибка интерфейса</p>
          <h1 className="text-xl font-semibold">Не удалось отобразить приложение</h1>
          <p className="max-w-lg text-sm text-black-58">{this.state.error.message}</p>
          <Button type="button" variant="black" onClick={() => window.location.reload()}>
            Обновить страницу
          </Button>
        </div>
      );
    }
    return this.props.children;
  }
}
