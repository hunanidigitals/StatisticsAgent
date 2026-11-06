# Architecture

## Status
Draft. This describes a possible small local-first design, not a final technical commitment.

## Proposed shape
- **User interface:** decide after choosing the first user and workflow; begin with the simplest usable option.
- **Application logic:** Python standard library for the first prototype where practical.
- **Data storage:** SQLite for structured local data if persistence is needed.
- **Outputs:** show the result together with the method, units, and relevant input summary.

## Design principles
- Keep the first version small and understandable to a beginner.
- Separate input handling, statistical calculations, storage, and presentation when the project grows enough to benefit.
- Validate inputs and explain errors in plain language.
- Avoid collecting personal or sensitive information unless the project has a clear need and protection plan.
- Keep the application usable without a network connection if practical.

## Open questions
See `PROJECT_MASTER.md` under “Decisions to make.” Confirm the user interface and data model before implementing them.