# Project Roadmap

A staged plan for building Hunani Statistics with a zero budget. Stages can overlap; do not move into paid services or install dependencies as part of this plan.

## Stage 1 — Organize the syllabus
- Keep the provided Shahid Jamal Parts 1 and 2 topics in `SYLLABUS_MAP.md`.
- Track each topic as: Not started, Drafted, Reviewed, or Published.
- Keep Commerce and university coverage marked unverified until source syllabuses are available.
- Record source and page references when book material is available.

## Stage 2 — Define reusable learning content
- Use `CONTENT_BLUEPRINT.md` for every topic.
- Separate the student's explanation, worked examples, practice, and answer key.
- Mark missing source material clearly; do not invent textbook-specific claims or present unreviewed content as authoritative.

## Stage 3 — Make a small local prototype
- Choose one small workflow from a chapter after the learning content is ready.
- Start with the installed Python and SQLite capabilities where appropriate.
- Prefer a simple command-line prototype before adding a graphical interface, unless a clear need points elsewhere.
- Keep calculation logic separate from explanatory content.

## Stage 4 — Check accuracy and usability
- For each calculation, document formula, inputs, assumptions, units, rounding, and a hand-checkable example.
- Verify calculations against independently worked examples.
- Make error messages understandable to a beginner.
- Add tests only when code and expected results have been defined.

## Stage 5 — Expand carefully
- Add topics from the 13 provided chapters in a traceable order.
- Compare against official BIEK group syllabuses before claiming Arts, Science, or Commerce coverage.
- Compare against university course outlines before claiming medical or other university coverage.
- Revisit the architecture only when actual usage needs justify a change.

## Current stage
Stage 1 is underway. The owner has supplied chapter topics for Parts 1 and 2. Explanations will be provided later by the owner.