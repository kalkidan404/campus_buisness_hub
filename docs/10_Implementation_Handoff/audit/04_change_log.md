# Change Log: Documentation Audit of 2026-12-08

**Backup:** the package as delivered before this audit is preserved as `Campus-Business-Hub_BACKUP_before-audit_2026-12-08.zip`, stored beside the project folder, outside it. The folder was verified identical to that zip before any edit.

**Not modified:** `design/design_system/tokens.css`, `tokens.json` and `README.md` (values unchanged; see INC-013 for the proposed, unapplied patch). The 10 approved palette colours, typography, spacing and Bootstrap bridge are untouched. No application folder (`frontend/`, `backend/`, `database/`, `tests/`) was touched. The technology stack is unchanged.

**No requirement was deleted.** One requirement text (FR-BKG-02) and one business rule (BR-05) received an added clause that already existed in the security document, page spec and tests (INC-025).

IDs refer to `02_inconsistency_register.md`.

## 1. Existing files edited

| File | Change | Register |
|---|---|---|
| `README.md` | Stated the single role of `database/`; clarified where unit, API and end-to-end tests live | INC-040 |
| `docs/01_Project_Overview/06_user_roles_and_permissions.md` | Added audit notes (admin notifications; deactivated owner) | INC-003, 014 |
| `docs/02_Requirements_Analysis/02_functional_requirements.md` | FR-BKG-02: added "or more than 180 days ahead". Added audit notes | INC-025, 003, 005, 007, 009 |
| `docs/02_Requirements_Analysis/03_non_functional_requirements.md` | Added audit notes (rate limit; contrast claim) | INC-001, 013 |
| `docs/02_Requirements_Analysis/04_srs.md` | BR-05: added "no more than 180 days ahead" | INC-025 |
| `docs/03_System_Modeling/01_use_case_specifications.md` | 22 headings promoted from level 3 to level 2. Added audit notes | INC-030, 003, 004, 005, 007 |
| `docs/03_System_Modeling/03_activity_diagrams_and_workflows.md` | Workflow 13.9: split "Credentials valid and active?" into two decisions so deactivated accounts get their own outcome | INC-029 |
| `docs/03_System_Modeling/04_decision_tables_and_trees.md` | DT-01 row 7: added "≤ today + 180 days". Added audit notes. Tree 14.7 intentionally unchanged | INC-025, 004, 005 |
| `docs/04_System_Design/01_system_architecture.md` | Noted that `scripts/seed.py` is exposed as `flask seed` | INC-021 |
| `docs/04_System_Design/02_technology_stack_review.md` | psycopg 3 chosen to match the URL; added bootstrap-icons, fonts, Playwright, axe-core, k6/locust, linters | INC-022, 035 |
| `docs/04_System_Design/03_security_and_validation.md` | Session lifetime made precise; `alt_text` validation added; interim notes on rate limits and business-name uniqueness | INC-023, 037, 001, 002, 006 |
| `docs/05_UI_UX_Design/01_design_system.md` | Audit banner; table of hand-tuned tones; measured status-badge contrast table; Bootstrap bridge limit; reworded sentence | INC-036, 013, 039 |
| `docs/05_UI_UX_Design/02_page_specifications.md` | Added audit notes (nav, review listing, category counts, sorting, edit form, notification targets) | INC-008, 009, 010, 011, 012, 018, 019 |
| `docs/05_UI_UX_Design/03_component_specifications.md` | C-15 wording | INC-039 |
| `docs/06_Database_Design/01_erd.md` | Two missing FK relationships added to the diagram and §16.2; §16.4 aligned with the data dictionary | INC-028, 027 |
| `docs/07_API_Specification/01_api_specification.md` | EP-37 error list completed. Added audit notes | INC-038, 003, 005, 009, 010, 011, 012, 015, 016, 017 |
| `docs/08_Testing/01_test_strategy.md` | Endpoint range corrected to EP-01..EP-65 | INC-026 |
| `docs/08_Testing/02_test_cases.md` | 19 requirement citations standardized; added TC-UI-14 and TC-QA-01..07 | INC-033, 034 |
| `docs/09_Deployment/01_deployment_and_environment.md` | `FLASK_ENV` replaced by `APP_ENV`, `FLASK_APP` added; dev-uploads note; worker-count note | INC-024, 020, 002 |
| `docs/10_Implementation_Handoff/00_START_HERE.md` | Endpoint range corrected; rewritten to point to the implementation guide and the pending decisions (see §2) | INC-026 |
| `docs/10_Implementation_Handoff/01_implementation_roadmap.md` | EP-65, C-18/C-19/C-20, TC-DAT-01 assigned to phases; test-case lists extended; per-phase definition of done added | INC-031, 034 |
| `docs/10_Implementation_Handoff/02_requirements_traceability_matrix.md` | Regenerated: use-case column derived from the use-case specs; business-rule table added; new tests included | INC-032, 034 |
| `docs/10_Implementation_Handoff/03_documentation_completeness_report.md` | Rewritten to reflect the audit; removed the unsupported "no known contradictions" statement | INC-035 |

## 2. Files created

| File | Purpose |
|---|---|
| `docs/README.md` | Documentation index mapping the 25 required items to files; authority order; glossary | 
| `docs/10_Implementation_Handoff/04_implementation_guide.md` | Verified architecture, repository layout, setup, environment variables, database initialization, auth and authorization expectations, API and frontend expectations, testing, deployment, phase gates |
| `docs/10_Implementation_Handoff/audit/01_documentation_audit_report.md` | Method, scope and results |
| `docs/10_Implementation_Handoff/audit/02_inconsistency_register.md` | All 41 findings and 7 observations |
| `docs/10_Implementation_Handoff/audit/03_pending_decisions.md` | The 16 open decisions with interim rules |
| `docs/10_Implementation_Handoff/audit/04_change_log.md` | This file |

## 3. Diagram sources regenerated

`design/diagrams/erd_01.mmd` (two relationships added) and `design/diagrams/workflow_09.mmd` (account-active decision added). All 21 diagram sources were re-rendered after the edits and match the embedded blocks in the documents.

## 4. Counts after the audit

| Item | Before | After |
|---|---|---|
| Functional / non-functional requirements | 56 / 42 | 56 / 42 |
| Business rules | 13 | 13 |
| Use cases | 22 | 22 |
| API endpoints | EP-01..65 | EP-01..65 |
| Pages / components | 23 / 22 | 23 / 22 |
| Mermaid diagrams | 21 | 21 |
| Test cases (individual TC rows) | 114 | 122 (added TC-UI-14, TC-QA-01..07) |
| Open decisions | not tracked | 16 |
