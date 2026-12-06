import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { KineticStreamView } from '../../src/features/reader/KineticStreamView';

describe('KineticStreamView', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('plays, steps, and resets chunked words at the configured pace', async () => {
    const user = userEvent.setup();
    render(
      <KineticStreamView
        text="Alpha Beta Gamma Delta"
        wordsPerMinute={300}
        chunkSize={1}
        anchorHighlight
        isActive
      />,
    );

    expect(screen.getByText(/Word 1 of 4/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Next/i }));
    expect(screen.getByText(/Word 2 of 4/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Back/i }));
    expect(screen.getByText(/Word 1 of 4/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Reset/i }));
    expect(screen.getByText(/Word 1 of 4/i)).toBeInTheDocument();
  });

  it('advances words automatically during playback and pauses at the end', () => {
    vi.useFakeTimers();
    render(
      <KineticStreamView
        text="One Two"
        wordsPerMinute={300}
        chunkSize={1}
        anchorHighlight={false}
        isActive
      />,
    );

    act(() => {
      screen.getByRole('button', { name: /Start Stream/i }).click();
    });
    expect(screen.getByRole('button', { name: /Pause Stream/i })).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(250);
    });
    expect(screen.getByText('Two')).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(250);
    });
    expect(screen.getByRole('button', { name: /Start Stream/i })).toBeInTheDocument();
  });

  it('shows reduced-motion guidance when system preference is enabled', () => {
    vi.spyOn(window, 'matchMedia').mockImplementation(
      (query: string) =>
        ({
          matches: query === '(prefers-reduced-motion: reduce)',
          media: query,
          onchange: null,
          addEventListener: vi.fn(),
          removeEventListener: vi.fn(),
          dispatchEvent: vi.fn(),
        }) as unknown as MediaQueryList,
    );

    render(
      <KineticStreamView
        text="Calm reading"
        wordsPerMinute={200}
        chunkSize={1}
        anchorHighlight={false}
        isActive
      />,
    );

    expect(screen.getByText(/Reduced-motion preference detected/i)).toBeInTheDocument();
  });
});
