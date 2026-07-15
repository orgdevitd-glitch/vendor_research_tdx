import * as React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { LoginSchema } from '@shared/schemas/auth';
import { Button } from '@/components/ui/Button';
import { AccessCodeInput } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';
import { ChevronRight } from '@/components/icons';
import { getLoginErrorMessage, useLogin } from './useAuth';
import { motion, AnimatePresence } from 'motion/react';
import { useReducedMotion } from '@/components/motion/ReducedMotionProvider';
import { cn } from '@/lib/utils';

type LoginFormValues = z.infer<typeof LoginSchema>;

export function LoginForm() {
  const login = useLogin();
  const reduced = useReducedMotion();
  const [shake, setShake] = React.useState(false);
  const form = useForm<LoginFormValues>({
    resolver: zodResolver(LoginSchema),
    defaultValues: { accessCode: '' },
  });

  const onSubmit = form.handleSubmit((values) => {
    login.mutate(values.accessCode);
  });

  const errorMessage = login.error ? getLoginErrorMessage(login.error) : null;

  React.useEffect(() => {
    if (!errorMessage) return;
    if (reduced) return;
    setShake(true);
    const t = window.setTimeout(() => setShake(false), 360);
    return () => window.clearTimeout(t);
  }, [errorMessage, reduced]);

  return (
    <form onSubmit={onSubmit} className="space-y-6" noValidate>
      <div className="space-y-2">
        <Label htmlFor="accessCode" className="text-meta">
          Код доступа
        </Label>
        <AccessCodeInput
          id="accessCode"
          type="password"
          autoComplete="current-password"
          placeholder="••••••"
          aria-invalid={Boolean(form.formState.errors.accessCode || errorMessage)}
          aria-describedby={errorMessage ? 'login-error' : undefined}
          className={cn(shake && !reduced && 'animate-head-shake')}
          {...form.register('accessCode')}
        />
        <AnimatePresence mode="wait" initial={false}>
          {(form.formState.errors.accessCode || errorMessage) && (
            <motion.p
              id="login-error"
              role="alert"
              initial={false}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
              className="flex items-center gap-2 text-sm text-danger"
            >
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-danger" aria-hidden />
              {form.formState.errors.accessCode?.message ?? errorMessage}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
      <Button
        type="submit"
        variant="black"
        size="lg"
        marker
        className="w-full"
        disabled={login.isPending}
      >
        {login.isPending ? 'Вход…' : 'Войти'}
        {!login.isPending ? <ChevronRight className="h-4 w-4" /> : null}
      </Button>
    </form>
  );
}
