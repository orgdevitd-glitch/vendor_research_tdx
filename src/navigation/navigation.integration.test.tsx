import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { NavigationProvider, useAppNavigation } from '@/navigation/navigation-context';
import { ReducedMotionProvider } from '@/components/motion/ReducedMotionProvider';
import { UnsavedChangesGuard } from '@/navigation/unsaved-changes-guard';
import { Button } from '@/components/ui/Button';

function NavProbe() {
  const {
    nav,
    formDirty,
    setFormDirty,
    leaveConfirmOpen,
    requestLeaveToHome,
    cancelLeave,
    confirmLeave,
  } = useAppNavigation();
  return (
    <div>
      <span data-testid="dialog">{String(leaveConfirmOpen)}</span>
      <Button type="button" onClick={() => setFormDirty(true)}>
        Mark dirty
      </Button>
      <Button type="button" onClick={() => nav.goToResearchStep('scope')}>
        To scope
      </Button>
      <Button type="button" onClick={requestLeaveToHome}>
        Leave home
      </Button>
      <Button type="button" onClick={cancelLeave}>
        Cancel leave
      </Button>
      <Button type="button" onClick={confirmLeave}>
        Confirm leave
      </Button>
      <span data-testid="dirty">{String(formDirty)}</span>
    </div>
  );
}

function Harness({ path = '/research/new?step=vendor' }: { path?: string }) {
  return (
    <ReducedMotionProvider>
      <MemoryRouter initialEntries={[path]}>
        <NavigationProvider>
          <NavProbe />
          <UnsavedChangesGuard />
        </NavigationProvider>
      </MemoryRouter>
    </ReducedMotionProvider>
  );
}

describe('navigation integration', () => {
  it('cancel in leave dialog keeps user on form', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await user.click(screen.getByRole('button', { name: 'Mark dirty' }));
    await user.click(screen.getByRole('button', { name: 'Leave home' }));
    expect(screen.getByTestId('dialog')).toHaveTextContent('true');
    await user.click(screen.getByRole('button', { name: 'Cancel leave' }));
    expect(screen.getByTestId('dialog')).toHaveTextContent('false');
    expect(screen.getByTestId('dirty')).toHaveTextContent('true');
  });

  it('confirm leave clears dirty state', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await user.click(screen.getByRole('button', { name: 'Mark dirty' }));
    await user.click(screen.getByRole('button', { name: 'Leave home' }));
    await user.click(screen.getByRole('button', { name: 'Confirm leave' }));
    expect(screen.getByTestId('dialog')).toHaveTextContent('false');
    expect(screen.getByTestId('dirty')).toHaveTextContent('false');
  });

  it('rapid navigation actions stay interactive', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await user.click(screen.getByRole('button', { name: 'To scope' }));
    await new Promise((r) => setTimeout(r, 100));
    await user.click(screen.getByRole('button', { name: 'Leave home' }));
    expect(screen.getByRole('button', { name: 'To scope' })).not.toBeDisabled();
  });
});
