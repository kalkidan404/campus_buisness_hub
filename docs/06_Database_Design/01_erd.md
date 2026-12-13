# 16. Database Design and ERD

PostgreSQL 15+. Accessed via Flask-SQLAlchemy; schema changes via Flask-Migrate. Table and column names are `snake_case`, tables plural. All primary keys are `BIGINT` identity columns. All timestamps are `timestamptz` stored in UTC (NFR-DAT-04).

## 16.1 Entity-relationship diagram

```mermaid
erDiagram
  users ||--o| businesses : "owns (one per owner)"
  categories ||--o{ businesses : classifies
  businesses ||--o{ business_images : has
  businesses ||--o{ announcements : publishes
  businesses ||--o{ listings : offers
  listings ||--o{ listing_images : has
  listings ||--o{ bookings : "booked via"
  users ||--o{ bookings : "requests (student)"
  businesses ||--o{ bookings : receives
  users ||--o{ reviews : writes
  businesses ||--o{ reviews : receives
  reviews ||--o{ review_reports : "reported by"
  users ||--o{ review_reports : files
  users ||--o{ notifications : receives
  users ||--o{ activity_logs : performs
  users ||--o{ businesses : "reviews (reviewed_by)"
  users ||--o{ review_reports : "resolves (resolved_by)"

  users {
    bigint id PK
    varchar full_name
    varchar email UK
    varchar password_hash
    varchar phone
    varchar telegram_handle
    enum role
    boolean is_active
    timestamptz created_at
    timestamptz updated_at
    timestamptz last_login_at
  }
  categories {
    bigint id PK
    varchar name UK
    int sort_order
    boolean is_active
    timestamptz created_at
  }
  businesses {
    bigint id PK
    bigint owner_id FK
    bigint category_id FK
    varchar name
    text description
    varchar location_description
    varchar opening_hours
    varchar contact_phone
    varchar contact_telegram
    varchar logo_path
    varchar cover_path
    enum status
    varchar status_reason
    bigint reviewed_by FK
    timestamptz reviewed_at
    timestamptz submitted_at
    numeric rating_avg
    int rating_count
    timestamptz created_at
    timestamptz updated_at
  }
  business_images {
    bigint id PK
    bigint business_id FK
    varchar file_path
    int sort_order
    varchar alt_text
  }
  announcements {
    bigint id PK
    bigint business_id FK
    varchar title
    text body
    timestamptz created_at
  }
  listings {
    bigint id PK
    bigint business_id FK
    enum listing_type
    varchar name
    text description
    numeric price
    varchar price_note
    enum availability_status
    boolean accepts_bookings
    boolean is_archived
    timestamptz created_at
    timestamptz updated_at
  }
  listing_images {
    bigint id PK
    bigint listing_id FK
    varchar file_path
    int sort_order
    varchar alt_text
  }
  bookings {
    bigint id PK
    bigint listing_id FK
    bigint business_id FK
    bigint student_id FK
    date preferred_date
    varchar details
    enum status
    varchar decline_reason
    timestamptz responded_at
    timestamptz cancelled_at
    timestamptz created_at
    timestamptz updated_at
  }
  reviews {
    bigint id PK
    bigint business_id FK
    bigint student_id FK
    smallint rating
    varchar comment
    enum status
    timestamptz created_at
    timestamptz updated_at
  }
  review_reports {
    bigint id PK
    bigint review_id FK
    bigint reporter_id FK
    enum reason
    varchar details
    enum status
    bigint resolved_by FK
    timestamptz resolved_at
    timestamptz created_at
  }
  notifications {
    bigint id PK
    bigint user_id FK
    enum type
    varchar title
    varchar message
    varchar related_type
    bigint related_id
    boolean is_read
    timestamptz created_at
  }
  activity_logs {
    bigint id PK
    bigint actor_id FK
    varchar action
    varchar entity_type
    bigint entity_id
    jsonb details
    timestamptz created_at
  }
```

## 16.2 Relationship summary

| Relationship | Cardinality | Notes |
|---|---|---|
| users → businesses | 1 : 0..1 | `businesses.owner_id` UNIQUE (D-01). Owner role only (enforced in service). |
| categories → businesses | 1 : 0..* | RESTRICT on delete |
| businesses → listings | 1 : 0..* | |
| listings → bookings | 1 : 0..* | `bookings.business_id` is denormalized from listing for fast owner queries; must equal `listings.business_id` (service-enforced, covered by test) |
| users (student) → bookings | 1 : 0..* | |
| users (student) ↔ businesses via reviews | many-to-many with attributes | UNIQUE(business_id, student_id) |
| reviews → review_reports | 1 : 0..* | UNIQUE(review_id, reporter_id) |
| users → notifications | 1 : 0..* | |
| users → businesses (`reviewed_by`) | 1 : 0..* | Admin who last approved, rejected or suspended; nullable |
| users → review_reports (`resolved_by`) | 1 : 0..* | Admin who resolved the report; nullable |
| users → activity_logs | 1 : 0..* | `actor_id` nullable (system events such as seeding) |

## 16.3 Denormalized columns

- `businesses.rating_avg` (`numeric(2,1)`, nullable) and `rating_count` (int, default 0): recomputed from `reviews` where `status = 'visible'` inside the same transaction as any review create/edit/hide/restore (BR-08, FR-REV-03). A maintenance command `flask recompute-ratings` must exist for repair.
- `bookings.business_id`: see above.

## 16.4 Deletion policy

No hard deletes of users, businesses, bookings or reviews in v1 (use status/`is_active`/`is_archived`). Hard deletes allowed for: images, announcements, notifications, categories with no businesses. FKs to `users` use `ON DELETE RESTRICT`, except `notifications.user_id` (`CASCADE`) and `activity_logs.actor_id` (`SET NULL`) as defined in the data dictionary; child rows of a business (`business_images`, `announcements`, `listings`) use `ON DELETE CASCADE` (only relevant to manual DB maintenance).
