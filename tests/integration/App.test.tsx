import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { App } from '../../src/App';

describe('App primary user flows', () => {
  it('supports switching passages, spotlight navigation, kinetic stream, and insights drawer', async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(
      screen.getByRole('heading', {
        name: /Adaptive, Neuro-Inclusive Reading & Focus Studio/i,
      }),
    ).toBeInTheDocument();

    // Switch curated passage
    const passageSelect = screen.getByLabelText('Curated Passage');
    await user.selectOptions(passageSelect, 'cognitive-rhythm-focus');
    expect(screen.getByText(/Continuous scrolling often pulls readers/i)).toBeInTheDocument();

    // Enable Focus Spotlight and step paragraphs forward and back
    await user.click(screen.getByRole('button', { name: /Focus Spotlight:/i }));
    expect(screen.getByText(/Spotlight on paragraph 1 of 3/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Next Paragraph' }));
    expect(screen.getByText(/Spotlight on paragraph 2 of 3/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Previous Paragraph' }));
    expect(screen.getByText(/Spotlight on paragraph 1 of 3/i)).toBeInTheDocument();

    // Switch tabs via keyboard ArrowRight and ArrowLeft
    const editorialTab = screen.getByRole('tab', { name: 'Editorial View' });
    editorialTab.focus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('progressbar', { name: /Kinetic stream/i })).toBeInTheDocument();

    const kineticTab = screen.getByRole('tab', { name: 'Kinetic Stream' });
    kineticTab.focus();
    await user.keyboard('{ArrowLeft}');
    expect(screen.getByRole('article', { name: /Formatted reading passage/i })).toBeInTheDocument();

    // Toggle Zen Canvas distraction-free pitch mode and restore studio
    await user.click(screen.getByRole('button', { name: 'Zen Canvas' }));
    expect(screen.queryByLabelText('Sensory and audio customization')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Show Studio' }));
    expect(screen.getByLabelText('Sensory and audio customization')).toBeInTheDocument();

    // Open lazy-loaded Insights & Check drawer, test Tab wrap and comprehension check
    await user.click(screen.getByRole('button', { name: /Insights & Check/i }));
    const dialog = await screen.findByRole('dialog', {
      name: /On-Device Comprehension Insights/i,
    });
    expect(dialog).toBeInTheDocument();

    await user.keyboard('{Shift>}{Tab}{/Shift}');
    await user.keyboard('{Tab}');

    const firstQuizOption = dialog.querySelectorAll('button')[1];
    if (firstQuizOption) {
      await user.click(firstQuizOption);
      expect(await screen.findByText(/Correct!|Not quite\./i)).toBeInTheDocument();
    }

    await user.keyboard('{Escape}');
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
  });

  it('handles custom text input, file import validation, soundscape fallback, and clear text', async () => {
    const user = userEvent.setup();
    vi.stubGlobal('AudioContext', undefined);
    render(<App />);

    // Direct textarea editing
    const textarea = screen.getByLabelText('Document Text');
    await user.clear(textarea);
    await user.type(textarea, 'Fresh local adaptive reading note.');
    expect(screen.getByText(/Fresh local adaptive reading note/i)).toBeInTheDocument();

    // Import invalid file extension
    const fileInput = screen.getByLabelText('Import plain text or Markdown file');
    const invalidFile = new File(['bad'], 'script.exe', { type: 'application/octet-stream' });
    fireEvent.change(fileInput, { target: { files: [invalidFile] } });
    expect(await screen.findByRole('alert')).toHaveTextContent('.txt');

    // Import valid markdown file
    const validFile = new File(['Imported markdown paragraph.'], 'study.md', {
      type: 'text/markdown',
    });
    Object.defineProperty(validFile, 'text', {
      value: () => Promise.resolve('Imported markdown paragraph.'),
    });
    fireEvent.change(fileInput, { target: { files: [validFile] } });
    expect(await screen.findByText(/Imported markdown paragraph/i)).toBeInTheDocument();

    // Soundscape unavailable fallback + volume slider
    await user.click(screen.getByRole('button', { name: 'Soft Pink Rain' }));
    expect(screen.getByText(/Web Audio synthesizer is unavailable/i)).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('Ambient Volume'), { target: { value: '0.6' } });
    expect(screen.getByText('60%')).toBeInTheDocument();

    // Clear text empty fallback
    await user.click(screen.getByRole('button', { name: 'Clear Text' }));
    expect(
      screen.getByText(/No reading text loaded\. Select a curated passage/i),
    ).toBeInTheDocument();

    vi.unstubAllGlobals();
  });
});
