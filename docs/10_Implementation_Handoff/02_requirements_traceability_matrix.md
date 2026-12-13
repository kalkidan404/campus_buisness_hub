# 25. Requirements Traceability Matrix

Traces each requirement to its use case (UC), API endpoint (EP), page (P), data (tables/columns) and test cases (TC). The use-case column is derived from the `Reqs` lines of the use-case specifications. Last regenerated during the 2026-12-08 documentation audit.

Requirements that have no use case are cross-cutting or system-level: FR-AUTH-07 (authorization), FR-ADM-05 (seed script), FR-UI-01 and FR-UI-02 (theme). They are verified by the tests listed.

## Functional requirements

| Requirement | Use case | Endpoint(s) | Page(s) | Data | Test cases |
|---|---|---|---|---|---|
| FR-AUTH-01 | UC-01 | EP-01,02 | P-06 | users | TC-AUTH-01,03,04,05 |
| FR-AUTH-02 | UC-01 | EP-02 | P-06 | users | TC-AUTH-02 |
| FR-AUTH-03 | UC-02 | EP-03,05 | P-05 | users | TC-AUTH-06,07,15 |
| FR-AUTH-04 | UC-03 | EP-04 | Header | — | TC-AUTH-10 |
| FR-AUTH-05 | UC-04 | EP-06 | P-07 | users | TC-AUTH-11 |
| FR-AUTH-06 | UC-04 | EP-07 | P-07 | users | TC-AUTH-12 |
| FR-AUTH-07 | None (cross-cutting or system requirement) | All protected | Route guards | users.role | TC-AUTH-13,14; TC-UI-13; TC-ADM-09 |
| FR-AUTH-08 | UC-02, UC-19 | EP-03,54 | P-05,P-19 | users.is_active | TC-AUTH-08,09 |
| FR-BIZ-01 | UC-07 | EP-15 | P-11 | businesses | TC-BIZ-01,02,03 |
| FR-BIZ-02 | UC-08 | EP-47,48 | P-18 | businesses | TC-BIZ-05,15 |
| FR-BIZ-03 | UC-08 | EP-49 | P-18 | businesses,notifications,activity_logs | TC-BIZ-06,08 |
| FR-BIZ-04 | UC-08 | EP-50 | P-18 | businesses.status_reason | TC-BIZ-07 |
| FR-BIZ-05 | UC-07 | EP-16,18 | P-10,P-11 | businesses | TC-BIZ-09 |
| FR-BIZ-06 | UC-09 | EP-17 | P-11 | businesses | TC-BIZ-10 |
| FR-BIZ-07 | UC-09 | EP-19..23 | P-11 | business_images | TC-BIZ-11; TC-PRD-10 |
| FR-BIZ-08 | UC-10 | EP-24,25,26,13 | P-15,P-03 | announcements | TC-BIZ-12 |
| FR-BIZ-09 | UC-06 | EP-09,10 | P-02,P-03 | businesses.status | TC-BIZ-04 |
| FR-BIZ-10 | UC-22 | EP-51,52 | P-18 | businesses.status | TC-BIZ-13; TC-BKG-16 |
| FR-PRD-01 | UC-11 | EP-28 | P-13 | listings | TC-PRD-01 |
| FR-PRD-02 | UC-11 | EP-29 | P-13 | listings | TC-PRD-05 |
| FR-PRD-03 | UC-11 | EP-27,30 | P-12 | listings.is_archived | TC-PRD-06 |
| FR-PRD-04 | UC-11 | EP-28,29 | P-13 | listings.price | TC-PRD-03 |
| FR-PRD-05 | UC-11 | EP-32,33 | P-13 | listing_images | TC-PRD-07,10 |
| FR-PRD-06 | UC-11 | EP-31 | P-12 | listings.availability_status | TC-PRD-08 |
| FR-PRD-07 | UC-11 | EP-28,29 | P-13 | listings.accepts_bookings | TC-PRD-02,04 |
| FR-PRD-08 | UC-06 | EP-11,12 | P-03,P-04 | listings | TC-PRD-09 |
| FR-DSC-01 | UC-05 | EP-09 | P-02 | businesses | TC-DSC-01 |
| FR-DSC-02 | UC-05 | EP-09 | P-01,P-02 | pg_trgm indexes | TC-DSC-02,07 |
| FR-DSC-03 | UC-05 | EP-08,09 | P-02 | categories | TC-DSC-03,08 |
| FR-DSC-04 | UC-06 | EP-10..14 | P-03 | — | TC-DSC-05 |
| FR-DSC-05 | UC-06 | EP-10 | P-03 | businesses.contact_* | TC-DSC-05 |
| FR-DSC-06 | UC-05 | EP-09 | P-02 | — | TC-DSC-04; TC-PERF-03 |
| FR-DSC-07 | UC-05 | EP-08,09 | P-01 | — | TC-DSC-06 |
| FR-BKG-01 | UC-12 | EP-37 | P-04,P-09 | bookings | TC-BKG-01 |
| FR-BKG-02 | UC-12 | EP-37 | P-09 | bookings (partial unique idx) | TC-BKG-02..06,16 |
| FR-BKG-03 | UC-13 | EP-38 | P-08 | bookings | TC-BKG-07 |
| FR-BKG-04 | UC-13 | EP-39 | P-08 | bookings | TC-BKG-08,09,14 |
| FR-BKG-05 | UC-14 | EP-34 | P-14 | bookings | TC-BKG-10 |
| FR-BKG-06 | UC-14 | EP-35 | P-14 | bookings | TC-BKG-11,13,14 |
| FR-BKG-07 | UC-14 | EP-36 | P-14 | bookings.decline_reason | TC-BKG-12,13 |
| FR-BKG-08 | UC-12, UC-13, UC-14, UC-15 | EP-43,44,45 | P-16 | notifications | TC-BKG-01,08,11,12,17; TC-BIZ-06,07 |
| FR-BKG-09 | UC-12, UC-14 | EP-34 | P-14 | users.phone | TC-BKG-10,15 |
| FR-REV-01 | UC-16 | EP-40 | P-03 | reviews (unique) | TC-REV-01,02,03,04,05 |
| FR-REV-02 | UC-16 | EP-41 | P-03 | reviews | TC-REV-06,07 |
| FR-REV-03 | UC-16, UC-18 | EP-40,41,61..63 | P-03 | businesses.rating_* | TC-REV-01,06,08,12,13 |
| FR-REV-04 | UC-17 | EP-42 | P-03 | review_reports | TC-REV-09,10 |
| FR-REV-05 | UC-18 | EP-59 | P-21 | review_reports | TC-REV-11,12 |
| FR-REV-06 | UC-18 | EP-60..63 | P-21 | reviews.status | TC-REV-11,12,13 |
| FR-REV-07 | UC-06 | EP-14 | P-03 | reviews | TC-REV-14,15 |
| FR-ADM-01 | UC-21 | EP-46 | P-17 | — | TC-ADM-01 |
| FR-ADM-02 | UC-19 | EP-53,54 | P-19 | users | TC-ADM-02,03 |
| FR-ADM-03 | UC-20 | EP-55..58 | P-20 | categories | TC-ADM-04,05,06; TC-DSC-08 |
| FR-ADM-04 | UC-08, UC-18, UC-21 | EP-64 | P-22 | activity_logs | TC-ADM-07 |
| FR-ADM-05 | None (cross-cutting or system requirement) | (CLI) | — | users,categories | TC-ADM-08 |
| FR-UI-01 | None (cross-cutting or system requirement) | — | Header | — | TC-UI-01; E2E-06 |
| FR-UI-02 | None (cross-cutting or system requirement) | — | Header | — | TC-UI-02; E2E-06 |

