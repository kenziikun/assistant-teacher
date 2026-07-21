# ADR 0002: Bring-Your-Own-Key Google Gemini API

## Status
Accepted

## Context
The application needs AI generation capabilities for lesson prep and quizzes. Running a central API server requires infrastructure management, database security, and payment for API credits.

## Decision
Use the Google Gemini API directly from the client application. The Guru inputs their own API key (Bring Your Own Key - BYOK) which is stored in their browser's local storage. All AI requests go directly from the browser to Google Gemini.

## Consequences

Positive:
- Zero backend hosting costs for the application developer.
- Instant access to the Gemini free tier for the teacher.
- No central database stores user data or api keys.

Negative / trade-offs:
- The teacher has to set up a Google AI Studio account and create a free key. High friction on onboarding.
- The Guru's browser makes direct requests, potentially exposing their key if the site has cross-site scripting (XSS) issues. Needs strict security isolation.
- Rate limits on free keys belong to the user; if they exhaust them, the application stops working for them.

## Alternatives considered

- Central proxy backend with API keys: Rejected because it introduces running costs and operations.
- OpenRouter free tier with an anonymous pool: Rejected because we cannot guarantee rate limits or access for long-term usage.
