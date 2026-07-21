# 05 — First-launch API key screen + Settings page

**What to build:** First-launch guard screen asking for the Gemini API key. Settings page allowing the Guru to edit/clear the key.

**Blocked by:** 02 — storage module with typed Profil + Riwayat, 04 — useGemini hook (key + request + error states)

**Status:** ready-for-agent

- [ ] App guards main screen: if no API key in `storage`, shows key onboarding UI.
- [ ] Settings screen allows editing or deleting key.
- [ ] Key setup includes validation test call before saving.
- [ ] Onboarding/Settings includes "Cara mendapatkan API key" help text in Bahasa Indonesia.
- [ ] Local storage key cleared when user clicks delete key; Riwayat preserved.
