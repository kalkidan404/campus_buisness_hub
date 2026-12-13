# Documentation Index

Campus Business Hub is a **proposed** system; these documents are its specification. Nothing described here has been built.

## 1. Authority order (when two documents disagree)

| Topic | Authoritative document |
|---|---|
| Scope and what is out of scope | `01_Project_Overview/04_scope_and_limitations.md` |
| Behaviour | Functional requirements (FR), business rules (BR) in the SRS, decision tables (DT) |
| Database schema | `06_Database_Design/02_data_dictionary.md` |
| Client–server contract | `07_API_Specification/01_api_specification.md` |
| Visual identity | `design/design_system/tokens.css`, then `05_UI_UX_Design/01_design_system.md` |
| Known conflicts and interim rules | `10_Implementation_Handoff/audit/03_pending_decisions.md` |

If a conflict is not listed in the register, stop and report it instead of guessing.

## 2. Map of the 25 required items

| # | Item | File |
|---|---|---|
| 1 | Project overview | `01_Project_Overview/01_project_overview.md` |
| 2 | Problem statement and justification | `01_Project_Overview/02_problem_statement_and_justification.md` |
| 3 | Objectives | `01_Project_Overview/03_objectives.md` |
| 4 | Scope and limitations | `01_Project_Overview/04_scope_and_limitations.md` |
| 5 | Stakeholders | `01_Project_Overview/05_stakeholders.md` |
| 6 | Roles and permissions | `01_Project_Overview/06_user_roles_and_permissions.md` |
| 7 | Investigation and existing-system analysis | `02_Requirements_Analysis/01_investigation_and_existing_system.md` |
| 8 | Functional requirements | `02_Requirements_Analysis/02_functional_requirements.md` |
| 9 | Non-functional requirements | `02_Requirements_Analysis/03_non_functional_requirements.md` |
| 10 | SRS (with business rules) | `02_Requirements_Analysis/04_srs.md` |
| 11 | Use-case specifications | `03_System_Modeling/01_use_case_specifications.md` |
| 12 | Use-case diagrams | `03_System_Modeling/02_use_case_diagrams.md` |
| 13 | Activity diagrams and workflows | `03_System_Modeling/03_activity_diagrams_and_workflows.md` |
| 14 | Decision tables and trees | `03_System_Modeling/04_decision_tables_and_trees.md` |
| 15 | System architecture | `04_System_Design/01_system_architecture.md` |
| 16 | Database design and ERD | `06_Database_Design/01_erd.md` |
| 17 | Data dictionary | `06_Database_Design/02_data_dictionary.md` |
| 18 | API specification | `07_API_Specification/01_api_specification.md` |
| 19 | UI/UX design system | `05_UI_UX_Design/01_design_system.md` |
| 20 | Page and component specifications | `05_UI_UX_Design/02_page_specifications.md`, `03_component_specifications.md` |
| 21 | Testing strategy and test cases | `08_Testing/01_test_strategy.md`, `02_test_cases.md` |
| 22 | Security and validation | `04_System_Design/03_security_and_validation.md` |
| 23 | Deployment and environment | `09_Deployment/01_deployment_and_environment.md` |
| 24 | Implementation roadmap | `10_Implementation_Handoff/01_implementation_roadmap.md` |
| 25 | Requirements traceability matrix | `10_Implementation_Handoff/02_requirements_traceability_matrix.md` |

**Supplementary documents** (no number in the original list): `02_Requirements_Analysis/05_assumptions_and_open_decisions.md`, `04_System_Design/02_technology_stack_review.md`, `10_Implementation_Handoff/00_START_HERE.md`, `04_implementation_guide.md`, `03_documentation_completeness_report.md`, and the `audit/` folder.

Diagram sources: `design/diagrams/*.mmd` (21 files, identical to the Mermaid blocks in the documents). Design tokens: `design/design_system/`.

## 3. Identifier prefixes

| Prefix | Meaning | Defined in |
|---|---|---|
| FR-xxx-nn | Functional requirement | `02_Requirements_Analysis/02_...` |
| NFR-xxx-nn | Non-functional requirement | `02_Requirements_Analysis/03_...` |
| BR-nn | Business rule | `02_Requirements_Analysis/04_srs.md` §3.4 |
| UC-nn | Use case | `03_System_Modeling/01_...` |
| DT-nn | Decision table | `03_System_Modeling/04_...` |
| EP-nn | API endpoint | `07_API_Specification/01_...` |
| P-nn / C-nn | Page / component | `05_UI_UX_Design/02_...`, `03_...` |
| TC-xxx-nn | Test case | `08_Testing/02_test_cases.md` |
| D-nn | Assumption or decision | `02_Requirements_Analysis/05_...` |
| INC-nnn / OBS-nn | Audit finding / observation | `10_Implementation_Handoff/audit/02_...` |

## 4. Glossary (fixed terminology)

| Term | Meaning |
|---|---|
| Visitor | Not logged in. Can browse only |
| Student | Logged-in user with role `student` (also called Service User in the brief) |
| Owner / Business Owner | Logged-in user with role `owner`; has at most one business |
| Administrator / Admin | User with role `admin`; created only by the seed command |
| Business | A student-owned venture registered by an Owner. Status: pending, approved, rejected, suspended |
| Approved | Business status `approved`; the only status visible publicly |
| Listing | A product or a service belonging to a business |
| Bookable service | A listing of type `service` with `accepts_bookings = true` |
| Booking (request) | A student's request for a bookable service on a preferred date. Status: pending, accepted, declined, cancelled. It is not a payment or a confirmed contract |
| Review | One rating (1–5) and optional comment per student per business. Status: visible or hidden |
| Report | A student's complaint about another student's review. Status: open, dismissed, upheld |
| ETB | Ethiopian Birr, the only currency |
| EAT | East Africa Time, `Africa/Addis_Ababa`, UTC+3 |
