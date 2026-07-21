# Spec: Assistant Teacher MVP

## Problem Statement

A Guru (kelas 3 SD, Kurikulum Merdeka) needs fast prep before class and quick
formative assessment generation. Existing tools are heavy, paid, or
English-only, and Indonesian teachers on spotty mobile networks cannot rely
on rich SaaS apps. The Guru needs a lightweight mobile web tool that runs on
free AI credits and produces editable Indonesian-language materi and
Kumpulan Soal they can print or share.

## Solution

A mobile-first React web app (React + Vite + Tailwind) where the Guru enters
their own Google Gemini API key once, then generates Materi and Kumpulan
Soal from a free-form Mata Pelajaran + Topik input. Output is editable
in-app, stored in browser local storage as Riwayat, and exported to PDF
through the device's native print dialog.

## User Stories

1. As a Guru, I want to enter my Google Gemini API key on first launch, so
   that the app can call the AI on my behalf.
2. As a Guru, I want to edit or clear my API key in a Settings page, so
   that I can rotate keys or revoke access.
3. As a Guru, I want the app to remember my API key between sessions, so
   that I do not re-enter it every visit.
4. As a Guru, I want the app to validate my key before generating, so that
   I get a clear error instead of a silent failure.
5. As a Guru, I want to enter Mata Pelajaran and Topik as free-form text,
   so that I can cover any Kurikulum Merdeka topic without being limited
   to a fixed dropdown.
6. As a Guru, I want a "Buat Materi" button, so that I get a structured
   teaching summary for the topic.
7. As a Guru, I want the generated Materi to include Ringkasan materi,
   Kosakata / konsep kunci, and Ide kegiatan / analogi, so that I have
   talking points, vocabulary, and activities ready for class.
8. As a Guru, I want each Materi section rendered as its own editable
   block, so that I can rewrite parts in my own voice before printing.
9. As a Guru, I want a "Buat Soal" button with a question-count knob, so
   that I can size the assessment to the time I have.
10. As a Guru, I want a difficulty selector (Mudah / Sedang / Sulit), so
    that the soal matches my class's level.
11. As a Guru, I want to choose between PG (Pilihan Ganda) and Essay
    output, so that I can mix question types in one Kumpulan Soal.
12. As a Guru, I want every Soal to have a clear stem and (for PG) four
    options labelled A–D, so that students can answer on paper.
13. As a Guru, I want a Kunci Jawaban rendered alongside the Kumpulan
    Soal, so that grading is instant.
14. As a Guru, I want each Soal and each answer-key entry to be editable
    inline, so that I can fix wrong turns from the AI.
15. As a Guru, I want the generated Kumpulan Soal saved to Riwayat, so
    that I can reopen it later without regenerating.
16. As a Guru, I want a Riwayat list showing my last Materi and Kumpulan
    Soal with timestamps, so that I can find past work.
17. As a Guru, I want a one-tap delete on a Riwayat entry, so that I can
    clean up items I no longer need.
18. As a Guru, I want a "Print / Simpan PDF" action on any Materi or
    Kumpulan Soal, so that I can produce a printable handout.
19. As a Guru, I want the print view to hide app chrome (nav, buttons),
    so that the PDF contains only the learning content.
20. As a Guru, I want the print view to include a header with the
    Mata Pelajaran and Topik, so that students see what the handout is for.
21. As a Guru, I want all UI text in Bahasa Indonesia, so that the tool
    matches the language of my work.
22. As a Guru, I want the app to work on slow 3G mobile networks, so that
    I can use it from school.
23. As a Guru, I want the app to show an inline error with a "Coba lagi"
    button if the AI call fails, so that I can recover without reloading.
24. As a Guru, I want the app to work fully offline for reading Riwayat,
    so that I can review previous work without signal.
25. As a Guru, I want no account creation or login, so that I can start
    using the app immediately.

## Implementation Decisions

- Frontend stack: React + Vite + Tailwind CSS (per ADR 0001).
- AI provider: Google Gemini, called directly from the browser using the
  Guru's own API key (BYOK) (per ADR 0002).
- PDF export: native browser print via a `@media print` stylesheet (per
  ADR 0003). No PDF library bundled.
- Three top-level seams:
  - `useGemini()` hook — owns API key, request lifecycle, error states.
  - `storage` module — typed wrapper around `localStorage` for
    `Profil Pengguna` and `Riwayat`.
  - `generate` module — pure prompt builders and response parsers
    (materi, soal). Consumed by `useGemini()`; LLM-agnostic.
- Output is in Bahasa Indonesia. The prompt instructs the model to keep
  vocabulary at kelas 3 SD level.
- Materi is generated as three named sections: Ringkasan, Kosakata /
  konsep kunci, Ide kegiatan / analogi. Each section is an editable
  block in the UI.
- Soal generation supports two question types in MVP: Pilihan Ganda (PG)
  and Essay. PG output must include four options A–D and mark the
  correct one in the Kunci Jawaban.
- Soal parameters: count (default 10) and difficulty (Mudah / Sedang /
  Sulit).
- Response shape: Gemini returns JSON via response_mime_type=application/json.
  `generate` module owns the parsing and validates required fields before
  returning; malformed responses surface as a retryable error.
- Riwayat persists `{ id, type: 'materi' | 'soal', title, payload, createdAt }`
  per entry. Title is derived from Mata Pelajaran + Topik.
- Settings page exposes API key edit / clear; clearing the key wipes it
  from storage but does not delete Riwayat.
- Auth: none. Single-user local app.

## Testing Decisions

- Test only external behavior, not implementation. React Testing Library
  for components; Vitest as the test runner (matches the Vite stack).
- `generate` module: highest-value test target. Unit tests on prompt
  builders and response parsers using frozen JSON fixtures — no network.
  Covers: valid PG output, valid Essay output, missing required field,
  malformed JSON, JSON wrapped in markdown fences.
- `storage` module: round-trip tests against a mocked `localStorage` (in-
  memory). Covers: save/load profile, save/load riwayat, delete entry,
  corrupt JSON returns a typed error rather than throwing.
- `useGemini()` hook: tests against a stubbed `fetch` / Gemini SDK
  adapter. Covers: loading state on submit, success path returns parsed
  payload, error path exposes the retry signal.
- UI tests: smoke tests on the three primary flows — "Buat Materi",
  "Buat Soal", "Print". Assert rendered sections and print-mode class
  presence, not internal state.
- No tests on Tailwind class strings, no snapshot tests on whole pages.

## Out of Scope

- Student-facing UI (no student accounts, no live quiz play).
- Parent-facing reports.
- Auth, multi-user, server-side persistence.
- Real-time collaboration or syncing across devices.
- Live grading, auto-scoring, or analytics dashboards.
- Question types beyond PG and Essay (no isian / true-false in MVP).
- Curriculum-aligned Capaian Pembelajaran mapping UI; the Guru supplies
  context via free-form Topik.
- AI re-roll / regeneration; the Guru edits the output by hand.
- Export formats beyond native print / Save-as-PDF (no .docx, no image
  export).
- A dedicated mobile wrapper (PWA install is in scope; Capacitor / native
  app store builds are not).
- AI providers beyond Gemini in the MVP.

## Further Notes

- The "AI gratis" promise is met by relying on the Guru's own free Gemini
  tier; the app itself runs free because it has no backend. This is a
  load-bearing constraint — any feature that would need a server is out
  of scope.
- Onboarding friction (creating a Google AI Studio key) is a known cost.
  The Settings page should include a short "Cara mendapatkan API key"
  walkthrough written in Bahasa Indonesia.

## Triage

Status: ready-for-agent
