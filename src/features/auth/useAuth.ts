import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useLocation, useNavigate } from 'react-router-dom';
import { authApi } from '@/services/authApi';
import { ApiClientError } from '@/services/apiClient';

export const sessionQueryKey = ['auth', 'session'] as const;
export const featuresQueryKey = ['auth', 'features'] as const;

const isE2e = import.meta.env.VITE_E2E_TEST_MODE === 'true';

export function useSession() {
  return useQuery({
    queryKey: sessionQueryKey,
    queryFn: () => authApi.session(),
    staleTime: isE2e ? 0 : 60_000,
    refetchOnMount: isE2e ? 'always' : true,
    retry: false,
  });
}

export function useFeatures(enabled = true) {
  return useQuery({
    queryKey: featuresQueryKey,
    queryFn: () => authApi.features(),
    enabled,
    staleTime: 5 * 60_000,
  });
}

export function useLogin() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const location = useLocation();

  return useMutation({
    mutationFn: (accessCode: string) => authApi.login(accessCode),
    onSuccess: (data) => {
      queryClient.setQueryData(sessionQueryKey, data);
      const from = (location.state as { from?: string } | null)?.from;
      const target =
        from && from !== '/login' && !from.startsWith('/404') ? from : '/';
      void navigate(target, { replace: true });
    },
  });
}

export function useLogout() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: () => authApi.logout(),
    onSettled: async () => {
      queryClient.setQueryData(sessionQueryKey, { authenticated: false });
      queryClient.removeQueries({ queryKey: featuresQueryKey });
      await navigate('/login', { replace: true });
    },
  });
}

export function getLoginErrorMessage(error: unknown): string {
  if (error instanceof ApiClientError) {
    if (error.code === 'RATE_LIMITED' || error.status === 429) {
      return 'Слишком много попыток. Попробуйте позже.';
    }
    if (error.code === 'INVALID_CREDENTIALS' || error.status === 401) {
      return 'Неверный код доступа';
    }
    return error.message || 'Не удалось войти';
  }
  return 'Не удалось войти';
}
