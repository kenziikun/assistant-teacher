import { useState, FormEvent } from 'react';
import { Key, AlertCircle, Loader } from 'lucide-react';
import { callGemini } from '../modules/gemini';

interface KeyGuardProps {
  onSave: (key: string) => void;
}

export default function KeyGuard({ onSave }: KeyGuardProps) {
  const [keyInput, setKeyInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const cleanKey = keyInput.trim();
    if (!cleanKey) {
      setError('Kunci API tidak boleh kosong');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      // Validate key with a minimal check
      await callGemini({
        apiKey: cleanKey,
        prompt: 'Say "ok" in JSON format: {"status": "ok"}',
      });
      onSave(cleanKey);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Kunci API tidak valid atau masalah koneksi.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50 p-4">
      <div className="w-full max-w-md bg-white rounded-xl shadow-md p-6 space-y-6">
        <div className="text-center space-y-2">
          <div className="inline-flex p-3 bg-blue-50 text-blue-600 rounded-full">
            <Key className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900">Selamat Datang</h2>
          <p className="text-sm text-gray-600">
            Aplikasi Asisten Guru SD Kelas 3 membutuhkan Kunci API Google Gemini untuk
            bekerja.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="api-key"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Masukkan API Key Gemini
            </label>
            <input
              id="api-key"
              type="password"
              placeholder="AIzaSy..."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
              value={keyInput}
              onChange={(e) => setKeyInput(e.target.value)}
              disabled={loading}
            />
          </div>

          {error && (
            <div className="flex gap-2 p-3 bg-red-50 text-red-700 text-xs rounded-lg items-start">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 py-2 px-4 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-medium rounded-lg text-sm transition-colors"
          >
            {loading ? (
              <>
                <Loader className="w-4 h-4 animate-spin" />
                <span>Memvalidasi...</span>
              </>
            ) : (
              'Simpan & Lanjutkan'
            )}
          </button>
        </form>

        <div className="border-t border-gray-100 pt-4 space-y-2">
          <h3 className="text-xs font-semibold text-gray-900">
            Cara mendapatkan API Key gratis:
          </h3>
          <ol className="text-xs text-gray-600 list-decimal list-inside space-y-1">
            <li>Kunjungi Google AI Studio.</li>
            <li>Login menggunakan akun Google Anda.</li>
            <li>Klik tombol &quot;Get API key&quot;.</li>
            <li>Buat key baru dan salin ke kolom di atas.</li>
          </ol>
        </div>
      </div>
    </div>
  );
}
