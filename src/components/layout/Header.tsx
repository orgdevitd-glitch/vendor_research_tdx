import { Link } from 'react-router-dom';
import { LogOut } from '@/components/icons';
import { Button } from '@/components/ui/Button';
import { useLogout } from '@/features/auth/useAuth';

export function Header() {
  const logout = useLogout();

  return (
    <header className="border-b border-border bg-card">
      <div className="mx-auto flex max-w-3xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
        <Link to="/" className="group min-w-0">
          <div className="text-lg font-semibold tracking-tight text-foreground">
            Vendor Scope
          </div>
          <div className="truncate text-sm text-muted">
            Предварительная оценка вендоров
          </div>
        </Link>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => logout.mutate()}
          disabled={logout.isPending}
          aria-label="Выйти"
        >
          <LogOut className="h-4 w-4" />
          <span className="hidden sm:inline">Выйти</span>
        </Button>
      </div>
    </header>
  );
}
