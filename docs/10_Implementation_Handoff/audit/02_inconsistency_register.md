# Inconsistency Register

Audit date: 2026-12-08. Every finding has a stable ID. Locations use file names relative to `docs/` and section or ID anchors.

**Status values**

| Status | Meaning |
|---|---|
| **Open** | A real contradiction, gap or ambiguity that needs a team decision. The original text is unchanged; an audit note and an **interim rule** are in place. Details: `03_pending_decisions.md` |
| **Clarified** | The documents were silent or ambiguous; the clarification is derivable from existing decisions and is stated in the implementation guide. No requirement changed |
| **Fixed** | An objective error (stale count, broken or missing reference, wrong diagram, wrong summary, obsolete setting). Corrected in place; recorded in `04_change_log.md` |
| **Observation** | Noted; no change needed |

**Severity:** High = could cause wrong behaviour, data loss or a security weakness · Medium = could cause rework or inconsistent behaviour · Low = minor or cosmetic.

---

## A. Contradictions and gaps needing a decision (Open)

| ID | Sev. | Locations | What conflicts or is missing | Why it matters | Recommended resolution |
|---|---|---|---|---|---|
| INC-001 | Medium | `02_Requirements_Analysis/03_non_functional_requirements.md` NFR-SEC-08 · `04_System_Design/03_security_and_validation.md` §22.1 "Rate limits" | NFR-SEC-08: login **and registration** 10 attempts/min/IP. §22.1: login 10/min/IP, **register 5/min/IP** | Two different limits for the same endpoint; tests could not be written | Adopt §22.1 (more specific) and reword NFR-SEC-08 to cite it |
| INC-002 | Medium | `09_Deployment/01_deployment_and_environment.md` §2 (`RATELIMIT_STORAGE_URI=memory://`) and §4 (`gunicorn -w 3`) · `04_System_Design/02_technology_stack_review.md` #6 ("in-memory acceptable for a single process") | Deployment runs three workers with per-process in-memory counters | Effective limits become about 3× the documented values (weakens NFR-SEC-08) | Run one worker with threads for v1 (keeps the stack unchanged); a shared store such as Redis is listed as "not used" in the stack review |
| INC-003 | Medium | `01_Project_Overview/06_user_roles_and_permissions.md` §6.2 · `03_System_Modeling/01_use_case_specifications.md` UC-07, UC-15 · `03_.../02_use_case_diagrams.md` §12.1 · `02_.../02_functional_requirements.md` FR-BKG-08 · `06_Database_Design/02_data_dictionary.md` `notification_type` | Matrix and UC-15 let administrators receive notifications. FR-BKG-08 and the enum define events for students and owners only. UC-07 says admins are "notified" via activity log and dashboard count | Administrator notification behaviour is undefined | Treat administrators as having no notifications in v1; align the matrix, UC-15 and diagram when confirmed |
| INC-004 | Low | UC-01 and UC-02 (`03_.../01_...`) · workflow 13.9 (`03_.../03_...`) · P-10 (`05_.../02_page_specifications.md`) vs decision tree 14.7 (`03_.../04_...`) | Four sources send an Owner to the Owner Dashboard (P-10 shows a "Register your business" call to action). Tree 14.7 sends an owner without a business straight to the registration form | Two different post-login destinations | Use P-10 everywhere; amend tree 14.7 when confirmed (diagram intentionally not altered) |
| INC-005 | High | UC-22 (`03_.../01_...`) vs BR-06 (`02_.../04_srs.md`), DT-02 and DT-03 (`03_.../04_...`), EP-35, EP-36 (`07_.../01_...`), test cases | UC-22: pending bookings on a suspended business cannot be accepted. No business rule, decision table, endpoint error or test states this | An owner could accept bookings for a hidden business; behaviour is unspecified | Reject accept/decline with the existing `403 BUSINESS_NOT_APPROVED`; add the rule to BR-06, DT-02 and a test case |
| INC-006 | Medium | `04_System_Design/03_security_and_validation.md` §22.3 (`business.name` unique among non-rejected) vs `06_.../02_data_dictionary.md` (no constraint) and `07_.../01_api_specification.md` (no error code) | A uniqueness rule exists in one place only | A constraint missing from the schema cannot be enforced or tested | Decide: no constraint (admin rejects duplicates at approval) or add a partial unique index plus a 409 code |
| INC-007 | Medium | FR-AUTH-01 (phone optional) vs FR-BKG-09, NFR-DAT-01 (owner sees student's phone) | A student can book without any phone number, leaving the owner no way to coordinate | Booking flow may be unusable in practice | Prompt for a phone number before a booking is sent, or make it required at registration |
| INC-008 | Low | `05_UI_UX_Design/02_page_specifications.md` global shell ("bottom tab bar, max 5 items") vs the six admin pages P-17..P-22 | Six admin sections cannot fit five tabs | Navigation layout undefined | Four tabs plus "More" |
| INC-009 | Medium | FR-REV-06 and P-21 "All hidden reviews" tab vs API EP-59..EP-63 | Admins may hide or restore **any** review, but no endpoint lists reviews that have no report | Direct hide, restore and the hidden-reviews tab cannot be built | Add a read-only `GET /admin/reviews` |
| INC-010 | Low | C-04 tile variant and P-01 "business count" vs EP-08 | UI needs a count; the API returns none | UI cannot be built as specified | Add `business_count` (approved businesses) to EP-08, or drop the count |
| INC-011 | Low | EP-09 `sort=newest` and P-01 "Newly approved" | Ordering key of `newest` is undefined (created, submitted or approved time) | Label and behaviour could differ | Order by `reviewed_at DESC, id DESC` |
| INC-012 | Low | P-17 "5 oldest pending businesses" vs EP-47 | EP-47 has no ordering parameter | Dashboard list order undefined | Default `submitted_at ASC` when `status=pending` |
| INC-013 | Medium | `05_.../01_design_system.md` §2.4–2.5 · `design/design_system/tokens.css` · NFR-ACC-01 | Light warning badge: `#8A5A12` on `#E8D8B8` = **4.21:1**. Dark danger hover: Ivory on `#B03234` = **4.49:1**. NFR-ACC-01 and the design system claim pre-checked pairings. Approved palettes are unaffected | Fails WCAG AA for small text; the Phase 9 axe run would flag it | Change two derived tones (see `03_pending_decisions.md`) |
| INC-014 | Low | FR-ADM-02, FR-BIZ-10 | Effect of deactivating an owner on their public business is not stated | Business of a deactivated owner stays public | No automatic effect; use suspension |
| INC-015 | Low | EP-41 ("404 not own / hidden") vs FR-REV-02 | Whether an author may edit a review that moderation hid is not stated | Edge case | Keep 404; hidden reviews cannot be edited |
| INC-016 | Low | EP-17 vs EP-08 / FR-ADM-03 | Whether an owner may switch their business to an inactive category is not stated | Edge case | Reject unless unchanged |

## B. Clarified (derivable; no requirement changed)

| ID | Sev. | Locations | Gap | Clarification (also in the implementation guide) |
|---|---|---|---|---|
| INC-017 | Low | EP-48 | "Full submission view" had no defined shape | EP-47 item shape plus `gallery` |
| INC-018 | Low | P-13 vs API | No `GET /owner/listings/{id}` for the edit form | Load from EP-27 with `include_archived=true` and select by id |
| INC-019 | Medium | P-16, `notifications.related_type/related_id` | Click targets not defined | booking → P-08 (student) or P-14 (owner); business → P-10 |
| INC-020 | Medium | Architecture §15.1, deployment §3 | Dev proxy forwards `/uploads` to Flask, but nothing says Flask serves it in development | Serve `UPLOAD_DIR` from Flask when `APP_ENV=development` |
| INC-021 | Low | FR-ADM-05 ("command-line script"), architecture (`scripts/seed.py`), deployment (`flask seed`) | Three names for one thing | One Flask CLI command `flask seed`, implemented in `scripts/seed.py`; `flask recompute-ratings` likewise |
| INC-022 | Low | Stack review "psycopg (v3) or psycopg2-binary" vs deployment URL `postgresql+psycopg://` | Driver choice ambiguous; URL implies psycopg 3 | psycopg 3 (`psycopg[binary]`) |
| INC-023 | Medium | Security §22.1 session lifetime 7 days | Flask issues browser-session cookies unless `session.permanent` is set | Set `session.permanent = True` at login and `PERMANENT_SESSION_LIFETIME = 7 days` |
| INC-024 | Medium | Deployment §2 `FLASK_ENV` | `FLASK_ENV` was removed in Flask 2.3 | Replace with `APP_ENV` and add `FLASK_APP` |

## C. Fixed (objective errors)

| ID | Sev. | Locations | Problem | Fix |
|---|---|---|---|---|
| INC-025 | Medium | Security §22.3, P-09, TC-BKG-05 had the 180-day booking limit; FR-BKG-02, BR-05, DT-01 did not | Behaviour documents incomplete | Rule added to FR-BKG-02, BR-05, DT-01 row 7 |
| INC-026 | Low | `00_START_HERE.md`, `08_Testing/01_test_strategy.md` | "EP-01..EP-64"; API has EP-01..EP-65 | Updated |
| INC-027 | Medium | ERD §16.4 ("FKs to users use RESTRICT") vs data dictionary (`notifications.user_id` CASCADE, `activity_logs.actor_id` SET NULL) | Summary contradicted schema authority | §16.4 aligned to the data dictionary |
| INC-028 | Low | ERD diagram | FKs `businesses.reviewed_by` and `review_reports.resolved_by` in the dictionary were not drawn | Two relationships added to the diagram and §16.2 |
| INC-029 | Medium | Workflow 13.9 vs UC-02 E2, DT-07, EP-03, TC-AUTH-08 | Diagram merged "deactivated" into the generic error; four sources return a distinct `ACCOUNT_DEACTIVATED` | Added an "Account active?" decision |
| INC-030 | Low | `03_.../01_use_case_specifications.md` | Use cases were level 3 headings under a level 1 title | Promoted to level 2 |
| INC-031 | Medium | Roadmap | EP-65, components C-18/C-19/C-20 and TC-DAT-01 were in no phase | Assigned to phases 0, 2/4 and 6 |
| INC-032 | Medium | RTM | Use-case column omitted FR→UC links stated in the use-case specs (8 links across 6 use cases); business rules were not traced | Column derived from the specs; BR table added |
| INC-033 | Low | `08_Testing/02_test_cases.md` | 19 test cases cited "Concurrency", "XSS", "Route guards", "Cat. inactive" or only a BR/DT/D ID as their requirement | Each now cites an FR or NFR first |
| INC-034 | Medium | NFR-USA-03, MNT-01, MNT-04, MNT-05, PRT-02, PRT-03, REL-04, DAT-02 | Eight non-functional requirements had no actual test case (only "manual/CI") | TC-UI-14 and TC-QA-01..07 added |
| INC-035 | Low | `03_documentation_completeness_report.md` vs `02_technology_stack_review.md` | Report said Playwright was justified in the stack review; it was not listed. axe-core, k6/locust, linters, bootstrap-icons and fonts were also missing | Added to the stack review; report rewritten |
| INC-036 | Low | `tokens.css` vs `05_.../01_design_system.md` | `#433730`, `#822828`, `#B03234` were undocumented; badge pairings were never measured | Documented; measured table added |
| INC-037 | Low | Security §22.3 vs data dictionary | `alt_text` (varchar 120) had no validation rule | Added |
| INC-038 | Low | EP-37 error list | Omitted 401, 403 and the business-not-approved step of DT-01 | Completed |
| INC-039 | Low | Design system §7, C-15 | Garbled sentences | Reworded |
| INC-040 | Low | Root README vs `00_START_HERE.md` vs architecture | Role of `database/` described three ways | README states one role |
| INC-041 | Low | All docs | Heading numbers follow the 25-item list, so some files are unnumbered and the order is hard to follow | `docs/README.md` index and glossary added |

## D. Observations (no change)

| ID | Observation |
|---|---|
| OBS-01 | Some rules are stated twice on purpose and agree: BR-01/FR-BIZ-09, BR-04/FR-PRD-07, BR-08/FR-REV-03, FR-REV-07/NFR-DAT-03, FR-BKG-09/NFR-DAT-01, FR-AUTH-07/NFR-SEC-09. They were compared and are consistent. |
| OBS-02 | FR-AUTH-07, FR-ADM-05, FR-UI-01 and FR-UI-02 have no use case. They are cross-cutting or system requirements; no use case was invented. |
| OBS-03 | Roadmap Phase 2 includes a temporary, dev-only style-guide route that is not in the page list. It is tooling, not a product feature, and must not ship to production. |
| OBS-04 | The Bootstrap bridge in `tokens.css` sets body, link, border and focus variables only; stock Bootstrap components still need the CBH wrapper classes (now stated in design system §10). |
| OBS-05 | A business whose category was deactivated still appears unfiltered in the marketplace but not under the category chip. This follows FR-ADM-03 and TC-DSC-08. |
| OBS-06 | The focus ring is drawn with a 2 px offset, so its contrast is measured against the page background, not against the button it surrounds. |
| OBS-07 | Terminology is consistent: no use of vendor, seller, merchant, customer or appointment. "Owner" and "Business Owner" both appear; the glossary fixes the meaning. |
