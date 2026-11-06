# Modules

## Status
Initial map. Modules below are candidates; add them only when a real first-release need is agreed.

| Area | Responsibility | Initial status |
|---|---|---|
| Input and validation | Accept data and explain invalid or missing values | Planned concept |
| Statistics calculations | Calculate agreed measures with clear definitions | Planned concept |
| Data storage | Save and retrieve data locally, if required | SQLite is available; schema undecided |
| Results and export | Present results and optionally export them | Requirements undecided |
| Tests | Check calculation examples and input edge cases | Test cases to be agreed |

Keep each calculation independently understandable and testable. Avoid building a general plugin system or user-account system in the first version unless requirements call for it.