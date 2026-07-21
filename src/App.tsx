import { useState, useEffect } from 'react';
import { Printer, BookOpen, ClipboardList, Settings as SettingsIcon, History, Home } from 'lucide-react';
import KeyGuard from './components/KeyGuard';
import Settings from './components/Settings';
import MateriForm from './components/MateriForm';
import SoalForm from './components/SoalForm';
import RiwayatList from './components/RiwayatList';
import { storage } from './modules/storage';
import type { ProfilPengguna, RiwayatEntry } from './types';

type View = 'home' | 'materi' | 'soal' | 'riwayat' | 'settings';

export default function App() {
  const [profile, setProfile] = useState<ProfilPengguna | null>(null);
  const [view, setView] = useState<View>('home');
  const [openEntry, setOpenEntry] = useState<RiwayatEntry | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    setProfile(storage.getProfile());
  }, []);

  const handleSaveProfile = (key: string) => {
    storage.setProfile({ apiKey: key });
    setProfile({ apiKey: key });
  };

  const handleUpdateProfile = (key: string) => {
    storage.setProfile({ apiKey: key });
    setProfile({ apiKey: key });
  };

  const handleClearProfile = () => {
    storage.clearProfile();
    setProfile(null);
    setView('home');
  };

  const handleSaved = () => {
    setRefreshKey((k) => k + 1);
  };

  const handlePrint = () => {
    window.print();
  };

  if (view === 'settings') {
    return (
      <Settings
        apiKey={profile?.apiKey ?? ''}
        onUpdateKey={handleUpdateProfile}
        onClearKey={handleClearProfile}
        onBack={() => setView('home')}
      />
    );
  }

  if (view === 'riwayat') {
    return (
      <div>
        <RiwayatList
          refreshKey={refreshKey}
          onBack={() => setView('home')}
          onOpenMateri={(entry) => {
            setOpenEntry(entry);
            setView('materi');
          }}
          onOpenSoal={(entry) => {
            setOpenEntry(entry);
            setView('soal');
          }}
        />
      </div>
    );
  }

  const renderContent = () => {
    if (view === 'materi') {
      const initial =
        openEntry?.type === 'materi' && openEntry.payload.type === 'materi'
          ? openEntry.payload.data
          : null;
      return (
        <MateriForm
          apiKey={profile?.apiKey ?? ''}
          initial={initial}
          onSaved={handleSaved}
        />
      );
    }
    if (view === 'soal') {
      const initial =
        openEntry?.type === 'soal' && openEntry.payload.type === 'soal'
          ? openEntry.payload.data
          : null;
      return (
        <SoalForm
          apiKey={profile?.apiKey ?? ''}
          initial={initial}
          onSaved={handleSaved}
        />
      );
    }
    return (
      <div className="space-y-3">
        <h2 className="text-lg font-semibold text-gray-900">Mulai cepat</h2>
        <button
          onClick={() => {
            setOpenEntry(null);
            setView('materi');
          }}
          className="w-full flex items-center gap-3 p-4 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 text-left"
        >
          <BookOpen className="w-5 h-5 text-blue-600" />
          <div>
            <p className="font-medium text-gray-900">Buat Materi</p>
            <p className="text-xs text-gray-500">Ringkasan, kosakata, ide kegiatan</p>
          </div>
        </button>
        <button
          onClick={() => {
            setOpenEntry(null);
            setView('soal');
          }}
          className="w-full flex items-center gap-3 p-4 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 text-left"
        >
          <ClipboardList className="w-5 h-5 text-blue-600" />
          <div>
            <p className="font-medium text-gray-900">Buat Soal</p>
            <p className="text-xs text-gray-500">Latihan formatif PG / Essay</p>
          </div>
        </button>
      </div>
    );
  };

  // If no profile AND they are not inside settings/riwayat viewing screens, show KeyGuard
  // Note: they can open view === 'riwayat' without profile, allowing local reading of cached entries!
  const hasKey = !!profile?.apiKey;
  const isViewingStored = openEntry !== null;

  if (!hasKey && (view as string) !== 'riwayat' && !isViewingStored) {
    return <KeyGuard onSave={handleSaveProfile} />;
  }

  return (
    <div className="max-w-md mx-auto p-4 space-y-4">
      <header className="flex items-center justify-between no-print">
        <div className="flex items-center gap-2">
          <Home className="w-5 h-5 text-blue-600" />
          <h1 className="text-xl font-bold text-gray-900">Asisten Guru</h1>
        </div>
        <div className="flex items-center gap-1">
          {(view === 'materi' || view === 'soal') && (
            <button
              aria-label="Cetak / Simpan PDF"
              onClick={handlePrint}
              className="p-2 rounded-lg hover:bg-gray-100"
            >
              <Printer className="w-5 h-5" />
            </button>
          )}
          <button
            aria-label="Riwayat"
            onClick={() => setView('riwayat')}
            className="p-2 rounded-lg hover:bg-gray-100"
          >
            <History className="w-5 h-5" />
          </button>
          <button
            aria-label="Pengaturan"
            onClick={() => setView('settings')}
            className="p-2 rounded-lg hover:bg-gray-100"
          >
            <SettingsIcon className="w-5 h-5" />
          </button>
        </div>
      </header>

      {renderContent()}

      {(view === 'materi' || view === 'soal') && (
        <button
          onClick={() => {
            setOpenEntry(null);
            setView('home');
          }}
          className="no-print w-full py-2 px-4 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg text-sm"
        >
          Kembali ke Beranda
        </button>
      )}
    </div>
  );
}
