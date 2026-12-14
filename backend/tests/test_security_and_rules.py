from datetime import timedelta
from io import BytesIO
from PIL import Image

from app.models import Category
from app.utils.datetime_utils import eat_today
from tests.conftest import api_delete, api_patch, api_post, get_csrf


def _png_bytes():
    img = Image.new("RGB", (80, 80), color=(85, 88, 67))
    buf = BytesIO()
    img.save(buf, format="PNG")
    buf.seek(0)
    return buf


def _register(client, name, email, role="student", phone="+251911000111"):
    r = api_post(
        client,
        "/api/v1/auth/register",
        {"full_name": name, "email": email, "password": "Password1", "role": role, "phone": phone},
    )
    assert r.status_code == 201
    return r.get_json()


def _login(client, email, password="Password1"):
    return api_post(client, "/api/v1/auth/login", {"email": email, "password": password})


def _logout(client):
    return api_post(client, "/api/v1/auth/logout")


def test_role_matrix_and_session_deactivation(client, app):
    # Visitor cannot access protected endpoints
    assert client.get("/api/v1/bookings").status_code == 401
    assert client.get("/api/v1/owner/business").status_code == 401
    assert client.get("/api/v1/admin/dashboard").status_code == 401

    # Register student
    student = _register(client, "Student One", "s1@aau.edu.et", "student")
    assert client.get("/api/v1/owner/business").status_code == 403
    assert client.get("/api/v1/admin/dashboard").status_code == 403

    # Update profile & password (EP-06, EP-07)
    r = api_patch(client, "/api/v1/users/me", {"full_name": "Student Updated", "telegram_handle": "@student_one"})
    assert r.status_code == 200
    assert r.get_json()["telegram_handle"] == "student_one"

    bad_pw = api_post(
        client, "/api/v1/users/me/password", {"current_password": "Wrong123", "new_password": "NewPassword1"}
    )
    assert bad_pw.status_code == 422
    assert "current_password" in bad_pw.get_json()["error"]["fields"]

    good_pw = api_post(
        client, "/api/v1/users/me/password", {"current_password": "Password1", "new_password": "NewPassword1"}
    )
    assert good_pw.status_code == 204

    # Admin deactivates student -> existing session rejected & login returns 403 ACCOUNT_DEACTIVATED
    admin_client = app.test_client()
    assert _login(admin_client, "admin@aau.edu.et", "AdminPass123!").status_code == 200

    # Admin cannot deactivate self (422)
    me_admin = admin_client.get("/api/v1/auth/me").get_json()
    assert api_patch(admin_client, f"/api/v1/admin/users/{me_admin['id']}", {"is_active": False}).status_code == 422

    # INC-003: admin notifications returns empty list
    assert admin_client.get("/api/v1/notifications").get_json()["items"] == []

    # Deactivate student
    assert api_patch(admin_client, f"/api/v1/admin/users/{student['id']}", {"is_active": False}).status_code == 200
    assert client.get("/api/v1/auth/me").status_code == 401

    login_deactivated = _login(client, "s1@aau.edu.et", "NewPassword1")
    assert login_deactivated.status_code == 403
    assert login_deactivated.get_json()["error"]["code"] == "ACCOUNT_DEACTIVATED"


