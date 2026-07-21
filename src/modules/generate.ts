import type {
  KumpulanSoal,
  MateriContent,
  SubBab,
  SoalType,
  SoalPG,
  SoalEssay,
} from '../types';

export class ParseError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ParseError';
  }
}

const BAHASA = 'Bahasa Indonesia';
const TAHUN = 'kelas 3 SD';
const FRAMEWORK = 'Kurikulum Merdeka';

export function buildMateriPrompt(mataPelajaran: string, topik: string): string {
  return [
    `Anda adalah asisten guru ${TAHUN} (${FRAMEWORK}).`,
    `Buatlah satu materi ajar UTUH PER BAB dalam ${BAHASA} yang ditargetkan langsung untuk dibaca oleh SISWA ${TAHUN}.`,
    `Mata Pelajaran: ${mataPelajaran}`,
    `Judul Bab/Topik: ${topik}`,
    ``,
    `Spesifikasi output:`,
    `- Kembalikan JSON VALID dengan response_mime_type=application/json.`,
    `- Jangan apit output dengan blok kode markdown (\`\`\`json).`,
    `- Gunakan bahasa anak-anak yang santun, menarik, sederhana, dan mudah dimengerti anak ${TAHUN}.`,
    `- Buatkan materi yang panjang, detail, dan mendalam (total 800 - 1500 kata).`,
    `- Struktur JSON:`,
    `  {`,
    `    "pengantar": "Teks pembuka bab yang menarik rasa ingin tahu siswa.",`,
    `    "subBab": [`,
    `      {`,
    `        "judul": "Nama Sub-bab A",`,
    `        "konten": "Penjelasan materi sub-bab A secara panjang, lengkap, dan detail disertai contoh konkret sehari-hari.",`,
    `        "saranIlustrasi": "Deskripsi gambar/ilustrasi visual bantuan untuk mempermudah siswa memahami materi sub-bab ini."`,
    `      }`,
    `    ],`,
    `    "kesimpulan": "Rangkuman singkat dan menyenangkan untuk diingat siswa."`,
    `  }`,
    `- Buat antara 2 sampai 4 sub-bab otomatis berdasarkan kedalaman materi pelajaran tersebut.`,
  ].join('\n');
}

export function parseMateri(raw: string, mataPelajaran: string, topik: string): MateriContent {
  const obj = safeParse(raw);
  const pengantar = typeof obj.pengantar === 'string' ? obj.pengantar.trim() : '';
  const kesimpulan = typeof obj.kesimpulan === 'string' ? obj.kesimpulan.trim() : '';
  
  const subBabRaw = Array.isArray(obj.subBab) ? obj.subBab : [];
  const subBab: SubBab[] = subBabRaw.map((s: unknown, i: number) => {
    const item = s as Record<string, unknown>;
    const judul = String(item.judul ?? `Sub-bab ${i + 1}`).trim();
    const konten = String(item.konten ?? '').trim();
    const saranIlustrasi = String(item.saranIlustrasi ?? '').trim();
    return { judul, konten, saranIlustrasi };
  });

  if (!pengantar) {
    throw new ParseError('Pengantar materi kosong dari AI');
  }
  if (subBab.length === 0) {
    throw new ParseError('Daftar sub-bab materi kosong dari AI');
  }

  return { mataPelajaran, topik, pengantar, subBab, kesimpulan };
}

interface BuildSoalOptions {
  mataPelajaran: string;
  topik: string;
  count: number;
  difficulty: 'Mudah' | 'Sedang' | 'Sulit';
  type: SoalType;
}

