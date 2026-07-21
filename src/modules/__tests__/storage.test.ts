import { describe, it, expect, beforeEach, vi } from 'vitest';
import { storage } from '../storage';
import type { RiwayatEntry } from '../../types';

describe('storage module', () => {
  beforeEach(() => {
    vi.stubGlobal('localStorage', (() => {
      let store: Record<string, string> = {};
      return {
        getItem(key: string) {
          return store[key] || null;
        },
        setItem(key: string, value: string) {
          store[key] = value;
        },
        removeItem(key: string) {
          delete store[key];
        },
        clear() {
          store = {};
        },
      };
    })());
  });

  it('saves and gets profile', () => {
    expect(storage.getProfile()).toBeNull();
    storage.setProfile({ apiKey: 'key-123' });
    expect(storage.getProfile()).toEqual({ apiKey: 'key-123' });
  });

  it('clears profile', () => {
    storage.setProfile({ apiKey: 'key-123' });
    storage.clearProfile();
    expect(storage.getProfile()).toBeNull();
  });

  it('saves, lists, and deletes riwayat', () => {
    const entry1: RiwayatEntry = {
      id: '1',
      type: 'materi',
      title: 'Matematika - Perkalian',
      createdAt: 100,
      payload: {
        type: 'materi',
        data: {
          mataPelajaran: 'Matematika',
          topik: 'Perkalian',
          ringkasan: 'Banyak kali',
          kosakataKunci: ['kali'],
          ideKegiatan: ['hitung jari'],
        },
      },
    };

    const entry2: RiwayatEntry = {
      id: '2',
      type: 'soal',
      title: 'IPAS - Tumbuhan',
      createdAt: 200,
      payload: {
        type: 'soal',
        data: {
          mataPelajaran: 'IPAS',
          topik: 'Tumbuhan',
          kesulitan: 'Mudah',
          tipe: 'Essay',
          soal: [{ pertanyaan: 'Apakah daun hijau?' }],
          kunciJawaban: ['Ya'],
        },
      },
    };

    storage.saveRiwayat(entry1);
    storage.saveRiwayat(entry2);

    const list = storage.getRiwayat();
    expect(list.length).toBe(2);
    // sorted newest first
    expect(list[0].id).toBe('2');
    expect(list[1].id).toBe('1');

    storage.deleteRiwayat('2');
    expect(storage.getRiwayat().length).toBe(1);
    expect(storage.getRiwayat()[0].id).toBe('1');
  });

  it('gracefully handles corrupt json', () => {
    localStorage.setItem('at.riwayat', 'invalid-json');
    expect(storage.getRiwayat()).toEqual([]);
  });
});
