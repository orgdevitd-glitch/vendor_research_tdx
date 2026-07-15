import { LoginForm } from '@/features/auth/LoginForm';
import { Wordmark } from '@/components/brand/Wordmark';

export function LoginPage() {
  return (
    <div className="min-h-screen bg-white">
      <div className="mx-auto flex min-h-screen max-w-layout flex-col px-[var(--layout-gutter)]">
        <header className="flex h-header items-center border-b border-black-8">
          <Wordmark />
          <h1 className="sr-only">Vendor Scope</h1>
        </header>

        <div className="grid flex-1 items-center gap-12 py-12 lg:grid-cols-2 lg:gap-20 lg:py-20">
          <div className="space-y-6">
            <div className="h-1 w-12 bg-yellow" aria-hidden />
            <h1 className="text-display max-w-sm">
              Вход в рабочую
              <br />
              область
            </h1>
            <p className="max-w-sm text-md text-black-58">
              Внутренний инструмент предварительной оценки вендоров. Доступ по общему коду.
            </p>
            <p className="text-sm text-black-40">Предварительная оценка вендоров</p>
          </div>

          <div className="w-full max-w-md lg:justify-self-end">
            <LoginForm />
          </div>
        </div>
      </div>
    </div>
  );
}
