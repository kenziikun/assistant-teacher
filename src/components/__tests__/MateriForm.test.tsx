import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import MateriForm from '../MateriForm';
import * as gemini from '../../modules/gemini';

vi.mock('../../modules/gemini', () => ({
  callGemini: vi.fn(),
  GEMINI_API_URL: 'https://example.com',
}));

describe('MateriForm', () => {
  beforeEach(() => {
    vi.mocked(gemini.callGemini).mockReset();
    vi.stubGlobal('localStorage', (() => {
      let store: Record<string, string> = {};
      return {
        getItem(key: string) {
          return store[key] || null;
        },
        setItem(key: string, value: string) {
          store[key] = value;
        },
        removeItem(key: string) {
          delete store[key];
        },
        clear() {
          store = {};
        },
      };
    })());
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('runs generation flow and saves to riwayat', async () => {
    const mockMateri = {
      ringkasan: 'Test ringkasan materi',
      kosakataKunci: ['kunci A', 'kunci B'],
      ideKegiatan: ['kegiatan 1'],
    };
    vi.mocked(gemini.callGemini).mockResolvedValueOnce(JSON.stringify(mockMateri));
    const onSaved = vi.fn();

    render(<MateriForm apiKey="some-key" onSaved={onSaved} />);

    fireEvent.change(screen.getByPlaceholderText(/cth: Bahasa Indonesia/i), {
      target: { value: 'IPAS' },
    });
    fireEvent.change(screen.getByPlaceholderText(/cth: Cerita Pendek/i), {
      target: { value: 'Tanaman' },
    });

    fireEvent.click(screen.getByRole('button', { name: /Buat Materi/i }));

    const ringkasanTextarea = await screen.findByDisplayValue('Test ringkasan materi');
    expect(ringkasanTextarea).toBeInTheDocument();

    // edit ringkasan
    fireEvent.change(ringkasanTextarea, {
      target: { value: 'Test ringkasan materi edited' },
    });

    // save
    fireEvent.click(screen.getByRole('button', { name: /Simpan ke Riwayat/i }));

    await waitFor(() => {
      expect(onSaved).toHaveBeenCalled();
    });
  });
});
