import { useState, useEffect } from 'react';
import { Trash2, BookOpen, ClipboardList, ArrowLeft } from 'lucide-react';
import { storage } from '../modules/storage';
import type { RiwayatEntry } from '../types';

interface RiwayatListProps {
  refreshKey: number;
  onOpenMateri: (entry: RiwayatEntry) => void;
  onOpenSoal: (entry: RiwayatEntry) => void;
  onBack: () => void;
}

function formatDate(ts: number): string {
  return new Date(ts).toLocaleString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function RiwayatList({
  refreshKey,
  onOpenMateri,
  onOpenSoal,
  onBack,
}: RiwayatListProps) {
  const [entries, setEntries] = useState<RiwayatEntry[]>([]);

  useEffect(() => {
    setEntries(storage.getRiwayat());
  }, [refreshKey]);

  const handleDelete = (id: string) => {
    storage.deleteRiwayat(id);
    setEntries((prev) => prev.filter((e) => e.id !== id));
  };

  return (
    <div className="max-w-md mx-auto p-4 space-y-4">
      <header className="flex items-center gap-2 no-print">
        <button
          aria-label="Kembali"
          onClick={onBack}
          className="p-2 rounded-lg hover:bg-gray-100"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-xl font-bold text-gray-900">Riwayat</h1>
      </header>

      {entries.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-xl p-6 text-center text-sm text-gray-500 no-print">
          Belum ada materi atau soal yang tersimpan.
        </div>
      ) : (
        <ul className="space-y-2 no-print">
          {entries.map((entry) => (
            <li
              key={entry.id}
              className="bg-white border border-gray-200 rounded-xl p-3 flex items-center gap-3"
            >
              <div className="shrink-0 w-10 h-10 rounded-lg flex items-center justify-center bg-blue-50 text-blue-600">
                {entry.type === 'materi' ? (
                  <BookOpen className="w-5 h-5" />
                ) : (
                  <ClipboardList className="w-5 h-5" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <button
                  onClick={() =>
                    entry.type === 'materi'
                      ? onOpenMateri(entry)
                      : onOpenSoal(entry)
                  }
                  className="text-left w-full"
                >
                  <p className="text-sm font-medium text-gray-900 truncate">
                    {entry.title}
                  </p>
                  <p className="text-xs text-gray-500">
                    {entry.type === 'materi' ? 'Materi' : 'Soal'} ·{' '}
                    {formatDate(entry.createdAt)}
                  </p>
                </button>
              </div>
              <button
                aria-label={`Hapus ${entry.title}`}
                onClick={() => handleDelete(entry.id)}
                className="shrink-0 p-2 text-red-600 hover:bg-red-50 rounded-lg"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
