import { useState, useEffect } from 'react';
import { Loader, AlertCircle, Save, Check } from 'lucide-react';
import { useGroq } from '../hooks/useGroq';
import { buildSoalPrompt, parseSoal } from '../modules/generate';
import { storage } from '../modules/storage';
import type { KumpulanSoal, RiwayatEntry, SoalType } from '../types';

interface SoalFormProps {
  apiKey: string;
  initial?: KumpulanSoal | null;
  onSaved?: (entry: RiwayatEntry) => void;
}

function makeId(): string {
  return `soal-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export default function SoalForm({ apiKey, initial, onSaved }: SoalFormProps) {
  const [mataPelajaran, setMataPelajaran] = useState(initial?.mataPelajaran ?? '');
  const [topik, setTopik] = useState(initial?.topik ?? '');
  const [count, setCount] = useState<number>(initial?.soal.length ?? 10);
  const [difficulty, setDifficulty] = useState<'Mudah' | 'Sedang' | 'Sulit'>(
    initial?.kesulitan ?? 'Mudah'
  );
  const [type, setType] = useState<SoalType>(initial?.tipe ?? 'PG');
  const [kumpulan, setKumpulan] = useState<KumpulanSoal | null>(initial ?? null);
  const [saved, setSaved] = useState(false);
  const { data, loading, error, generate, reset } = useGroq<KumpulanSoal>(apiKey);

  useEffect(() => {
    if (data) {
      setKumpulan({ ...data, mataPelajaran, topik });
      setSaved(false);
    }
  }, [data, mataPelajaran, topik]);

  const handleGenerate = async () => {
    if (!mataPelajaran.trim() || !topik.trim()) return;
    setKumpulan(null);
    reset();
    const prompt = buildSoalPrompt({
      mataPelajaran: mataPelajaran.trim(),
      topik: topik.trim(),
      count,
      difficulty,
      type,
    });
    const result = await generate(prompt, (raw) =>
      parseSoal(raw, {
        mataPelajaran: mataPelajaran.trim(),
        topik: topik.trim(),
        count,
        difficulty,
        type,
      })
    );
    if (result) {
      setKumpulan({
        ...result,
        mataPelajaran: mataPelajaran.trim(),
        topik: topik.trim(),
      });
    }
  };

  const handleRetry = () => handleGenerate();

  const persist = (next: KumpulanSoal) => {
    if (!next.mataPelajaran || !next.topik) return;
    const entry: RiwayatEntry = {
      id: makeId(),
      type: 'soal',
      title: `${next.mataPelajaran} - ${next.topik}`,
      payload: { type: 'soal', data: next },
      createdAt: Date.now(),
    };
    storage.saveRiwayat(entry);
    setSaved(true);
    onSaved?.(entry);
  };

  const handleSave = () => {
    if (kumpulan) persist(kumpulan);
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
            placeholder="cth: Matematika"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Topik</label>
          <input
            type="text"
            value={topik}
            onChange={(e) => setTopik(e.target.value)}
            placeholder="cth: Perkalian"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
          />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Jumlah</label>
            <input
              type="number"
              min={1}
              max={20}
              value={count}
              onChange={(e) => setCount(Number(e.target.value) || 1)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Kesulitan
            </label>
            <select
              value={difficulty}
              onChange={(e) =>
                setDifficulty(e.target.value as 'Mudah' | 'Sedang' | 'Sulit')
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white"
            >
              <option value="Mudah">Mudah</option>
              <option value="Sedang">Sedang</option>
              <option value="Sulit">Sulit</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Tipe Soal
          </label>
          <div className="grid grid-cols-2 gap-2">
            {(['PG', 'Essay'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setType(t)}
                className={`py-2 px-3 rounded-lg text-sm border ${
                  type === t
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-white text-gray-700 border-gray-300'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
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
            'Buat Soal'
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

      {kumpulan && (
        <div className="space-y-4 print-page">
          <header className="hidden print-only border-b border-gray-300 pb-2 mb-2">
            <h1 className="text-lg font-bold">
              {kumpulan.mataPelajaran} — {kumpulan.topik}
            </h1>
            <div className="flex justify-between text-sm">
              <span>Nama: _______ Kelas: 3 (tiga)</span>
              <span>Guru: Mumuh Muhtar S.Pd</span>
            </div>
          </header>

          <section className="bg-white border border-gray-200 rounded-xl p-4 space-y-3">
            <h3 className="text-sm font-semibold text-gray-900">
              Soal ({kumpulan.tipe}, {kumpulan.kesulitan})
            </h3>
            {kumpulan.soal.map((s, i) => (
              <div
                key={i}
                className="border border-gray-100 rounded-lg p-3 space-y-2 avoid-break"
              >
                <div className="flex items-start gap-2">
                  <span className="font-semibold text-sm">{i + 1}.</span>
                  <textarea
                    value={s.pertanyaan}
                    onChange={(e) => {
                      const next = [...kumpulan.soal];
                      next[i] = { ...s, pertanyaan: e.target.value };
                      setKumpulan({ ...kumpulan, soal: next });
                    }}
                    rows={2}
                    className="no-print w-full px-2 py-1 border border-gray-200 rounded text-sm resize-y"
                  />
                  <p className="print-only text-sm whitespace-pre-wrap flex-1">{s.pertanyaan}</p>
                </div>
                {kumpulan.tipe === 'PG' && 'pilihan' in s && (
                  <div className="grid grid-cols-1 gap-1 pl-6">
                    {(['A', 'B', 'C', 'D'] as const).map((opt) => (
                      <div key={opt} className="flex items-center gap-2">
                        <span className="text-xs font-semibold w-4">{opt.toLowerCase()}.</span>
                        <input
                          type="text"
                          value={s.pilihan[opt]}
                          onChange={(e) => {
                            const next = [...kumpulan.soal];
                            const cur = next[i] as { pertanyaan: string; pilihan: typeof s.pilihan };
                            next[i] = {
                              ...cur,
                              pilihan: { ...cur.pilihan, [opt]: e.target.value },
                            };
                            setKumpulan({ ...kumpulan, soal: next });
                          }}
                          className="no-print w-full px-2 py-1 border border-gray-200 rounded text-sm"
                        />
                        <span className="print-only text-sm flex-1">{s.pilihan[opt]}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </section>

          <section className="no-print bg-white border border-gray-200 rounded-xl p-4 space-y-2 avoid-break">
            <h3 className="text-sm font-semibold text-gray-900">Kunci Jawaban</h3>
            {kumpulan.kunciJawaban.map((k, i) => (
              <div key={i} className="flex items-center gap-2">
                <span className="text-xs font-semibold w-6">{i + 1}.</span>
                <input
                  type="text"
                  value={k}
                  onChange={(e) => {
                    const next = [...kumpulan.kunciJawaban];
                    next[i] = e.target.value;
                    setKumpulan({ ...kumpulan, kunciJawaban: next });
                  }}
                  className="w-full px-2 py-1 border border-gray-200 rounded text-sm"
                />
              </div>
            ))}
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
