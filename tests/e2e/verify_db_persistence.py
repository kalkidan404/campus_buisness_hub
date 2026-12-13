import os
import sys

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "../../backend")))

from dotenv import load_dotenv

load_dotenv(os.path.join(os.path.dirname(__file__), "../../backend/.env"))

from app import create_app
from app.models import (
    ActivityLog,
    Booking,
    Business,
    BusinessImage,
    Category,
    Listing,
    Notification,
    Review,
    ReviewReport,
    User,
)

app = create_app("development")
with app.app_context():
    users = User.query.count()
    cats = Category.query.count()
    businesses = Business.query.count()
    images = BusinessImage.query.count()
    listings = Listing.query.count()
    bookings = Booking.query.count()
    reviews = Review.query.count()
    reports = ReviewReport.query.count()
    notifs = Notification.query.count()
    logs = ActivityLog.query.count()

    print(
        f"DB Persistence Counts -> users={users}, categories={cats}, businesses={businesses}, "
        f"business_images={images}, listings={listings}, bookings={bookings}, "
        f"reviews={reviews}, reports={reports}, notifications={notifs}, activity_logs={logs}"
    )

    assert users >= 5, "Expected seeded admin + E2E owners and students"
    assert cats >= 6, "Expected 6 seeded categories"
    assert businesses >= 2, "Expected E2E businesses"
    assert images >= 2, "Expected E2E gallery images"
    assert listings >= 2, "Expected E2E listings"
    assert bookings >= 2, "Expected E2E bookings"
    assert reviews >= 1, "Expected E2E review"
    assert reports >= 1, "Expected E2E review report"
    assert notifs >= 2, "Expected E2E notifications"
    assert logs >= 4, "Expected E2E activity logs"
    print("DB persistence verification PASSED.")
