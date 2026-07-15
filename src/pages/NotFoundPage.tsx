import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { Wordmark } from '@/components/brand/Wordmark';

export function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <div className="mx-auto flex min-h-screen max-w-layout flex-col px-[var(--layout-gutter)]">
      <header className="flex h-header items-center border-b border-black-8">
        <Wordmark />
      </header>
      <div className="flex flex-1 flex-col justify-center gap-4 py-16">
        <p className="text-meta">404</p>
        <h1 className="text-2xl font-semibold tracking-tight">Страница не найдена</h1>
        <p className="max-w-md text-sm text-black-58">
          Запрошенный адрес не существует или был перемещён.
        </p>
        <Button type="button" variant="black" marker onClick={() => navigate('/')}>
          На главную
        </Button>
      </div>
    </div>
  );
}
