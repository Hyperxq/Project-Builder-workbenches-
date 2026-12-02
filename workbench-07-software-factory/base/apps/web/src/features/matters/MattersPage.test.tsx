import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { MattersPage } from './MattersPage';

function renderPage() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={client}>
      <MattersPage />
    </QueryClientProvider>,
  );
}

describe('MattersPage', () => {
  it('lists matters and paginates', async () => {
    renderPage();
    expect(await screen.findByText(/Matter 1 \(/)).toBeInTheDocument();
    expect(screen.getByText('Page 1 of 2')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(await screen.findByText(/Matter 11 \(/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Next' })).toBeDisabled();
  });

  it('creates a matter and shows it in the list', async () => {
    renderPage();
    await screen.findByText(/Matter 1 \(/);
    await userEvent.type(screen.getByLabelText('Title'), 'Brand new matter');
    await userEvent.type(screen.getByLabelText('Client'), 'Hooli');
    await userEvent.click(screen.getByRole('button', { name: 'Create matter' }));
    expect(await screen.findByText(/Brand new matter \(Hooli\)/)).toBeInTheDocument();
  });
});