def test_upload_validation_and_gallery_reorder(client, app):
    _register(client, "Owner Upload", "owner_up@aau.edu.et", "owner")
    with app.app_context():
        cat_id = Category.query.first().id

    # Invalid file type (spoofed .png with text content) -> 415 UNSUPPORTED_MEDIA
    r = api_post(
        client,
        "/api/v1/owner/business",
        data={
            "name": "Upload Biz",
            "category_id": str(cat_id),
            "description": "Valid description with at least twenty characters.",
            "location_description": "4 Kilo Gate",
            "contact_phone": "+251911223344",
            "logo": (BytesIO(b"not a real png"), "fake.png"),
        },
        content_type="multipart/form-data",
    )
    assert r.status_code == 415
    assert r.get_json()["error"]["code"] == "UNSUPPORTED_MEDIA"

    # Valid business creation
    r = api_post(
        client,
        "/api/v1/owner/business",
        data={
            "name": "Upload Biz",
            "category_id": str(cat_id),
            "description": "Valid description with at least twenty characters.",
            "location_description": "4 Kilo Gate",
            "contact_phone": "+251911223344",
        },
        content_type="multipart/form-data",
    )
    assert r.status_code == 201

    # Add 2 gallery images and reorder (EP-21, EP-23)
    img1 = api_post(
        client,
        "/api/v1/owner/business/images",
        data={"file": (_png_bytes(), "a.png"), "alt_text": "First"},
        content_type="multipart/form-data",
    ).get_json()
    img2 = api_post(
        client,
        "/api/v1/owner/business/images",
        data={"file": (_png_bytes(), "b.png"), "alt_text": "Second"},
        content_type="multipart/form-data",
    ).get_json()

    csrf = get_csrf(client)
    reordered = client.put(
        "/api/v1/owner/business/images/order",
        json={"image_ids": [img2["id"], img1["id"]]},
        headers={"X-CSRF-Token": csrf},
    )
    assert reordered.status_code == 200
    assert [x["id"] for x in reordered.get_json()] == [img2["id"], img1["id"]]


def test_booking_dt01_inc005_and_review_moderation_lifecycle(client, app):
    # Setup owner + business + admin reject -> resubmit -> approve
    owner_client = app.test_client()
    _register(owner_client, "Biz Owner", "owner2@aau.edu.et", "owner")
    with app.app_context():
        cat_id = Category.query.first().id

    biz = api_post(
        owner_client,
        "/api/v1/owner/business",
        data={
            "name": "Campus Print",
            "category_id": str(cat_id),
            "description": "Fast printing and binding near 4 Kilo library.",
            "location_description": "4 Kilo Library Road",
            "contact_telegram": "campusprint",
        },
        content_type="multipart/form-data",
    ).get_json()

    admin_client = app.test_client()
    _login(admin_client, "admin@aau.edu.et", "AdminPass123!")

    # Reject then resubmit then approve
    rej = api_post(admin_client, f"/api/v1/admin/businesses/{biz['id']}/reject", {"reason": "Add hours"})
    assert rej.status_code == 200
    assert api_post(owner_client, "/api/v1/owner/business/resubmit").status_code == 200
    assert api_post(admin_client, f"/api/v1/admin/businesses/{biz['id']}/approve").status_code == 200

    # Create product (not bookable) and service (bookable)
    prod = api_post(
        owner_client,
        "/api/v1/owner/listings",
        {"listing_type": "product", "name": "Notebook", "price": 80},
    ).get_json()
    svc = api_post(
        owner_client,
        "/api/v1/owner/listings",
        {"listing_type": "service", "name": "Thesis Binding", "price": 200, "accepts_bookings": True},
    ).get_json()

    # Student 1 & Student 2
    s1 = app.test_client()
    _register(s1, "Abebe Kebede", "abebe@aau.edu.et", "student")
    s2 = app.test_client()
    _register(s2, "Makeda Tessema", "makeda@aau.edu.et", "student")

    today = eat_today()
    # DT-01: product -> 422 NOT_BOOKABLE
    r = api_post(s1, "/api/v1/bookings", {"listing_id": prod["id"], "preferred_date": today.isoformat()})
    assert r.status_code == 422
    assert r.get_json()["error"]["code"] == "NOT_BOOKABLE"

    # DT-01: past date -> 422 VALIDATION_ERROR
    r = api_post(
        s1,
        "/api/v1/bookings",
        {"listing_id": svc["id"], "preferred_date": (today - timedelta(days=1)).isoformat()},
    )
    assert r.status_code == 422
    assert "preferred_date" in r.get_json()["error"]["fields"]

    # Valid booking
    bk = api_post(
        s1,
        "/api/v1/bookings",
        {"listing_id": svc["id"], "preferred_date": (today + timedelta(days=1)).isoformat()},
    ).get_json()

    # Admin suspends business -> INC-005 blocks owner accept with 403 BUSINESS_NOT_APPROVED, student can cancel
    assert api_post(
        admin_client, f"/api/v1/admin/businesses/{biz['id']}/suspend", {"reason": "Policy check"}
    ).status_code == 200
    acc_suspended = api_post(owner_client, f"/api/v1/owner/bookings/{bk['id']}/accept")
    assert acc_suspended.status_code == 403
    assert acc_suspended.get_json()["error"]["code"] == "BUSINESS_NOT_APPROVED"

    assert api_post(s1, f"/api/v1/bookings/{bk['id']}/cancel").status_code == 200

    # Reinstate business
    assert api_post(admin_client, f"/api/v1/admin/businesses/{biz['id']}/reinstate").status_code == 200

    # Reviews & moderation (DT-04, DT-05, INC-015)
    rev = api_post(s1, f"/api/v1/businesses/{biz['id']}/reviews", {"rating": 4, "comment": "Good"}).get_json()
    # Cannot report own review -> 403 CANNOT_REPORT_OWN
    own_rep = api_post(s1, f"/api/v1/reviews/{rev['id']}/report", {"reason": "spam"})
    assert own_rep.status_code == 403
    assert own_rep.get_json()["error"]["code"] == "CANNOT_REPORT_OWN"

    # Student 2 reports review -> admin upholds -> review hidden & rating recomputed -> INC-015 edit returns 404
    rep = api_post(s2, f"/api/v1/reviews/{rev['id']}/report", {"reason": "offensive"}).get_json()
    assert api_post(admin_client, f"/api/v1/admin/review-reports/{rep['id']}/uphold").status_code == 200

    assert s1.get(f"/api/v1/businesses/{biz['id']}").get_json()["rating_count"] == 0
    assert api_patch(s1, f"/api/v1/reviews/{rev['id']}", {"rating": 5}).status_code == 404

    # Restore review -> rating recomputed
    assert api_post(admin_client, f"/api/v1/admin/reviews/{rev['id']}/restore").status_code == 200
    assert s1.get(f"/api/v1/businesses/{biz['id']}").get_json()["rating_count"] == 1

    # Category in use cannot be deleted (409 CATEGORY_IN_USE), unused category can be deleted (204)
    assert api_delete(admin_client, f"/api/v1/admin/categories/{cat_id}").status_code == 409
    new_cat = api_post(admin_client, "/api/v1/admin/categories", {"name": "Temp Cat", "sort_order": 9}).get_json()
    assert api_delete(admin_client, f"/api/v1/admin/categories/{new_cat['id']}").status_code == 204