## Non-functional requirements

| Requirement | Verification |
|---|---|
| NFR-PERF-01 | TC-PERF-01 |
| NFR-PERF-02 | TC-PERF-02 |
| NFR-PERF-03 | TC-PERF-02; TC-PRD-10 |
| NFR-PERF-04 | TC-PERF-03; TC-DSC-04 |
| NFR-SEC-01 | TC-SEC-01; TC-AUTH-01 |
| NFR-SEC-02 | TC-AUTH-04 |
| NFR-SEC-03 | TC-SEC-03; TC-AUTH-06 |
| NFR-SEC-04 | TC-AUTH-14 |
| NFR-SEC-05 | TC-SEC-02; TC-DSC-07 |
| NFR-SEC-06 | TC-SEC-04; TC-REV-15 |
| NFR-SEC-07 | TC-PRD-10 |
| NFR-SEC-08 | TC-AUTH-15 |
| NFR-SEC-09 | TC-BIZ-14; TC-BKG-09; TC-AUTH-13 |
| NFR-SEC-10 | TC-AUTH-07 |
| NFR-SEC-11 | TC-SEC-06 |
| NFR-USA-01 | TC-UI-05 |
| NFR-USA-02 | TC-UI-06 |
| NFR-USA-03 | TC-UI-14 |
| NFR-USA-04 | TC-UI-07 |
| NFR-USA-05 | TC-UI-03,04; UAT checklist |
| NFR-ACC-01 | TC-UI-08 |
| NFR-ACC-02 | TC-UI-09 |
| NFR-ACC-03 | TC-UI-08 |
| NFR-ACC-04 | TC-UI-10 |
| NFR-ACC-05 | TC-UI-11 |
| NFR-ACC-06 | TC-UI-12 |
| NFR-REL-01 | TC-PRD-04; TC-REV-03 |
| NFR-REL-02 | TC-REV-08,12 |
| NFR-REL-03 | TC-SEC-05 |
| NFR-REL-04 | TC-QA-06 |
| NFR-MNT-01 | TC-QA-01 |
| NFR-MNT-02 | TC-MNT-01 |
| NFR-MNT-03 | TC-UI-04 |
| NFR-MNT-04 | TC-QA-02 |
| NFR-MNT-05 | TC-QA-03 |
| NFR-PRT-01 | TC-PRT-01 |
| NFR-PRT-02 | TC-QA-04 |
| NFR-PRT-03 | TC-QA-05; deployment §2 |
| NFR-DAT-01 | TC-BKG-15 |
| NFR-DAT-02 | TC-QA-07 |
| NFR-DAT-03 | TC-REV-14 |
| NFR-DAT-04 | TC-DAT-01 |

