# Campus Business Hub

A mobile-friendly web marketplace that centralizes the discovery, promotion and management of student-owned businesses at and around **Addis Ababa University (AAU) 4 Kilo campus**.

> **Status: documentation phase.** This repository currently contains the engineering blueprint only. No application code exists yet. Everything described in `docs/` is *proposed* functionality, not implemented functionality.

Developed for the System Analysis and Design course. The documentation is the primary reference for implementation by Google Antigravity.

## Start here (for implementers)

1. `docs/10_Implementation_Handoff/00_START_HERE.md` — reading order, rules of engagement, definition of done.
2. `docs/10_Implementation_Handoff/01_implementation_roadmap.md` — ordered phases, dependencies, acceptance criteria.
3. `docs/02_Requirements_Analysis/05_assumptions_and_open_decisions.md` — decisions made on the team's behalf that need confirmation.

## Repository layout

| Path | Purpose |
|---|---|
| `docs/01_Project_Overview/` | Overview, problem statement, objectives, scope, stakeholders, roles |
| `docs/02_Requirements_Analysis/` | Existing-system analysis, FR, NFR, SRS, assumptions |
| `docs/03_System_Modeling/` | Use cases, use-case diagrams, activity/state diagrams, decision tables |
| `docs/04_System_Design/` | Architecture, tech-stack review, security and validation |
| `docs/05_UI_UX_Design/` | Approved visual identity, design system, page and component specs |
| `docs/06_Database_Design/` | ERD, data dictionary, constraints |
| `docs/07_API_Specification/` | REST API contract |
| `docs/08_Testing/` | Test strategy and test cases |
| `docs/09_Deployment/` | Environments, configuration, deployment |
| `docs/10_Implementation_Handoff/` | Roadmap, traceability matrix, completeness report |
| `design/` | Design tokens (`design_system/`), standalone diagram sources (`diagrams/`); wireframes, mockups and assets are placeholders for later |
| `frontend/` `backend/` `tests/` | Reserved for implementation. Intentionally empty. `tests/` holds end-to-end tests; unit and API tests live in `backend/tests/`. |
| `database/` | Reserved for optional SQL helpers (for example an extensions script) and seed notes. The schema itself is created by Flask-Migrate migrations in `backend/migrations/`. |

## Proposed stack

React (JavaScript) + Bootstrap 5 · Flask REST API · PostgreSQL via Flask-SQLAlchemy / Flask-Migrate · Flask-Login sessions · Git/GitHub. See `docs/04_System_Design/02_technology_stack_review.md` for the technical issues identified and recommendations.
