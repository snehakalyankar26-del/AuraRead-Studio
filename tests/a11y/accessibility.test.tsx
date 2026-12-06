import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { describe, expect, it } from 'vitest';
import { App } from '../../src/App';

async function expectNoAxeViolations(container: HTMLElement): Promise<void> {
  const results = await axe.run(container);
  const formatted = results.violations.map(
    (violation) => `${violation.id}: ${violation.description} (${String(violation.nodes.length)})`,
  );
  expect(formatted).toEqual([]);
}

describe('Accessibility compliance (WCAG 2.2 AA via axe-core)', () => {
  it('has zero axe violations in default Editorial View', async () => {
    const { container } = render(<App />);
    await expectNoAxeViolations(container);
  });

  it('has zero axe violations in Kinetic Stream View and High-Contrast Night theme', async () => {
    const user = userEvent.setup();
    const { container } = render(<App />);

    await user.click(screen.getByRole('button', { name: 'High-Contrast Night' }));
    await user.click(screen.getByRole('tab', { name: 'Kinetic Stream' }));

    await expectNoAxeViolations(container);
  });

  it('has zero axe violations when the Insights Drawer modal is open', async () => {
    const user = userEvent.setup();
    const { container } = render(<App />);

    await user.click(screen.getByRole('button', { name: /Insights & Check/i }));
    await screen.findByRole('dialog');

    await expectNoAxeViolations(container);
  });
});
