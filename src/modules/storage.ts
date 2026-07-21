import type { ProfilPengguna, RiwayatEntry } from '../types';

const PROFILE_KEY = 'at.profile';
const RIWAYAT_KEY = 'at.riwayat';

export class StorageError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'StorageError';
  }
}

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw == null) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    throw new StorageError(`Gagal membaca ${key} dari local storage`);
  }
}

function writeJson<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    throw new StorageError(`Gagal menulis ${key} ke local storage`);
  }
}

export const storage = {
  getProfile(): ProfilPengguna | null {
    if (typeof localStorage === 'undefined') return null;
    try {
      return readJson<ProfilPengguna | null>(PROFILE_KEY, null);
    } catch {
      return null;
    }
  },

  setProfile(profile: ProfilPengguna): void {
    if (typeof localStorage === 'undefined') return;
    writeJson(PROFILE_KEY, profile);
  },

  clearProfile(): void {
    if (typeof localStorage === 'undefined') return;
    localStorage.removeItem(PROFILE_KEY);
  },

  getRiwayat(): RiwayatEntry[] {
    if (typeof localStorage === 'undefined') return [];
    try {
      const list = readJson<RiwayatEntry[]>(RIWAYAT_KEY, []);
      return [...list].sort((a, b) => b.createdAt - a.createdAt);
    } catch {
      return [];
    }
  },

  saveRiwayat(entry: RiwayatEntry): void {
    if (typeof localStorage === 'undefined') return;
    const list = this.getRiwayat();
    const idx = list.findIndex((e) => e.id === entry.id);
    if (idx >= 0) {
      list[idx] = entry;
    } else {
      list.push(entry);
    }
    writeJson(
      RIWAYAT_KEY,
      [...list].sort((a, b) => b.createdAt - a.createdAt)
    );
  },

  deleteRiwayat(id: string): void {
    if (typeof localStorage === 'undefined') return;
    const list = this.getRiwayat().filter((e) => e.id !== id);
    writeJson(RIWAYAT_KEY, list);
  },
};
