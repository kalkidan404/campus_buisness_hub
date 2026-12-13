# 7. Investigation Findings and Existing-System Analysis

## 7.1 Data availability statement

The only investigation input provided to this documentation effort is the **project brief**. No interviews, questionnaires, observation notes or usage statistics were supplied. Therefore:

- Section 7.2 records only what the brief states.
- Section 7.4 lists the investigation data that is **missing**. Nothing there has been invented.
- If the team holds real investigation data, add it to Section 7.2 and update affected requirements.

## 7.2 Findings stated in the brief

| ID | Finding | Source |
|---|---|---|
| F-01 | Students discover businesses via Telegram groups/channels, dorm flyers, stickers/printed ads, word of mouth and direct contact with owners. | Project brief §1 |
| F-02 | Information is scattered and difficult to retrieve. | Project brief §1 |
| F-03 | Students may struggle to find accurate prices, services, locations, contact information and available businesses. | Project brief §1 |
| F-04 | Owners lack a centralized platform for consistent promotion. | Project brief §1 |
| F-05 | Geographic scope is AAU 4 Kilo and its surrounding student business community. | Project brief §1 |

## 7.3 Existing-system analysis (qualitative)

There is no single existing software system. The "system" is a set of informal channels. Analysis below is analytical reasoning about those channels, **not** measured findings.

| Channel | Likely strength | Likely weakness relevant to CBH |
|---|---|---|
| Telegram groups/channels | Fast to post; students already use it | Posts get buried; no structured search or categories; no approval or reviews |
| Dorm flyers | Physical visibility | Not searchable; becomes outdated; limited reach |
| Stickers / printed ads | Brand awareness | Little detail (prices, contact); cannot be updated |
| Word of mouth | Trusted | Slow, inconsistent, reaches few |
| Direct communication | Personal | Requires already knowing the owner; no record of availability |

### How CBH responds

| Weakness | CBH feature |
|---|---|
| No structured search | Search + category filter (FR-DSC-02, 03) |
| Outdated info | Owner-managed profiles, prices, availability, announcements (FR-BIZ-06, FR-PRD-*, FR-BIZ-08) |
| No trust signal | Admin approval + reviews (FR-BIZ-03, FR-REV-*) |
| No booking record | Booking requests with status (FR-BKG-*) |
| Scattered contacts | Contact info on profile (FR-DSC-05) |

## 7.4 Missing investigation data (to be gathered if the course requires it)

- Number of student businesses currently operating around 4 Kilo.
- Which categories are most common (the six initial categories come from the brief, not from data).
- Students' preferred contact channels (phone vs. Telegram).
- Whether owners want to accept bookings and for which services.
- Device and connectivity profile of students (informs the mobile-first and performance targets, which are currently proposals).
- Any university rules on student commercial activity (D-10).

## 7.5 Fact-finding method suggestions (optional)

Short questionnaire to students; structured interviews with 5–10 owners; observation of Telegram channels. These are suggestions only; none have been performed.
