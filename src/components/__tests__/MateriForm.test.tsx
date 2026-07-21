import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import MateriForm from '../MateriForm';
import * as groq from '../../modules/groq';

vi.mock('../../modules/groq', () => ({
  callGroq: vi.fn(),
  GROQ_API_URL: 'https://example.com',
}));

describe('MateriForm', () => {
  beforeEach(() => {
    vi.mocked(groq.callGroq).mockReset();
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
      pengantar: 'Test pengantar bab',
      subBab: [
        {
          judul: 'Sub-bab 1',
          konten: 'Konten 1 detail',
          saranIlustrasi: 'Ilustrasi 1',
        },
      ],
      kesimpulan: 'Kesimpulan bab',
    };
    vi.mocked(groq.callGroq).mockResolvedValueOnce(JSON.stringify(mockMateri));
    const onSaved = vi.fn();

    render(<MateriForm apiKey="some-key" onSaved={onSaved} />);

    fireEvent.change(screen.getByPlaceholderText(/cth: Bahasa Indonesia/i), {
      target: { value: 'IPAS' },
    });
    fireEvent.change(screen.getByPlaceholderText(/cth: Cerita Pendek/i), {
      target: { value: 'Tanaman' },
    });

    fireEvent.click(screen.getByRole('button', { name: /Buat Materi/i }));

    const pengantarTextarea = await screen.findByDisplayValue('Test pengantar bab');
    expect(pengantarTextarea).toBeInTheDocument();

    // edit pengantar
    fireEvent.change(pengantarTextarea, {
      target: { value: 'Test pengantar bab edited' },
    });

    // save
    fireEvent.click(screen.getByRole('button', { name: /Simpan ke Riwayat/i }));

    await waitFor(() => {
      expect(onSaved).toHaveBeenCalled();
    });
  });
});
