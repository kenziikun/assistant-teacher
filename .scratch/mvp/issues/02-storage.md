# 02 — storage module with typed Profil + Riwayat

**What to build:** An abstraction over `localStorage` that handles saving the Gemini API key, fetching/saving generated Materi/Soal in a Riwayat history list, and deleting entries.

**Blocked by:** None — can start immediately

**Status:** ready-for-agent

- [ ] `storage.getProfile` and `storage.setProfile` handle API key save and load.
- [ ] `storage.getRiwayat` parses history list, sorted newest-first.
- [ ] `storage.saveRiwayat` appends or updates an entry (Materi or Kumpulan Soal).
- [ ] `storage.deleteRiwayat` removes an entry by ID.
- [ ] Corrupt JSON in localStorage caught gracefully; returns empty fallback or typed error, does not crash.
- [ ] All functions covered by Vitest tests (using mock localStorage).
