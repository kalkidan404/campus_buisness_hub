import os
import sys
import uuid
from datetime import timedelta

from dotenv import load_dotenv
from sqlalchemy import text


def run_verification():
    sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))
    load_dotenv(os.path.join(os.path.dirname(__file__), "..", ".env"))

    from app import create_app
    from app.extensions import db
    from app.models import ActivityLog, Booking, Business, Listing, Notification, Review, User
    from app.utils.datetime_utils import eat_today

    app = create_app("development")
    app.config["RATELIMIT_ENABLED"] = False

    with app.app_context():
        tables = [
            r[0]
            for r in db.session.execute(
                text(
                    "SELECT table_name FROM information_schema.tables "
                    "WHERE table_schema='public' AND table_name != 'alembic_version' ORDER BY table_name"
                )
            ).fetchall()
        ]
        print(f"Tables ({len(tables)}): {tables}")
        assert len(tables) == 12, f"Expected 12 tables, got {len(tables)}"

        exts = [
            r[0]
            for r in db.session.execute(
                text("SELECT extname FROM pg_extension WHERE extname = 'pg_trgm'")
            ).fetchall()
        ]
        print(f"pg_trgm extension: {exts}")
        assert exts == ["pg_trgm"], "pg_trgm extension not enabled"

        trgm_idx = [
            r[0]
            for r in db.session.execute(
                text(
                    "SELECT indexname FROM pg_indexes "
                    "WHERE schemaname='public' AND indexname LIKE '%trgm%' ORDER BY indexname"
                )
            ).fetchall()
        ]
        print(f"GIN trigram indexes ({len(trgm_idx)}): {trgm_idx}")
        assert len(trgm_idx) == 3

        cats = [r[0] for r in db.session.execute(text("SELECT name FROM categories ORDER BY sort_order")).fetchall()]
        print(f"Seeded categories ({len(cats)}): {cats}")
        assert len(cats) == 6

        admin_count = db.session.execute(text("SELECT count(*) FROM users WHERE role = 'admin'")).scalar()
        print(f"Seeded admin count: {admin_count}")
        assert admin_count >= 1
        first_cat_id = db.session.execute(text("SELECT id FROM categories ORDER BY sort_order LIMIT 1")).scalar()

    tag = uuid.uuid4().hex[:8]
    owner_email = f"neon_owner_{tag}@aau.edu.et"
    student_email = f"neon_student_{tag}@aau.edu.et"

    def csrf(c):
        return c.get("/api/v1/auth/csrf").get_json()["csrf_token"]

    # 1. Owner registers & submits business
    owner_c = app.test_client()
    r = owner_c.post(
        "/api/v1/auth/register",
        json={"full_name": "Neon Owner", "email": owner_email, "password": "Password1", "role": "owner"},
        headers={"X-CSRF-Token": csrf(owner_c)},
    )
    assert r.status_code == 201, r.get_json()
    owner_id = r.get_json()["id"]

    r = owner_c.post(
        "/api/v1/owner/business",
        data={
            "name": f"Neon Cafe {tag}",
            "category_id": str(first_cat_id),
            "description": "Neon PostgreSQL verification cafe near 4 Kilo gate.",
            "location_description": "4 Kilo Gate",
            "contact_phone": "+251911000999",
        },
        content_type="multipart/form-data",
        headers={"X-CSRF-Token": csrf(owner_c)},
    )
    assert r.status_code == 201, r.get_json()
    biz_id = r.get_json()["id"]

    # 2. Admin logs in & approves business (tests SELECT ... FOR UPDATE on Neon)
    admin_c = app.test_client()
    admin_email = os.environ.get("ADMIN_EMAIL", "admin@aau.edu.et")
    admin_pw = os.environ.get("ADMIN_PASSWORD", "AdminPass123!")
    r = admin_c.post(
        "/api/v1/auth/login",
        json={"email": admin_email, "password": admin_pw},
        headers={"X-CSRF-Token": csrf(admin_c)},
    )
    assert r.status_code == 200, r.get_json()
    r = admin_c.post(f"/api/v1/admin/businesses/{biz_id}/approve", headers={"X-CSRF-Token": csrf(admin_c)})
    assert r.status_code == 200, r.get_json()

    # 3. Owner creates & updates listing
    r = owner_c.post(
        "/api/v1/owner/listings",
        json={"listing_type": "service", "name": f"Neon Service {tag}", "price": 120.0, "accepts_bookings": True},
        headers={"X-CSRF-Token": csrf(owner_c)},
    )
    assert r.status_code == 201, r.get_json()
    listing_id = r.get_json()["id"]

    r = owner_c.patch(
        f"/api/v1/owner/listings/{listing_id}",
        json={"price": 140.0},
        headers={"X-CSRF-Token": csrf(owner_c)},
    )
    assert r.status_code == 200 and r.get_json()["price"] == 140.0

    # 4. Student registers, searches (ILIKE), books, reviews
    stu_c = app.test_client()
    r = stu_c.post(
        "/api/v1/auth/register",
        json={"full_name": "Neon Student", "email": student_email, "password": "Password1", "role": "student"},
        headers={"X-CSRF-Token": csrf(stu_c)},
    )
    assert r.status_code == 201, r.get_json()
    student_id = r.get_json()["id"]

    search_res = stu_c.get(f"/api/v1/businesses?q=Neon+Cafe+{tag}").get_json()
    assert search_res["total"] == 1

    pref = (eat_today() + timedelta(days=2)).isoformat()
    r = stu_c.post(
        "/api/v1/bookings",
        json={"listing_id": listing_id, "preferred_date": pref, "details": "Neon test"},
        headers={"X-CSRF-Token": csrf(stu_c)},
    )
    assert r.status_code == 201, r.get_json()
    booking_id = r.get_json()["id"]

    r = stu_c.post(
        f"/api/v1/businesses/{biz_id}/reviews",
        json={"rating": 5, "comment": "Persisted in Neon!"},
        headers={"X-CSRF-Token": csrf(stu_c)},
    )
    assert r.status_code == 201, r.get_json()

    # 5. Verify persistence in a brand-new app instance, then clean up test rows
    app2 = create_app("development")
    with app2.app_context():
        biz = db.session.get(Business, biz_id)
        assert biz is not None and biz.status.value == "approved"
        assert float(biz.rating_avg) == 5.0 and biz.rating_count == 1
        assert db.session.get(Booking, booking_id) is not None
        assert db.session.get(Listing, listing_id) is not None
        print("Persistence in fresh app context: PASSED")

        # Clean up temporary verification records so Neon stays clean
        Review.query.filter_by(business_id=biz_id).delete()
        Booking.query.filter_by(business_id=biz_id).delete()
        ActivityLog.query.filter_by(entity_type="business", entity_id=biz_id).delete()
        Notification.query.filter(Notification.user_id.in_([owner_id, student_id])).delete()
        Listing.query.filter_by(business_id=biz_id).delete()
        Business.query.filter_by(id=biz_id).delete()
        User.query.filter(User.id.in_([owner_id, student_id])).delete()
        db.session.commit()
        print("Temporary verification records cleaned up.")


if __name__ == "__main__":
    run_verification()
