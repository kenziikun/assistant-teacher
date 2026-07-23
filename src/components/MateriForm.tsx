import { useState, useEffect } from 'react';
import { Loader, AlertCircle, Save, Check } from 'lucide-react';
import { useGroq } from '../hooks/useGroq';
import { buildMateriPrompt, parseMateri } from '../modules/generate';
import { storage } from '../modules/storage';
import type { MateriContent, RiwayatEntry } from '../types';

interface MateriFormProps {
  apiKey: string;
  initial?: MateriContent | null;
  onSaved?: (entry: RiwayatEntry) => void;
}

function makeId(): string {
  return `materi-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export default function MateriForm({ apiKey, initial, onSaved }: MateriFormProps) {
  const [mataPelajaran, setMataPelajaran] = useState(initial?.mataPelajaran ?? '');
  const [topik, setTopik] = useState(initial?.topik ?? '');
  const [content, setContent] = useState<MateriContent | null>(initial ?? null);
  const [saved, setSaved] = useState(false);
  const { data, loading, error, generate, reset } = useGroq<MateriContent>(apiKey);

  useEffect(() => {
    if (data) {
      setContent({ ...data, mataPelajaran, topik });
      setSaved(false);
    }
  }, [data, mataPelajaran, topik]);

  const handleGenerate = async () => {
    if (!mataPelajaran.trim() || !topik.trim()) return;
    setContent(null);
    reset();
    const prompt = buildMateriPrompt(mataPelajaran.trim(), topik.trim());
    const result = await generate(prompt, (raw) =>
      parseMateri(raw, mataPelajaran.trim(), topik.trim())
    );
    if (result) {
      setContent(result);
    }
  };

  const handleRetry = () => {
    handleGenerate();
  };

  const persist = (next: MateriContent) => {
    if (!next.mataPelajaran || !next.topik) return;
    const entry: RiwayatEntry = {
      id: makeId(),
      type: 'materi',
      title: `${next.mataPelajaran} - ${next.topik}`,
      payload: { type: 'materi', data: next },
      createdAt: Date.now(),
    };
    storage.saveRiwayat(entry);
    setSaved(true);
    onSaved?.(entry);
  };

  const handleSave = () => {
    if (content) persist(content);
  };

  return (
    <div className="space-y-4">
      <div className="no-print bg-white border border-gray-200 rounded-xl p-4 space-y-3">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Mata Pelajaran
          </label>
          <input
            type="text"
            value={mataPelajaran}
            onChange={(e) => setMataPelajaran(e.target.value)}
            placeholder="cth: Bahasa Indonesia"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Topik</label>
          <input
            type="text"
            value={topik}
            onChange={(e) => setTopik(e.target.value)}
            placeholder="cth: Cerita Pendek"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
          />
        </div>
        <button
          onClick={handleGenerate}
          disabled={loading || !mataPelajaran.trim() || !topik.trim()}
          className="w-full flex items-center justify-center gap-2 py-2 px-4 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white rounded-lg text-sm"
        >
          {loading ? (
            <>
              <Loader className="w-4 h-4 animate-spin" /> Menghasilkan...
            </>
          ) : (
            'Buat Materi'
          )}
        </button>
      </div>

      {error && (
        <div className="no-print flex flex-col gap-2 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
          <div className="flex gap-2 items-start">
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            onClick={handleRetry}
            className="self-end py-1 px-3 bg-red-600 hover:bg-red-700 text-white text-xs rounded"
          >
            Coba lagi
          </button>
        </div>
      )}

      {content && (
        <div className="space-y-4 print-page">
          <header className="hidden print-only border-b border-gray-300 pb-2 mb-4">
            <h1 className="text-lg font-bold">
              {content.mataPelajaran} — {content.topik}
            </h1>
            <div className="flex justify-between text-sm text-gray-600">
              <span>Materi Pembelajaran</span>
              <span>Guru: Mumuh Muhtar S.Pd</span>
            </div>
          </header>

          <section className="bg-white border border-gray-200 rounded-xl p-4 space-y-2 avoid-break">
            <h3 className="text-sm font-semibold text-gray-900 no-print">Pengantar Bab</h3>
            <textarea
              value={content.pengantar}
              onChange={(e) => setContent({ ...content, pengantar: e.target.value })}
              rows={4}
              className="no-print w-full px-3 py-2 border border-gray-200 rounded-lg text-sm resize-y"
            />
            <p className="print-only text-sm whitespace-pre-wrap">{content.pengantar}</p>
          </section>

          <section className="space-y-4">
            <h3 className="text-sm font-semibold text-gray-900 px-1 no-print">Sub-bab Materi</h3>
            {content.subBab.map((item, i) => (
              <div
                key={i}
                className="bg-white border border-gray-200 rounded-xl p-4 space-y-3 avoid-break"
              >
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1 no-print">
                    Judul Sub-bab
                  </label>
                  <input
                    type="text"
                    value={item.judul}
                    onChange={(e) => {
                      const next = [...content.subBab];
                      next[i] = { ...item, judul: e.target.value };
                      setContent({ ...content, subBab: next });
                    }}
                    className="no-print w-full px-3 py-2 border border-gray-200 rounded-lg text-sm font-medium"
                  />
                  <h2 className="print-only font-bold text-gray-900">{item.judul}</h2>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1 no-print">
                    Konten Materi
                  </label>
                  <textarea
                    value={item.konten}
                    onChange={(e) => {
                      const next = [...content.subBab];
                      next[i] = { ...item, konten: e.target.value };
                      setContent({ ...content, subBab: next });
                    }}
                    rows={6}
                    className="no-print w-full px-3 py-2 border border-gray-200 rounded-lg text-sm resize-y"
                  />
                  <p className="print-only text-sm whitespace-pre-wrap leading-relaxed text-gray-800">{item.konten}</p>
                </div>
                <div className="no-print">
                  <label className="block text-xs font-semibold text-gray-500 mb-1">
                    Saran Ilustrasi Visual
                  </label>
                  <input
                    type="text"
                    value={item.saranIlustrasi}
                    onChange={(e) => {
                      const next = [...content.subBab];
                      next[i] = { ...item, saranIlustrasi: e.target.value };
                      setContent({ ...content, subBab: next });
                    }}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs italic text-gray-600 bg-gray-50"
                  />
                </div>
              </div>
            ))}
          </section>

          <section className="bg-white border border-gray-200 rounded-xl p-4 space-y-2 avoid-break">
            <h3 className="text-sm font-semibold text-gray-900 no-print">Kesimpulan Bab</h3>
            <textarea
              value={content.kesimpulan}
              onChange={(e) => setContent({ ...content, kesimpulan: e.target.value })}
              rows={3}
              className="no-print w-full px-3 py-2 border border-gray-200 rounded-lg text-sm resize-y"
            />
            <p className="print-only text-sm whitespace-pre-wrap">{content.kesimpulan}</p>
          </section>

          <button
            onClick={handleSave}
            className="no-print w-full flex items-center justify-center gap-2 py-2 px-4 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm"
          >
            {saved ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
            {saved ? 'Tersimpan' : 'Simpan ke Riwayat'}
          </button>
        </div>
      )}
    </div>
  );
}