## Business-rule traceability

| Rule | Functional requirements | Use cases | Decision table / workflow | Test cases |
|---|---|---|---|---|
| BR-01 | FR-BIZ-09 | UC-06 | DT-03 | TC-BIZ-04 |
| BR-02 | FR-BIZ-03, 04, 05, 10 | UC-07, UC-08, UC-22 | Workflow 13.1, 13.2 | TC-BIZ-06..09, TC-BIZ-13 |
| BR-03 | FR-BIZ-01 | UC-07 | — | TC-BIZ-03 |
| BR-04 | FR-PRD-07 | UC-11 | DT-06 | TC-PRD-02, TC-PRD-04 |
| BR-05 | FR-BKG-02 | UC-12 | DT-01, Workflow 13.3 | TC-BKG-01..06 |
| BR-06 | FR-BKG-04, 06, 07 | UC-13, UC-14 | DT-02, Workflow 13.4 | TC-BKG-08, TC-BKG-11..14 |
| BR-07 | FR-REV-01 | UC-16 | DT-04 | TC-REV-02, 03, 05 |
| BR-08 | FR-REV-03 | UC-16, UC-18 | Workflow 13.5 | TC-REV-01, 06, 08, 12, 13 |
| BR-09 | FR-REV-04 | UC-17 | DT-05 | TC-REV-09 |
| BR-10 | FR-REV-06 | UC-18 | DT-05, Workflow 13.6, 13.7 | TC-REV-11, 12 |
| BR-11 | FR-ADM-03 | UC-20 | Decision tree 14.8 | TC-ADM-05 |
| BR-12 | FR-ADM-02 | UC-19 | — | TC-ADM-03 |
| BR-13 | FR-AUTH-01, 02 | UC-01 | Workflow 13.9 | TC-AUTH-05 |

## Objective coverage

| Objective | Requirements |
|---|---|
| OBJ-01 | FR-DSC-01..07 |
| OBJ-02 | FR-BIZ-01..10 |
| OBJ-03 | FR-PRD-01..08 |
| OBJ-04 | FR-BKG-01..09 |
| OBJ-05 | FR-REV-01..07 |
| OBJ-06 | FR-ADM-01..05 |
| OBJ-07 | FR-UI-01..02, NFR-USA, NFR-ACC |
| OBJ-08 | FR-AUTH-01..08, NFR-SEC |
