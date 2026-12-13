import os
import click
from decimal import Decimal, ROUND_HALF_UP
from sqlalchemy import func
from werkzeug.security import generate_password_hash

from app.extensions import db
from app.models import Business, Category, Review, ReviewStatus, User, UserRole

SEED_CATEGORIES = [
    ("Food and beverages", 1),
    ("Clothing and fashion", 2),
    ("Beauty services", 3),
    ("Tutoring and academic support", 4),
    ("Digital services", 5),
    ("Other", 6),
]


def seed_database():
    admin_email = os.environ.get("ADMIN_EMAIL", "admin@aau.edu.et").strip().lower()
    admin_password = os.environ.get("ADMIN_PASSWORD", "AdminPass123!")
    admin_name = os.environ.get("ADMIN_NAME", "Campus Hub Admin").strip()

    existing_admin = User.query.filter(func.lower(User.email) == admin_email).first()
    if not existing_admin:
        admin = User(
            full_name=admin_name,
            email=admin_email,
            password_hash=generate_password_hash(admin_password),
            role=UserRole.ADMIN.value,
            is_active=True,
        )
        db.session.add(admin)

    for name, sort_order in SEED_CATEGORIES:
        cat = Category.query.filter(func.lower(Category.name) == name.lower()).first()
        if not cat:
            db.session.add(Category(name=name, sort_order=sort_order, is_active=True))

    db.session.commit()


def recompute_all_ratings() -> list[tuple[int, str, object, int]]:
    diffs = []
    businesses = Business.query.all()
    for biz in businesses:
        row = (
            db.session.query(func.count(Review.id), func.avg(Review.rating))
            .filter(Review.business_id == biz.id, Review.status == ReviewStatus.VISIBLE.value)
            .first()
        )
        cnt = int(row[0] or 0)
        avg = (
            Decimal(str(row[1])).quantize(Decimal("0.1"), rounding=ROUND_HALF_UP)
            if cnt and row[1] is not None
            else None
        )
        if biz.rating_count != cnt or biz.rating_avg != avg:
            diffs.append((biz.id, biz.name, avg, cnt))
            biz.rating_count = cnt
            biz.rating_avg = avg
    db.session.commit()
    return diffs


def register_cli_commands(app):
    @app.cli.command("seed")
    def seed_command():
        """Idempotent seed for admin account and six default categories."""
        seed_database()
        click.echo("Seed completed: admin and categories verified.")

    @app.cli.command("recompute-ratings")
    def recompute_ratings_command():
        """Recompute rating_avg and rating_count from visible reviews."""
        diffs = recompute_all_ratings()
        if not diffs:
            click.echo("No rating differences found.")
        else:
            for biz_id, name, avg, cnt in diffs:
                click.echo(f"Updated business {biz_id} ({name}): avg={avg}, count={cnt}")
