# 09 — Native print / Save-as-PDF

**What to build:** Print style layout formatting that hides navigation elements and highlights educational text for clean PDF export via the browser.

**Blocked by:** 06 — Buat Materi flow, 08 — Buat Soal flow

**Status:** ready-for-agent

- [ ] Action button "Cetak / Simpan ke PDF" triggers native `window.print()`.
- [ ] CSS print styles (`@media print`) hide app headers, footers, settings bars, input fields, and action buttons.
- [ ] Page breaks handled cleanly: no question stem split from its options, if possible.
- [ ] Header formatting dynamically includes Mata Pelajaran, Topik, and "Nama: _______ Kelas: Kelas 3" at the top of the print layout.