def test_security_headers_oversized_upload_and_rate_limit(client, app):
    # Security headers
    health = client.get("/api/v1/health")
    assert health.headers.get("X-Content-Type-Options") == "nosniff"
    assert health.headers.get("X-Frame-Options") == "DENY"
    assert "default-src 'self'" in (health.headers.get("Content-Security-Policy") or "")

    # Oversized upload (> 5 MB) -> 413 FILE_TOO_LARGE
    _register(client, "Big Upload Owner", "bigup@aau.edu.et", "owner")
    with app.app_context():
        cat_id = Category.query.first().id

    big_bytes = BytesIO(b"\x89PNG\r\n\x1a\n" + b"0" * (5 * 1024 * 1024 + 64))
    r = api_post(
        client,
        "/api/v1/owner/business",
        data={
            "name": "Big Biz",
            "category_id": str(cat_id),
            "description": "Valid description with at least twenty characters.",
            "location_description": "4 Kilo Gate",
            "contact_phone": "+251911223344",
            "logo": (big_bytes, "big.png"),
        },
        content_type="multipart/form-data",
    )
    assert r.status_code == 413
    assert r.get_json()["error"]["code"] == "FILE_TOO_LARGE"

    # Rate limit on /auth/register (5/min/IP)
    from app.extensions import limiter

    limiter.enabled = True
    try:
        rl_client = app.test_client()
        for i in range(6):
            resp = api_post(
                rl_client,
                "/api/v1/auth/register",
                {
                    "full_name": f"Rate User {i}",
                    "email": f"rl_{i}@aau.edu.et",
                    "password": "Password1",
                    "role": "student",
                },
            )
        assert resp.status_code == 429
        assert resp.get_json()["error"]["code"] == "RATE_LIMITED"
    finally:
        limiter.enabled = False
