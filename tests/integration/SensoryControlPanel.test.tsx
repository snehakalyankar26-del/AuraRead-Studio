import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { createDefaultPreferences } from '../../src/constants/sensoryPresets';
import { VALIDATION_LIMITS } from '../../src/constants/validationLimits';
import { SensoryControlPanel } from '../../src/features/sensory/SensoryControlPanel';

describe('SensoryControlPanel', () => {
  it('applies presets, updates sliders/toggles, exports JSON, and validates imports', async () => {
    const user = userEvent.setup();
    const defaults = createDefaultPreferences(false);
    const onApplyPreset = vi.fn();
    const onUpdatePreference = vi.fn();
    const onReset = vi.fn();
    const onExportJson = vi.fn(() => '{"version":1}');
    const onImportJson = vi.fn((raw: string) =>
      raw.includes('bad') ? 'Preset file is not valid JSON.' : null,
    );
    const onAnnounce = vi.fn();

    const createUrlSpy = vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:mock');
    const revokeUrlSpy = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => undefined);
    const anchorClickSpy = vi
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(() => undefined);

    render(
      <SensoryControlPanel
        preferences={defaults}
        onApplyPreset={onApplyPreset}
        onUpdatePreference={onUpdatePreference}
        onReset={onReset}
        onExportJson={onExportJson}
        onImportJson={onImportJson}
        onAnnounce={onAnnounce}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Dyslexia Ease' }));
    expect(onApplyPreset).toHaveBeenCalledWith('dyslexiaEase');

    await user.selectOptions(screen.getByLabelText('Color Surface'), 'sage');
    expect(onUpdatePreference).toHaveBeenCalledWith('theme', 'sage');

    await user.selectOptions(screen.getByLabelText('Typeface'), 'mono');
    expect(onUpdatePreference).toHaveBeenCalledWith('fontFamily', 'mono');

    fireEvent.change(screen.getByLabelText('Font Size'), { target: { value: '22' } });
    fireEvent.change(screen.getByLabelText('Line Height'), { target: { value: '1.85' } });
    fireEvent.change(screen.getByLabelText('Letter Tracking'), { target: { value: '0.05' } });
    fireEvent.change(screen.getByLabelText('Stream Pace'), { target: { value: '280' } });
    fireEvent.change(screen.getByLabelText('Words Per Beat'), { target: { value: '2' } });
    expect(onUpdatePreference).toHaveBeenCalledWith('fontSizePx', 22);
    expect(onUpdatePreference).toHaveBeenCalledWith('wordsPerMinute', 280);
    expect(onUpdatePreference).toHaveBeenCalledWith('chunkSize', 2);

    await user.click(screen.getByRole('button', { name: /Anchor Highlights:/i }));
    expect(onUpdatePreference).toHaveBeenCalledWith('anchorHighlight', false);

    await user.click(screen.getByRole('button', { name: /Focus Spotlight:/i }));
    expect(onUpdatePreference).toHaveBeenCalledWith('focusSpotlight', true);

    await user.click(screen.getByRole('button', { name: 'Export Preset JSON' }));
    expect(onExportJson).toHaveBeenCalled();
    expect(createUrlSpy).toHaveBeenCalled();
    expect(anchorClickSpy).toHaveBeenCalled();
    expect(revokeUrlSpy).toHaveBeenCalled();

    const fileInput = screen.getByLabelText('Import sensory profile JSON');
    const badFile = new File(['bad'], 'broken.json', { type: 'application/json' });
    Object.defineProperty(badFile, 'text', { value: () => Promise.resolve('bad') });
    fireEvent.change(fileInput, { target: { files: [badFile] } });
    expect(await screen.findByRole('alert')).toHaveTextContent('Preset file is not valid JSON.');

    const oversizedFile = new File(
      ['x'.repeat(VALIDATION_LIMITS.MAX_PRESET_JSON_BYTES + 10)],
      'huge.json',
      { type: 'application/json' },
    );
    fireEvent.change(fileInput, { target: { files: [oversizedFile] } });
    expect(await screen.findByRole('alert')).toHaveTextContent('16 KB limit');

    const goodFile = new File(['{"theme":"dark"}'], 'good.json', { type: 'application/json' });
    Object.defineProperty(goodFile, 'text', {
      value: () => Promise.resolve('{"theme":"dark"}'),
    });
    fireEvent.change(fileInput, { target: { files: [goodFile] } });
    await waitFor(() => {
      expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: 'Reset Defaults' }));
    expect(onReset).toHaveBeenCalled();

    createUrlSpy.mockRestore();
    revokeUrlSpy.mockRestore();
    anchorClickSpy.mockRestore();
  });
});
