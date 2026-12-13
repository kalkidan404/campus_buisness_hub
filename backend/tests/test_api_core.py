from datetime import timedelta
from io import BytesIO
from PIL import Image

from app.models import Category
from app.utils.datetime_utils import eat_today
from tests.conftest import api_post


def _make_png_bytes():
    img = Image.new("RGB", (100, 100), color=(85, 88, 67))
    buf = BytesIO()
    img.save(buf, format="PNG")
    buf.seek(0)
    return buf


def test_health_and_categories(client):
    res = client.get("/api/v1/health")
    assert res.status_code == 200
    assert res.get_json() == {"status": "ok"}

    cats = client.get("/api/v1/categories")
    assert cats.status_code == 200
    assert len(cats.get_json()) == 6


def test_csrf_enforced_and_auth_flow(client):
    # Missing CSRF -> 403 CSRF_FAILED
    r = client.post("/api/v1/auth/register", json={"email": "a@a.com"})
    assert r.status_code == 403
    assert r.get_json()["error"]["code"] == "CSRF_FAILED"

    # Admin self-registration blocked (BR-13)
    r = api_post(
        client,
        "/api/v1/auth/register",
        {
            "full_name": "Bad Admin",
            "email": "bad@aau.edu.et",
            "password": "Password1",
            "role": "admin",
        },
    )
    assert r.status_code == 422

    # Register student
    r = api_post(
        client,
        "/api/v1/auth/register",
        {
            "full_name": "Selam Tadesse",
            "email": "selam@aau.edu.et",
            "password": "Password1",
            "phone": "+251911223344",
            "role": "student",
        },
    )
    assert r.status_code == 201
    assert r.get_json()["role"] == "student"

    # Logout & invalid login generic error
    assert api_post(client, "/api/v1/auth/logout").status_code == 204
    bad_login = api_post(
        client,
        "/api/v1/auth/login",
        {"email": "selam@aau.edu.et", "password": "WrongPassword1"},
    )
    assert bad_login.status_code == 401
    assert bad_login.get_json()["error"]["code"] == "INVALID_CREDENTIALS"


def test_end_to_end_business_listing_booking_review_admin(client, app):
    # 1. Register owner
    r = api_post(
        client,
        "/api/v1/auth/register",
        {
            "full_name": "Kebe Owner",
            "email": "kebe@aau.edu.et",
            "password": "Password1",
            "role": "owner",
        },
    )
    assert r.status_code == 201

    with app.app_context():
        cat_id = Category.query.first().id

    # 2. Owner registers business (multipart)
    r = api_post(
        client,
        "/api/v1/owner/business",
        data={
            "name": "Kebe Coffee",
            "category_id": str(cat_id),
            "description": "Fresh roasted Ethiopian coffee right near 4 Kilo gate.",
            "location_description": "Opposite 4 Kilo Main Gate",
            "contact_phone": "+251911000001",
            "logo": (_make_png_bytes(), "logo.png"),
        },
        content_type="multipart/form-data",
    )
    assert r.status_code == 201
    biz_id = r.get_json()["id"]
    assert r.get_json()["status"] == "pending"

    # Owner can see own pending business, but public visitor cannot
    assert client.get(f"/api/v1/businesses/{biz_id}").status_code == 200
    anon = app.test_client()
    assert anon.get(f"/api/v1/businesses/{biz_id}").status_code == 404
    assert anon.get("/api/v1/businesses").get_json()["total"] == 0

    # Owner cannot create listing before approval
    r = api_post(
        client,
        "/api/v1/owner/listings",
        {"listing_type": "service", "name": "Coffee Tasting", "accepts_bookings": True},
    )
    assert r.status_code == 403
    assert r.get_json()["error"]["code"] == "BUSINESS_NOT_APPROVED"

    # 3. Admin logs in and approves
    api_post(client, "/api/v1/auth/logout")
    r = api_post(
        client,
        "/api/v1/auth/login",
        {"email": "admin@aau.edu.et", "password": "AdminPass123!"},
    )
    assert r.status_code == 200
    assert api_post(client, f"/api/v1/admin/businesses/{biz_id}/approve").status_code == 200

    # 4. Owner logs back in and creates a bookable service
    api_post(client, "/api/v1/auth/logout")
    api_post(client, "/api/v1/auth/login", {"email": "kebe@aau.edu.et", "password": "Password1"})
    r = api_post(
        client,
        "/api/v1/owner/listings",
        {
            "listing_type": "service",
            "name": "Group Study Table",
            "price": 150.0,
            "price_note": "per hour",
            "accepts_bookings": True,
        },
    )
    assert r.status_code == 201
    listing_id = r.get_json()["id"]

    # 5. Student registers, books, reviews
    api_post(client, "/api/v1/auth/logout")
    api_post(
        client,
        "/api/v1/auth/register",
        {
            "full_name": "Dawit Bekele",
            "email": "dawit@aau.edu.et",
            "password": "Password1",
            "phone": "+251922334455",
            "role": "student",
        },
    )

    pref = (eat_today() + timedelta(days=2)).isoformat()
    r = api_post(
        client,
        "/api/v1/bookings",
        {"listing_id": listing_id, "preferred_date": pref, "details": "3 people at 2pm"},
    )
    assert r.status_code == 201
    booking_id = r.get_json()["id"]

    # Duplicate pending booking -> 409 DUPLICATE_BOOKING
    dup = api_post(
        client,
        "/api/v1/bookings",
        {"listing_id": listing_id, "preferred_date": pref},
    )
    assert dup.status_code == 409
    assert dup.get_json()["error"]["code"] == "DUPLICATE_BOOKING"

    # Student reviews business
    rev = api_post(
        client,
        f"/api/v1/businesses/{biz_id}/reviews",
        {"rating": 5, "comment": "Great coffee and quiet Wi-Fi!"},
    )
    assert rev.status_code == 201
    biz_detail = client.get(f"/api/v1/businesses/{biz_id}").get_json()
    assert biz_detail["rating_avg"] == 5.0
    assert biz_detail["rating_count"] == 1

    # Owner accepts booking and sees student phone
    api_post(client, "/api/v1/auth/logout")
    api_post(client, "/api/v1/auth/login", {"email": "kebe@aau.edu.et", "password": "Password1"})
    owner_bookings = client.get("/api/v1/owner/bookings").get_json()["items"]
    assert owner_bookings[0]["student"]["phone"] == "+251922334455"
    acc = api_post(client, f"/api/v1/owner/bookings/{booking_id}/accept")
    assert acc.status_code == 200
    assert acc.get_json()["status"] == "accepted"
