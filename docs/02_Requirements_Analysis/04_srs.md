# 10. Software Requirements Specification (SRS)

Structure follows IEEE 830 / ISO 29148 conventions. To avoid duplication, detailed requirement tables live in companion files and are incorporated here by reference.

## 1. Introduction

### 1.1 Purpose
Specify the externally visible behaviour of Campus Business Hub (CBH) so it can be implemented and tested without guesswork.

### 1.2 Scope
CBH is a web application for discovering, promoting and managing student-owned businesses at AAU 4 Kilo. In scope / out of scope: `docs/01_Project_Overview/04_scope_and_limitations.md`.

### 1.3 Definitions

| Term | Meaning |
|---|---|
| Business | A student-owned venture registered on CBH by an Owner. |
| Listing | A product or a service offered by a business. |
| Bookable service | A listing of type `service` with `accepts_bookings = true`. |
| Approved | Business status `approved`: publicly visible. |
| Booking request | A student's request for a service on a preferred date; not a confirmed payment or contract. |
| ETB | Ethiopian Birr. |

### 1.4 References
Project brief; this documentation package (all folders).

## 2. Overall description

### 2.1 Product perspective
Standalone client-server web application: React SPA → REST/JSON API (Flask) → PostgreSQL. See `docs/04_System_Design/01_system_architecture.md`.

### 2.2 Product functions
Modules A–G (see overview §1.5).

### 2.3 User classes
Visitor, Student, Owner, Administrator. See `docs/01_Project_Overview/06_user_roles_and_permissions.md`.

### 2.4 Operating environment
Modern evergreen browsers (NFR-PRT-01); server on Python 3.11+, PostgreSQL 15+ (NFR-PRT-02).

### 2.5 Constraints
Proposed stack (React, Flask, PostgreSQL); approved visual identity is fixed; initial scope is AAU 4 Kilo only.

### 2.6 Assumptions and dependencies
See `05_assumptions_and_open_decisions.md`. Key ones: one business per owner (D-01); in-app notifications only (D-05); local image storage in v1 (D-07).

## 3. Specific requirements

### 3.1 Functional requirements
Incorporated from `02_functional_requirements.md` (FR-AUTH, FR-BIZ, FR-PRD, FR-DSC, FR-BKG, FR-REV, FR-ADM, FR-UI: 56 requirements).

### 3.2 Non-functional requirements
Incorporated from `03_non_functional_requirements.md` (42 requirements).

### 3.3 External interface requirements

| Interface | Specification |
|---|---|
| User interface | `docs/05_UI_UX_Design/` (design system, pages, components) |
| Software interface | REST/JSON, `docs/07_API_Specification/01_api_specification.md` |
| Database interface | PostgreSQL via SQLAlchemy ORM, `docs/06_Database_Design/` |
| Hardware interface | None |
| Communications | HTTPS; JSON; multipart/form-data for image upload |

### 3.4 Business rules

| ID | Rule |
|---|---|
| BR-01 | Only `approved` businesses are public. |
| BR-02 | Business status lifecycle: `pending → approved \| rejected`; `rejected → pending` (resubmit); `approved → suspended → approved`. |
| BR-03 | Each owner has at most one business (D-01). |
| BR-04 | Only `service` listings may accept bookings. |
| BR-05 | A booking may only be created for an `available`, non-archived, bookable service of an `approved` business, for today or a future date no more than 180 days ahead (Africa/Addis_Ababa). |
| BR-06 | Booking status lifecycle: `pending → accepted \| declined \| cancelled`. `accepted`, `declined`, `cancelled` are terminal. Only the student may cancel, only while `pending`. Only the owner may accept/decline, only while `pending`. |
| BR-07 | One review per student per business (DB unique constraint). Only students may review. |
| BR-08 | Average rating = mean of ratings of `visible` reviews, rounded to 1 decimal; 0 reviews → `null`. |
| BR-09 | A student cannot report their own review; one report per student per review. |
| BR-10 | Upholding a report hides the review; dismissing leaves it visible. |
| BR-11 | Categories in use cannot be deleted, only deactivated. |
| BR-12 | Admins cannot deactivate their own account. |
| BR-13 | Roles are fixed at registration; only Student and Owner are self-registrable. |

### 3.5 Detailed behaviour
Use-case specifications: `docs/03_System_Modeling/01_use_case_specifications.md`. Workflows and state machines: `03_activity_diagrams_and_workflows.md`. Decision tables: `04_decision_tables_and_trees.md`.

## 4. Verification
Test strategy and cases: `docs/08_Testing/`. Traceability: `docs/10_Implementation_Handoff/02_requirements_traceability_matrix.md`.
