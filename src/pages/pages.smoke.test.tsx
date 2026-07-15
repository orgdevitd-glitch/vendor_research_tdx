import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { LoginPage } from '@/pages/LoginPage';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

describe('page smoke', () => {
  it('renders NotFoundPage', () => {
    render(
      <MemoryRouter>
        <NotFoundPage />
      </MemoryRouter>,
    );
    expect(screen.getByText('Страница не найдена')).toBeInTheDocument();
  });

  it('renders LoginPage brand', () => {
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    render(
      <QueryClientProvider client={client}>
        <MemoryRouter>
          <LoginPage />
        </MemoryRouter>
      </QueryClientProvider>,
    );
    expect(screen.getByRole('heading', { name: 'Vendor Scope' })).toBeInTheDocument();
    expect(screen.getByText('Предварительная оценка вендоров')).toBeInTheDocument();
  });
});
