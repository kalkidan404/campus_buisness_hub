# 12. Use-Case Diagrams

Mermaid has no native UML use-case type, so use cases are drawn as `flowchart` with actors as rectangles and use cases as rounded nodes. Standalone copies live in `design/diagrams/*.mmd`.

## 12.1 Context: actors and modules

```mermaid
flowchart LR
  V[Visitor]
  S[Student]
  O[Business Owner]
  A[Administrator]
  S -. inherits .-> V
  subgraph CBH[Campus Business Hub]
    UC05([UC-05 Browse and Search])
    UC06([UC-06 View Business Profile])
    UC01([UC-01 Register])
    UC02([UC-02 Log In])
    UC03([UC-03 Log Out])
    UC04([UC-04 Manage Account])
    UC15([UC-15 Receive Notifications])
  end
  V --> UC05
  V --> UC06
  V --> UC01
  V --> UC02
  S --> UC03
  S --> UC04
  S --> UC15
  O --> UC03
  O --> UC04
  O --> UC15
  A --> UC03
  A --> UC04
  A --> UC15
```

## 12.2 Student

```mermaid
flowchart LR
  S[Student]
  UC12([UC-12 Submit Booking Request])
  UC13([UC-13 View Bookings and Cancel])
  UC16([UC-16 Submit or Edit Review])
  UC17([UC-17 Report Review])
  UC02([UC-02 Log In])
  S --> UC12
  S --> UC13
  S --> UC16
  S --> UC17
  UC12 -. include .-> UC02
  UC16 -. include .-> UC02
  UC17 -. include .-> UC02
```

## 12.3 Business Owner

```mermaid
flowchart LR
  O[Business Owner]
  UC07([UC-07 Submit Business Registration])
  UC09([UC-09 Manage Business Profile])
  UC10([UC-10 Publish Announcement])
  UC11([UC-11 Manage Listings])
  UC14([UC-14 Respond to Booking])
  O --> UC07
  O --> UC09
  O --> UC10
  O --> UC11
  O --> UC14
  UC10 -. requires approved .-> UC07
  UC11 -. requires approved .-> UC07
```

## 12.4 Administrator

```mermaid
flowchart LR
  A[Administrator]
  UC08([UC-08 Review Business Registration])
  UC22([UC-22 Suspend or Reinstate Business])
  UC18([UC-18 Moderate Reviews])
  UC19([UC-19 Manage Users])
  UC20([UC-20 Manage Categories])
  UC21([UC-21 View Dashboard and Activity])
  A --> UC08
  A --> UC22
  A --> UC18
  A --> UC19
  A --> UC20
  A --> UC21
```

## 12.5 Use case ↔ module

| Module | Use cases |
|---|---|
| A Authentication | UC-01, 02, 03, 04, 19 |
| B Business Registration & Management | UC-07, 08, 09, 10, 22 |
| C Products & Services | UC-11 |
| D Discovery | UC-05, 06 |
| E Booking | UC-12, 13, 14, 15 |
| F Reviews | UC-16, 17, 18 |
| G Administration | UC-08, 18, 19, 20, 21, 22 |
