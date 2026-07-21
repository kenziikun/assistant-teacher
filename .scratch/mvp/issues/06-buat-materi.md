# 06 — Buat Materi flow

**What to build:** Creation flow for Materi. Guru types subject + topic, hits generate, views the 3 generated sections, edits them directly in-app, and they auto-save to Riwayat.

**Blocked by:** 04 — useGemini hook (key + request + error states), 05 — First-launch API key screen + Settings page

**Status:** ready-for-agent

- [ ] Generation UI: inputs for Mata Pelajaran and Topik, plus "Buat Materi" button.
- [ ] Loading state disables button.
- [ ] Output displays Ringkasan, Kosakata, and Ide kegiatan as editable areas (inputs/textareas/contenteditable).
- [ ] Saving triggers on change or blur, persisting updated text to local storage history via `storage`.
- [ ] Error boundary: shows error message + retry button inline on API fail.
