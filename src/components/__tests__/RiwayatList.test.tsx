import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import RiwayatList from '../RiwayatList';
import { storage } from '../../modules/storage';

vi.mock('../../modules/storage', () => ({
  storage: {
    getRiwayat: vi.fn(),
    deleteRiwayat: vi.fn(),
  },
}));

describe('RiwayatList', () => {
  beforeEach(() => {
    vi.mocked(storage.getRiwayat).mockReset();
    vi.mocked(storage.deleteRiwayat).mockReset();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders empty state', () => {
    vi.mocked(storage.getRiwayat).mockReturnValue([]);
    render(
      <RiwayatList
        refreshKey={1}
        onOpenMateri={vi.fn()}
        onOpenSoal={vi.fn()}
        onBack={vi.fn()}
      />
    );
    expect(
      screen.getByText('Belum ada materi atau soal yang tersimpan.')
    ).toBeInTheDocument();
  });

  it('renders entries and calls deletion', () => {
    const list = [
      {
        id: '123',
        type: 'materi' as const,
        title: 'IPAS - Fotosintesis',
        createdAt: Date.now(),
        payload: {
          type: 'materi' as const,
          data: {
            mataPelajaran: 'IPAS',
            topik: 'Fotosintesis',
            ringkasan: 'Test',
            kosakataKunci: [],
            ideKegiatan: [],
          },
        },
      },
    ];
    vi.mocked(storage.getRiwayat).mockReturnValue(list);
    const onOpen = vi.fn();

    render(
      <RiwayatList
        refreshKey={1}
        onOpenMateri={onOpen}
        onOpenSoal={vi.fn()}
        onBack={vi.fn()}
      />
    );

    expect(screen.getByText('IPAS - Fotosintesis')).toBeInTheDocument();
    fireEvent.click(screen.getByText('IPAS - Fotosintesis'));
    expect(onOpen).toHaveBeenCalledWith(list[0]);

    fireEvent.click(screen.getByRole('button', { name: /Hapus IPAS - Fotosintesis/i }));
    expect(storage.deleteRiwayat).toHaveBeenCalledWith('123');
  });
});
