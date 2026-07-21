# 04 — useGemini hook (key + request + error states)

**What to build:** A custom hook wrapping the Gemini fetch request. Takes user key, payload config, and calls the API directly. Manages loading, success data, and error state (surfacing retry capability).

**Blocked by:** 03 — generate module: prompt builders + JSON parsers

**Status:** ready-for-agent

- [ ] `useGemini(apiKey)` hook created.
- [ ] Handles loading, success, and error states.
- [ ] Calls Gemini API endpoint using fetch.
- [ ] Employs `generate` module prompt builders and response parsers.
- [ ] Exposes a `coba lagi` retry callback.
- [ ] Covered by Vitest tests stubbing out fetch/Gemini responses.
