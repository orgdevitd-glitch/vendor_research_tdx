import { apiClient } from './apiClient';

export type SessionResponse =
  | { authenticated: true; expiresAt: string }
  | { authenticated: false };

export type LoginResponse = {
  authenticated: true;
  expiresAt: string;
};

export type FeaturesResponse = {
  quickDepth: boolean;
  extendedDepth: boolean;
  mockMode: boolean;
};

export const authApi = {
  login(accessCode: string) {
    return apiClient<LoginResponse>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ accessCode }),
    });
  },

  logout() {
    return apiClient<{ ok: true }>('/api/auth/logout', { method: 'POST' });
  },

  session() {
    return apiClient<SessionResponse>('/api/auth/session');
  },

  features() {
    return apiClient<FeaturesResponse>('/api/auth/features');
  },
};
