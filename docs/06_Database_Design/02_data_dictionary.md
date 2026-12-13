# 17. Data Dictionary

Legend: PK primary key · FK foreign key · UQ unique · NN not null · DF default.

## Enumerations

| Enum | Values |
|---|---|
| `user_role` | `student`, `owner`, `admin` |
| `business_status` | `pending`, `approved`, `rejected`, `suspended` |
| `listing_type` | `product`, `service` |
| `availability_status` | `available`, `unavailable` |
| `booking_status` | `pending`, `accepted`, `declined`, `cancelled` |
| `review_status` | `visible`, `hidden` |
| `report_reason` | `spam`, `offensive`, `false_info`, `other` |
| `report_status` | `open`, `dismissed`, `upheld` |
| `notification_type` | `booking_submitted`, `booking_accepted`, `booking_declined`, `booking_cancelled`, `business_approved`, `business_rejected`, `business_suspended`, `business_reinstated` |

## users

| Column | Type | Constraints | Description |
|---|---|---|---|
| id | bigint | PK, identity | |
| full_name | varchar(80) | NN | Display name |
| email | varchar(254) | NN, UQ on `lower(email)` | Login identifier, stored lower-case |
| password_hash | varchar(255) | NN | Werkzeug hash |
| phone | varchar(20) | | Normalized; optional |
| telegram_handle | varchar(32) | | Without `@`; optional |
| role | user_role | NN | Set at registration; `admin` only via seed |
| is_active | boolean | NN, DF true | false = cannot log in |
| created_at | timestamptz | NN, DF now() | |
| updated_at | timestamptz | NN, DF now() | |
| last_login_at | timestamptz | | |

## categories

| Column | Type | Constraints | Description |
|---|---|---|---|
| id | bigint | PK | |
| name | varchar(40) | NN, UQ on `lower(name)` | |
| sort_order | int | NN, DF 0 | Display order |
| is_active | boolean | NN, DF true | Inactive: hidden from filters and new registrations |
| created_at | timestamptz | NN, DF now() | |

Seed rows (sort_order 1–6): Food and beverages · Clothing and fashion · Beauty services · Tutoring and academic support · Digital services · Other.

## businesses

| Column | Type | Constraints | Description |
|---|---|---|---|
| id | bigint | PK | |
| owner_id | bigint | NN, UQ, FK→users.id RESTRICT | One business per owner (D-01) |
| category_id | bigint | NN, FK→categories.id RESTRICT | |
| name | varchar(80) | NN | |
| description | text | NN | 20–1000 chars (validated) |
| location_description | varchar(200) | NN | Free text (D-18) |
| opening_hours | varchar(200) | | Free text |
| contact_phone | varchar(20) | | Public phone |
| contact_telegram | varchar(32) | | Public Telegram handle |
| logo_path | varchar(255) | | Relative storage path |
| cover_path | varchar(255) | | |
| status | business_status | NN, DF 'pending' | |
| status_reason | varchar(300) | | Rejection or suspension reason |
| reviewed_by | bigint | FK→users.id | Admin who last approved/rejected/suspended |
| reviewed_at | timestamptz | | |
| submitted_at | timestamptz | NN, DF now() | Updated on resubmission |
| rating_avg | numeric(2,1) | | null when no visible reviews |
| rating_count | int | NN, DF 0 | |
| created_at / updated_at | timestamptz | NN | |

CHECK: `contact_phone IS NOT NULL OR contact_telegram IS NOT NULL`.

## business_images

| Column | Type | Constraints |
|---|---|---|
| id | bigint | PK |
| business_id | bigint | NN, FK→businesses.id CASCADE |
| file_path | varchar(255) | NN |
| sort_order | int | NN, DF 0 |
| alt_text | varchar(120) | |

Rule: ≤ 8 rows per business (service-enforced).

## announcements

| Column | Type | Constraints |
|---|---|---|
| id | bigint | PK |
| business_id | bigint | NN, FK→businesses.id CASCADE |
| title | varchar(100) | NN |
| body | text | NN (≤ 1000 validated) |
| created_at | timestamptz | NN, DF now() |

## listings

| Column | Type | Constraints | Description |
|---|---|---|---|
| id | bigint | PK | |
| business_id | bigint | NN, FK→businesses.id CASCADE | |
| listing_type | listing_type | NN | |
| name | varchar(80) | NN | |
| description | text | | ≤ 1000 |
| price | numeric(10,2) | CHECK price >= 0 | ETB; null = "contact for price" |
| price_note | varchar(40) | | e.g., "per hour", "starting from" |
| availability_status | availability_status | NN, DF 'available' | |
| accepts_bookings | boolean | NN, DF false | |
| is_archived | boolean | NN, DF false | Soft delete |
| created_at / updated_at | timestamptz | NN | |

