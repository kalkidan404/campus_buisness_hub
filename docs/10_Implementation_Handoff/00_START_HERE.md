# START HERE — Implementation Handoff for Google Antigravity

> This package was audited on 2026-12-08 (`audit/01_documentation_audit_report.md`). Index and authority order: `docs/README.md`.

You are implementing **Campus Business Hub**, a student-business marketplace for AAU 4 Kilo. This package is the specification. Nothing is built yet.

## 1. Reading order

| # | File | Why |
|---|---|---|
| 1 | `docs/01_Project_Overview/01_project_overview.md`, `04_scope_and_limitations.md`, `06_user_roles_and_permissions.md` | What and for whom; what is out of scope; who may do what |
| 2 | `docs/02_Requirements_Analysis/05_assumptions_and_open_decisions.md` | Decisions already taken on the team's behalf (D-xx). **Follow them.** |
| 3 | `docs/02_Requirements_Analysis/02_functional_requirements.md` and `04_srs.md` (business rules BR-01..13) | Behaviour |
| 4 | `docs/03_System_Modeling/` | Use cases, state machines, decision tables (DT-01..07) |
| 5 | `docs/04_System_Design/` | Architecture, **stack review (read the issues)**, security/validation |
| 6 | `docs/06_Database_Design/` | ERD and data dictionary (schema authority) |
| 7 | `docs/07_API_Specification/01_api_specification.md` | Contract between React and Flask (EP-01..EP-65) |
| 8 | `docs/05_UI_UX_Design/` + `design/design_system/tokens.css` | Approved visual identity, pages, components |
| 9 | `docs/08_Testing/`, `docs/09_Deployment/` | Verification and environments |
| 10 | `01_implementation_roadmap.md` | Build order, acceptance criteria and definition of done per phase |
| 11 | `04_implementation_guide.md` | Verified stack, repository layout, setup, environment variables, migrations, auth and API/frontend expectations, testing |
| 12 | `audit/03_pending_decisions.md` | 16 open decisions with **interim rules you must follow** |

## 2. Rules of engagement

1. **Do not change scope.** If something seems missing, record it as a question; do not add features. Out-of-scope list: scope doc §4.2.
2. **The visual identity is approved and final.** Use `tokens.css`; never hard-code hex values in components; do not introduce other colours or fonts. Both light and dark modes ship together, from the first UI task.
3. **Open decisions:** 16 items are not yet decided (`audit/03_pending_decisions.md`). Follow each **interim rule**; do not invent another behaviour; name the INC ID in the commit or pull request.
4. **Schema authority** is the data dictionary; **behaviour authority** is FR + BR + DT; **contract authority** is the API spec. If two documents conflict and the conflict is **not** in `audit/02_inconsistency_register.md`, stop and report it instead of guessing. Known conflicts are listed there with interim rules.
5. **Authorization is server-side.** Every endpoint enforces role and ownership (permission matrix). Not-owned resources return 404.
6. **Business logic lives in the service layer** (architecture §15.2); routes stay thin.
7. **Use the proposed stack.** Supporting libraries marked ⚑ in the stack review are included in the baseline unless the team vetoes them.
8. **Write tests as you go**, tracing to `02_test_cases.md` IDs.
9. **No placeholders presented as features.** Do not fake data, payments, email or chat.
10. Only the folders `frontend/`, `backend/`, `database/`, `tests/` receive code. `database/` holds optional SQL helpers (e.g., an `init_extensions.sql`) and seed data notes; the schema itself is created by Flask-Migrate migrations under `backend/migrations/`.

## 3. Definition of done (whole project)

The system is successfully implemented when:
- All 56 functional requirements are implemented and every Must test case in `02_test_cases.md` passes.
- Non-functional exit criteria in `01_test_strategy.md` §4 are met.
- E2E-01..06 pass in light and dark mode on desktop and 360 px mobile.
- The UAT visual checklist is satisfied.
- A new developer can follow the deployment doc to run the app locally from a clean checkout.
- The RTM has no requirement without an implementation and a passing test.
- Every open decision in `audit/03_pending_decisions.md` is either decided (and the documents updated) or implemented exactly per its interim rule and reported as such.

## 4. Glossary shortcuts
EP-xx endpoint · FR/NFR requirement · BR business rule · DT decision table · UC use case · P-xx page · C-xx component · TC test case · D-xx assumption/open decision.
