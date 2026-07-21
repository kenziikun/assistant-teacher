export interface ProfilPengguna {
  apiKey: string;
}

export type SoalType = 'PG' | 'Essay';

export interface SoalPG {
  pertanyaan: string;
  pilihan: {
    A: string;
    B: string;
    C: string;
    D: string;
  };
}

export interface SoalEssay {
  pertanyaan: string;
}

export interface KumpulanSoal {
  mataPelajaran: string;
  topik: string;
  kesulitan: 'Mudah' | 'Sedang' | 'Sulit';
  tipe: SoalType;
  soal: (SoalPG | SoalEssay)[];
  kunciJawaban: string[];
}

export interface SubBab {
  judul: string;
  konten: string;
  saranIlustrasi: string;
}

export interface MateriContent {
  mataPelajaran: string;
  topik: string;
  pengantar: string;
  subBab: SubBab[];
  kesimpulan: string;
}

export type RiwayatPayload =
  | { type: 'materi'; data: MateriContent }
  | { type: 'soal'; data: KumpulanSoal };

export interface RiwayatEntry {
  id: string;
  type: 'materi' | 'soal';
  title: string; // "Mata Pelajaran - Topik"
  payload: RiwayatPayload;
  createdAt: number;
}
