# 03 — generate module: prompt builders + JSON parsers

**What to build:** Pure functions that generate prompt strings for Google Gemini and parse their JSON outputs back into typed/structured JavaScript objects.

**Blocked by:** None — can start immediately

**Status:** ready-for-agent

- [ ] `buildMateriPrompt(subject, topic)` outputs a structured prompt demanding Ringkasan, Kosakata, and Ide kegiatan in Bahasa Indonesia.
- [ ] `parseMateri(rawGeminiOutput)` parses Gemini JSON output and extracts those 3 sections.
- [ ] `buildSoalPrompt(subject, topic, count, difficulty, type)` outputs a prompt demanding PG or Essay questions + Kunci Jawaban.
- [ ] `parseSoal(rawGeminiOutput)` parses the questions array and answer key.
- [ ] Parsers handle standard edge cases: Gemini wrapping JSON in markdown backticks (e.g. ```json...```), missing keys, and invalid JSON (returns typed error).
- [ ] Unit tests for prompt outputs and parser error fallback using mock Gemini payloads.
