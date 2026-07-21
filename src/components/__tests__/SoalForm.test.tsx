import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import SoalForm from '../SoalForm';
import * as gemini from '../../modules/gemini';

vi.mock('../../modules/gemini', () => ({
  callGemini: vi.fn(),
  GEMINI_API_URL: 'https://example.com',
}));

describe('SoalForm', () => {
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

  it('generates PG questions and saves', async () => {
    const mockSoal = {
      soal: [
        {
          pertanyaan: 'Siapakah presiden pertama?',
          pilihan: { A: 'A', B: 'B', C: 'C', D: 'Soekarno' },
        },
      ],
      kunciJawaban: ['D'],
    };
    vi.mocked(gemini.callGemini).mockResolvedValueOnce(JSON.stringify(mockSoal));
    const onSaved = vi.fn();

    render(<SoalForm apiKey="some-key" onSaved={onSaved} />);

    fireEvent.change(screen.getByPlaceholderText(/cth: Matematika/i), {
      target: { value: 'Sejarah' },
    });
    fireEvent.change(screen.getByPlaceholderText(/cth: Perkalian/i), {
      target: { value: 'Kemerdekaan' },
    });

    fireEvent.click(screen.getByRole('button', { name: /Buat Soal/i }));

    const questionInput = await screen.findByDisplayValue('Siapakah presiden pertama?');
    expect(questionInput).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Simpan ke Riwayat/i }));

    await waitFor(() => {
      expect(onSaved).toHaveBeenCalled();
    });
  });
});
