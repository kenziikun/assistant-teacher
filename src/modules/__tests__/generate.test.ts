import { describe, it, expect } from 'vitest';
import {
  buildMateriPrompt,
  parseMateri,
  buildSoalPrompt,
  parseSoal,
  ParseError,
} from '../generate';

describe('generate module', () => {
  describe('materi prompt & parse', () => {
    it('builds prompts', () => {
      const prompt = buildMateriPrompt('IPAS', 'Metamorfosis');
      expect(prompt).toContain('IPAS');
      expect(prompt).toContain('Metamorfosis');
    });

    it('parses valid json', () => {
      const json = JSON.stringify({
        ringkasan: 'Katak bertelur menjadi berudu.',
        kosakataKunci: ['telur', 'berudu', 'katak'],
        ideKegiatan: ['Gambar siklus hidup'],
      });
      const res = parseMateri(json, 'IPAS', 'Metamorfosis');
      expect(res.ringkasan).toBe('Katak bertelur menjadi berudu.');
      expect(res.kosakataKunci).toEqual(['telur', 'berudu', 'katak']);
      expect(res.mataPelajaran).toBe('IPAS');
      expect(res.topik).toBe('Metamorfosis');
    });

    it('parses markdown-fenced json', () => {
      const payload = `\`\`\`json\n{\n"ringkasan": "Katak",\n"kosakataKunci": [],\n"ideKegiatan": []\n}\n\`\`\``;
      const res = parseMateri(payload, 'IPAS', 'Metamorfosis');
      expect(res.ringkasan).toBe('Katak');
    });

    it('throws on invalid json', () => {
      expect(() => parseMateri('hello world', 'IPAS', 'Metamorfosis')).toThrow(ParseError);
    });

    it('throws on missing ringkasan', () => {
      expect(() => parseMateri('{"kosakataKunci":[],"ideKegiatan":[]}', 'IPAS', 'Metamorfosis')).toThrow(
        ParseError
      );
    });
  });

  describe('soal prompt & parse', () => {
    const optsPG = {
      mataPelajaran: 'Matematika',
      topik: 'Penjumlahan',
      count: 2,
      difficulty: 'Mudah' as const,
      type: 'PG' as const,
    };

    it('builds prompt', () => {
      const prompt = buildSoalPrompt(optsPG);
      expect(prompt).toContain('Penjumlahan');
      expect(prompt).toContain('Pilihan Ganda');
    });

    it('parses valid PG soal', () => {
      const json = JSON.stringify({
        soal: [
          {
            pertanyaan: '1 + 1?',
            pilihan: { A: '1', B: '2', C: '3', D: '4' },
          },
          {
            pertanyaan: '2 + 2?',
            pilihan: { A: '4', B: '5', C: '6', D: '7' },
          },
        ],
        kunciJawaban: ['B', 'A'],
      });
      const res = parseSoal(json, optsPG);
      expect(res.soal.length).toBe(2);
      expect(res.kunciJawaban).toEqual(['B', 'A']);
      expect(res.mataPelajaran).toBe('Matematika');
      expect(res.topik).toBe('Penjumlahan');
    });

    it('throws on mismatch count in kunciJawaban', () => {
      const json = JSON.stringify({
        soal: [
          {
            pertanyaan: '1 + 1?',
            pilihan: { A: '1', B: '2', C: '3', D: '4' },
          },
        ],
        kunciJawaban: ['B', 'A'], // length 2 instead of 1
      });
      expect(() => parseSoal(json, optsPG)).toThrow(ParseError);
    });
  });
});
