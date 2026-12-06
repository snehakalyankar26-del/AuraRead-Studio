import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { ErrorBoundary } from '../../src/components/ErrorBoundary';

function FaultyChild({ shouldThrow }: { readonly shouldThrow: boolean }) {
  if (shouldThrow) {
    throw new Error('Simulated render failure');
  }
  return <p>Healthy workspace content</p>;
}

function Harness() {
  const [broken, setBroken] = useState(true);
  return (
    <ErrorBoundary
      onReset={() => {
        setBroken(false);
      }}
    >
      <FaultyChild shouldThrow={broken} />
    </ErrorBoundary>
  );
}

describe('ErrorBoundary', () => {
  it('catches rendering errors and recovers when Restore workspace is clicked', async () => {
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const user = userEvent.setup();
    render(<Harness />);

    expect(screen.getByRole('alert')).toHaveTextContent(/Reading workspace encountered an issue/i);

    await user.click(screen.getByRole('button', { name: 'Restore workspace' }));
    expect(screen.getByText('Healthy workspace content')).toBeInTheDocument();

    consoleErrorSpy.mockRestore();
  });
});
