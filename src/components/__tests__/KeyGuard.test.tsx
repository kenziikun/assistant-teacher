import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import KeyGuard from '../KeyGuard';
import * as groq from '../../modules/groq';

vi.mock('../../modules/groq', () => ({
  callGroq: vi.fn(),
  GROQ_API_URL: 'https://example.com',
}));

describe('KeyGuard', () => {
  beforeEach(() => {
    vi.mocked(groq.callGroq).mockReset();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('shows error when input is empty', async () => {
    render(<KeyGuard onSave={vi.fn()} />);
    fireEvent.click(screen.getByRole('button', { name: /simpan/i }));
    expect(await screen.findByText(/Kunci API tidak boleh kosong/i)).toBeInTheDocument();
  });

  it('shows error from callGroq failure', async () => {
    vi.mocked(groq.callGroq).mockRejectedValue(new Error('Unauthorized'));
    render(<KeyGuard onSave={vi.fn()} />);
    fireEvent.change(screen.getByLabelText(/Masukkan API Key/i), {
      target: { value: 'bad-key' },
    });
    fireEvent.click(screen.getByRole('button', { name: /simpan/i }));
    expect(await screen.findByText(/Unauthorized/i)).toBeInTheDocument();
    expect(groq.callGroq).toHaveBeenCalled();
  });

  it('calls onSave when validation succeeds', async () => {
    vi.mocked(groq.callGroq).mockResolvedValue('{"status":"ok"}');
    const onSave = vi.fn();
    render(<KeyGuard onSave={onSave} />);
    fireEvent.change(screen.getByLabelText(/Masukkan API Key/i), {
      target: { value: 'good-key' },
    });
    fireEvent.click(screen.getByRole('button', { name: /simpan/i }));
    await waitFor(() => {
      expect(onSave).toHaveBeenCalledWith('good-key');
    });
  });
});
