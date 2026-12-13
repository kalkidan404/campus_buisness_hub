# 1. Project Overview

## 1.1 What Campus Business Hub is

Campus Business Hub (CBH) is a mobile-friendly web platform that gives student-owned businesses operating within and around Addis Ababa University's 4 Kilo campus one searchable, curated marketplace. Students can discover businesses, compare products and services, see prices and contact details, request bookings and leave reviews. Business owners get a consistent place to present their business and manage incoming requests. Administrators approve businesses before they become public and moderate content.

## 1.2 Status

This is a **proposed system**. All functionality described across this documentation package is planned, not built. Nothing in this package should be read as a description of existing software.

## 1.3 Context

The project is developed for a university System Analysis and Design course. The documentation is the blueprint that Google Antigravity will use to build the application.

## 1.4 Geographic scope

AAU 4 Kilo campus and its surrounding student business community. Expansion to other campuses is **out of scope** for the initial release (see `04_scope_and_limitations.md`).

## 1.5 Core capabilities (summary)

| Module | Summary |
|---|---|
| A. Authentication & User Management | Register, log in/out, account management, role-based access |
| B. Business Registration & Management | Registration requests, admin approval, profiles, images, announcements |
| C. Products & Services | Listings, prices, descriptions, images, availability |
| D. Business Discovery | Public marketplace, search, category filter, profile pages |
| E. Booking Management | Booking requests, owner accept/decline, status tracking, notifications |
| F. Ratings & Reviews | One rating/review per student per business, editing, reporting, moderation |
| G. Administration | Dashboard, approvals, users, categories, moderation, monitoring |

## 1.6 Key rules (apply everywhere in this package)

1. Browsing is public. Login is required only for booking and review actions.
2. A business is publicly visible **only** after administrator approval.
3. There are exactly four roles: Visitor (unauthenticated), Student, Business Owner, Administrator.
4. Initial categories: Food and beverages; Clothing and fashion; Beauty services; Tutoring and academic support; Digital services; Other. Administrators manage categories.
5. The visual identity (light and dark palettes) is **officially approved** and must not be replaced. See `docs/05_UI_UX_Design/`.

## 1.7 Package map

See the root `README.md` for the folder layout and `docs/10_Implementation_Handoff/00_START_HERE.md` for the implementer reading order.
