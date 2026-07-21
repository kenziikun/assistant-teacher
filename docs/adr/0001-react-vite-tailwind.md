# ADR 0001: Frontend Stack (React + Vite + Tailwind CSS)

## Status
Accepted

## Context
The application is a dynamic, mobile-first web tool for teachers. It must remain lightweight, responsive, and offer an interactive UI for AI generation and form editing.

## Decision
Use React for component-based UI logic, Vite for compilation/dev-server speed, and Tailwind CSS for utility-first mobile-responsive styling.

## Consequences

Positive:
- Component reuse: `Soal` editors and `Materi` display blocks can be designed once.
- Fast iteration: Vite provides near-instant local development and tight build output.
- Mobile-first: Tailwind's responsive utility classes make adapting to phone screens trivial.

Negative / trade-offs:
- Requires a Node.js build step, which adds complexity to the deployment compared to plain HTML/JS.
- The bundle size is slightly larger than vanilla, but still small for mobile use.

## Alternatives considered

- Pure vanilla HTML/JS: Rejected for the MVP due to difficulty managing complex state across AI generation, history, and editing screens.
- Vue: Equivalent in concept, but React is preferred by the user. We stick with React.
