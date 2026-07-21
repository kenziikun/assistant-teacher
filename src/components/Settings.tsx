import { useState } from 'react';
import { ArrowLeft, Trash2, Edit3, Check, X } from 'lucide-react';

interface SettingsProps {
  apiKey: string;
  onUpdateKey: (key: string) => void;
  onClearKey: () => void;
  onBack: () => void;
}

export default function Settings({ apiKey, onUpdateKey, onClearKey, onBack }: SettingsProps) {
  const [editing, setEditing] = useState(false);
  const [draftKey, setDraftKey] = useState(apiKey);
  const [confirming, setConfirming] = useState(false);

  const masked = apiKey ? `${apiKey.slice(0, 4)}…${apiKey.slice(-4)}` : '';

  const handleSave = () => {
    if (!draftKey.trim()) return;
    onUpdateKey(draftKey.trim());
    setEditing(false);
  };

  const handleCancel = () => {
    setDraftKey(apiKey);
    setEditing(false);
  };

  return (
    <div className="max-w-md mx-auto p-4 space-y-6">
      <header className="flex items-center gap-2 no-print">
        <button
          aria-label="Kembali"
          onClick={onBack}
          className="p-2 rounded-lg hover:bg-gray-100"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-xl font-bold text-gray-900">Pengaturan</h1>
      </header>

      <section className="bg-white border border-gray-200 rounded-xl p-4 space-y-3 no-print">
        <h2 className="text-sm font-semibold text-gray-900">Kunci API Gemini</h2>

        {!editing ? (
          <>
            <p className="text-sm text-gray-700 font-mono">{masked}</p>
            <div className="flex gap-2">
              <button
                onClick={() => setEditing(true)}
                className="flex-1 flex items-center justify-center gap-1 py-2 px-3 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm"
              >
                <Edit3 className="w-4 h-4" /> Edit
              </button>
              <button
                onClick={() => setConfirming(true)}
                className="flex-1 flex items-center justify-center gap-1 py-2 px-3 bg-red-50 text-red-700 hover:bg-red-100 rounded-lg text-sm"
              >
                <Trash2 className="w-4 h-4" /> Hapus
              </button>
            </div>
          </>
        ) : (
          <>
            <input
              type="text"
              value={draftKey}
              onChange={(e) => setDraftKey(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm font-mono"
            />
            <div className="flex gap-2">
              <button
                onClick={handleSave}
                className="flex-1 flex items-center justify-center gap-1 py-2 px-3 bg-blue-600 text-white rounded-lg text-sm"
              >
                <Check className="w-4 h-4" /> Simpan
              </button>
              <button
                onClick={handleCancel}
                className="flex-1 flex items-center justify-center gap-1 py-2 px-3 bg-gray-100 rounded-lg text-sm"
              >
                <X className="w-4 h-4" /> Batal
              </button>
            </div>
          </>
        )}

        {confirming && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg space-y-2">
            <p className="text-sm text-red-700">
              Hapus kunci? Riwayat Anda tetap tersimpan.
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => {
                  onClearKey();
                  setConfirming(false);
                }}
                className="flex-1 py-2 px-3 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm"
              >
                Ya, hapus
              </button>
              <button
                onClick={() => setConfirming(false)}
                className="flex-1 py-2 px-3 bg-gray-100 rounded-lg text-sm"
              >
                Batal
              </button>
            </div>
          </div>
        )}
      </section>

      <section className="bg-blue-50 border border-blue-100 rounded-xl p-4 no-print">
        <h3 className="text-xs font-semibold text-blue-900 mb-2">
          Cara mendapatkan API Key
        </h3>
        <ol className="text-xs text-blue-800 list-decimal list-inside space-y-1">
          <li>Buka Google AI Studio.</li>
          <li>Masuk dengan akun Google Anda.</li>
          <li>Klik &quot;Get API Key&quot; lalu buat key baru.</li>
          <li>Salin key dan tempel di sini.</li>
        </ol>
      </section>
    </div>
  );
}