export function buildSoalPrompt(opts: BuildSoalOptions): string {
  const { mataPelajaran, topik, count, difficulty, type } = opts;
  const typeInstr =
    type === 'PG'
      ? 'Setiap soal adalah Pilihan Ganda dengan 4 opsi A/B/C/D, dan satu jawaban benar.'
      : 'Setiap soal adalah uraian/essay pendek.';

  return [
    `Anda adalah asisten guru ${TAHUN} (${FRAMEWORK}).`,
    `Buatkan kumpulan soal latihan (formatif) dalam ${BAHASA} untuk:`,
    `Mata Pelajaran: ${mataPelajaran}`,
    `Topik: ${topik}`,
    `Jumlah: ${count} soal`,
    `Tingkat Kesulitan: ${difficulty}`,
    `Tipe Soal: ${type}`,
    ``,
    typeInstr,
    ``,
    `Spesifikasi output:`,
    `- Kembalikan JSON VALID dengan response_mime_type=application/json.`,
    `- Jangan apit output dengan blok kode markdown (\`\`\`json).`,
    `- Struktur: { "soal": Soal[], "kunciJawaban": string[] }`,
    type === 'PG'
      ? `- "soal" adalah array of { pertanyaan: string, pilihan: { A: string, B: string, C: string, D: string } }, dan "kunciJawaban" berisi string opsi yang benar ("A" | "B" | "C" | "D").`
      : `- "soal" adalah array of { pertanyaan: string }, dan "kunciJawaban" berisi string jawaban ringkas.`,
    `- Banyak "soal" dan "kunciJawaban" harus sama dan berjumlah ${count}.`,
    `- Bahasa sederhana untuk ${TAHUN}.`,
  ].join('\n');
}

export function parseSoal(raw: string, ctx: BuildSoalOptions): KumpulanSoal {
  const obj = safeParse(raw);
  const soalRaw = Array.isArray(obj.soal) ? obj.soal : [];
  const kunciRaw = Array.isArray(obj.kunciJawaban) ? obj.kunciJawaban : [];

  if (soalRaw.length === 0) {
    throw new ParseError('Daftar soal kosong dari AI');
  }
  if (kunciRaw.length !== soalRaw.length) {
    throw new ParseError('Jumlah kunci jawaban tidak sesuai dengan jumlah soal');
  }

  const soal: (SoalPG | SoalEssay)[] = soalRaw.map((s: unknown, i: number) => {
    const item = s as Record<string, unknown>;
    const pertanyaan = String(item.pertanyaan ?? '').trim();
    if (!pertanyaan) {
      throw new ParseError(`Soal #${i + 1} tidak memiliki pertanyaan`);
    }
    if (ctx.type === 'PG') {
      const pilihan = (item.pilihan ?? {}) as Record<string, unknown>;
      const A = String(pilihan.A ?? '').trim();
      const B = String(pilihan.B ?? '').trim();
      const C = String(pilihan.C ?? '').trim();
      const D = String(pilihan.D ?? '').trim();
      if (!A || !B || !C || !D) {
        throw new ParseError(`Soal PG #${i + 1} tidak memiliki 4 opsi lengkap`);
      }
      return { pertanyaan, pilihan: { A, B, C, D } } satisfies SoalPG;
    }
    return { pertanyaan } satisfies SoalEssay;
  });

  const kunciJawaban = kunciRaw.map((k) => String(k).trim());

  return {
    mataPelajaran: ctx.mataPelajaran,
    topik: ctx.topik,
    kesulitan: ctx.difficulty,
    tipe: ctx.type,
    soal,
    kunciJawaban,
  };
}

function safeParse(raw: string): Record<string, unknown> {
  let text = (raw ?? '').trim();
  if (!text) throw new ParseError('Respons AI kosong');
  const fence = text.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  if (fence) text = fence[1].trim();
  try {
    const parsed = JSON.parse(text);
    if (typeof parsed !== 'object' || parsed === null) {
      throw new ParseError('Respons AI bukan objek JSON');
    }
    return parsed as Record<string, unknown>;
  } catch (err) {
    if (err instanceof ParseError) throw err;
    throw new ParseError('Gagal parse JSON dari AI');
  }
}
