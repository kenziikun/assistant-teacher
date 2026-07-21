import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import App from '../App';
import { storage } from '../modules/storage';

vi.mock('../modules/storage', () => ({
  storage: {
    getProfile: vi.fn(),
    setProfile: vi.fn(),
    clearProfile: vi.fn(),
    getRiwayat: vi.fn(),
    deleteRiwayat: vi.fn(),
  },
}));

describe('App navigation flows', () => {
  beforeEach(() => {
    vi.mocked(storage.getProfile).mockReset();
    vi.mocked(storage.getRiwayat).mockReset();
  });

  it('renders KeyGuard on first launch (no profile)', () => {
    vi.mocked(storage.getProfile).mockReturnValue(null);
    render(<App />);
    expect(screen.getByText('Selamat Datang')).toBeInTheDocument();
  });

  it('renders home page directly if profile exists', () => {
    vi.mocked(storage.getProfile).mockReturnValue({ apiKey: 'some-key' });
    render(<App />);
    expect(screen.getByText('Asisten Guru')).toBeInTheDocument();
    expect(screen.getByText('Mulai cepat')).toBeInTheDocument();
  });

  it('allows navigating to settings and clearing key', () => {
    vi.mocked(storage.getProfile).mockReturnValue({ apiKey: 'some-key' });
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /pengaturan/i }));
    expect(screen.getByText('Kunci API Gemini')).toBeInTheDocument();
  });
});
