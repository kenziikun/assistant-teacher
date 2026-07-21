# ADR 0003: Native Browser Print for PDF Export

## Status
Accepted

## Context
The Guru needs to take generated Materi and Kumpulan Soal out of the app to print, share on WhatsApp, or hand-write from. The export must work well on mobile devices with minimal bundle size.

## Decision
Use the browser's native print pipeline via a `@media print` stylesheet. The Guru triggers export through the standard browser print dialog and chooses "Save as PDF" from there. No client-side PDF library is bundled.

## Consequences

Positive:
- Zero added bundle weight.
- High fidelity — the PDF uses the same rendering as the screen view.
- The mobile OS's native print/share sheet is already familiar to teachers.

Negative / trade-offs:
- Output styling is constrained to CSS the print engine supports. Heavy layout tricks may not survive.
- The Guru performs an extra tap (Print → Save as PDF) instead of a one-tap "Download PDF" button.
- No programmatic PDF metadata; the Guru sets the filename in the system dialog.

## Alternatives considered

- `jsPDF` / `html2pdf.js`: dedicated export button, finer control. Rejected for the MVP because they add hundreds of KB to a bundle that must stay light on mobile.
- Server-side PDF rendering: rejected because it requires a backend, which contradicts the BYOK / no-backend posture in ADR 0002.