CHECK: `accepts_bookings = false OR listing_type = 'service'`.

## listing_images

Same structure as `business_images` with `listing_id` FK→listings.id CASCADE. ≤ 5 per listing (service-enforced).

## bookings

| Column | Type | Constraints | Description |
|---|---|---|---|
| id | bigint | PK | |
| listing_id | bigint | NN, FK→listings.id RESTRICT | |
| business_id | bigint | NN, FK→businesses.id RESTRICT | Denormalized |
| student_id | bigint | NN, FK→users.id RESTRICT | |
| preferred_date | date | NN | Local (EAT) date |
| details | varchar(500) | | |
| status | booking_status | NN, DF 'pending' | |
| decline_reason | varchar(300) | | |
| responded_at | timestamptz | | Set on accept/decline |
| cancelled_at | timestamptz | | |
| created_at / updated_at | timestamptz | NN | |

Partial UNIQUE index: `(student_id, listing_id, preferred_date) WHERE status = 'pending'` (D-19).

## reviews

| Column | Type | Constraints |
|---|---|---|
| id | bigint | PK |
| business_id | bigint | NN, FK→businesses.id RESTRICT |
| student_id | bigint | NN, FK→users.id RESTRICT |
| rating | smallint | NN, CHECK 1..5 |
| comment | varchar(1000) | |
| status | review_status | NN, DF 'visible' |
| created_at / updated_at | timestamptz | NN |

UNIQUE `(business_id, student_id)`.

## review_reports

| Column | Type | Constraints |
|---|---|---|
| id | bigint | PK |
| review_id | bigint | NN, FK→reviews.id CASCADE |
| reporter_id | bigint | NN, FK→users.id RESTRICT |
| reason | report_reason | NN |
| details | varchar(300) | Required when reason = `other` (service-enforced) |
| status | report_status | NN, DF 'open' |
| resolved_by | bigint | FK→users.id |
| resolved_at | timestamptz | |
| created_at | timestamptz | NN, DF now() |

UNIQUE `(review_id, reporter_id)`.

## notifications

| Column | Type | Constraints |
|---|---|---|
| id | bigint | PK |
| user_id | bigint | NN, FK→users.id CASCADE |
| type | notification_type | NN |
| title | varchar(100) | NN |
| message | varchar(300) | NN |
| related_type | varchar(30) | `booking` or `business` |
| related_id | bigint | |
| is_read | boolean | NN, DF false |
| created_at | timestamptz | NN, DF now() |

## activity_logs

| Column | Type | Constraints | Description |
|---|---|---|---|
| id | bigint | PK | |
| actor_id | bigint | FK→users.id SET NULL | null for system |
| action | varchar(50) | NN | See action list |
| entity_type | varchar(30) | NN | `business`, `user`, `category`, `review`, `report`, `booking` |
| entity_id | bigint | | |
| details | jsonb | | e.g., `{"reason": "..."}` |
| created_at | timestamptz | NN, DF now() | |

Actions: `business.submitted`, `business.resubmitted`, `business.approved`, `business.rejected`, `business.suspended`, `business.reinstated`, `user.deactivated`, `user.reactivated`, `category.created`, `category.updated`, `category.deactivated`, `category.reactivated`, `review.hidden`, `review.restored`, `report.dismissed`, `report.upheld`.

## Indexes

| Table | Index | Purpose |
|---|---|---|
| users | UQ `lower(email)` | login, uniqueness |
| businesses | `(status, category_id)` | marketplace filter |
| businesses | GIN `name gin_trgm_ops`, GIN `description gin_trgm_ops` | search (FR-DSC-02) |
| listings | `(business_id, is_archived)` | profile page |
| listings | GIN `name gin_trgm_ops` | search |
| bookings | `(business_id, status, created_at DESC)` | owner inbox |
| bookings | `(student_id, created_at DESC)` | my bookings |
| reviews | `(business_id, status, created_at DESC)` | profile reviews |
| review_reports | `(status, created_at)` | moderation queue |
| notifications | `(user_id, is_read, created_at DESC)` | bell badge |
| activity_logs | `(created_at DESC)` | log view |

Requires extension: `CREATE EXTENSION IF NOT EXISTS pg_trgm;` (included in the first migration).
