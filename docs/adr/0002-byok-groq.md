# ADR 0002: Bring-Your-Own-Key Groq API (Replaced Gemini)

## Status
Accepted

## Context
The application initially used the Google Gemini API for lesson prep and quiz generation. However, teachers run out of free tier credits quickly or face strict rate limits. Groq offers faster inference speeds and high-quality open-source models (like Llama-3.3-70b-versatile) on a generous free tier.

## Decision
Migrate the client-side generation from Google Gemini to the Groq API. The Guru inputs their own Groq API key (Bring Your Own Key - BYOK) which is stored in their browser's local storage. The application communicates directly with Groq via the OpenAI-compatible REST endpoint.

## Consequences

Positive:
- Zero backend hosting costs for the developer.
- Faster generation speeds using Llama 3.3.
- Native structured JSON output configuration supported by Groq.

Negative / trade-offs:
- Onboarding requires creating a Groq Console account to get a key, introducing minor setup friction.
- API key exposure risk remains in local storage.

## Alternatives considered
- Retaining Google Gemini: Rejected due to token exhaustion/access constraints.
