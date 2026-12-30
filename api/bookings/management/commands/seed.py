import os
from datetime import datetime, time, timedelta

from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand, CommandError
from django.utils import timezone

from bookings.models import TimeSlot, Venue

DAYS = 14
TIMES = [time(12), time(13), time(18), time(19), time(20)]
CAPACITY = 20


class Command(BaseCommand):
    help = "Create a demo venue, two weeks of slots and a staff user. Safe to run again."

    def handle(self, *args, **options):
        password = os.environ.get("DEMO_STAFF_PASSWORD")
        if not password:
            raise CommandError("Set DEMO_STAFF_PASSWORD first (see .env.example).")

        venue, _ = Venue.objects.get_or_create(name="The Corner Table")

        today = timezone.localdate()
        created_slots = 0
        for day in range(DAYS):
            for start in TIMES:
                starts_at = datetime.combine(
                    today + timedelta(days=day), start, tzinfo=timezone.get_current_timezone()
                )
                _, created = TimeSlot.objects.get_or_create(
                    venue=venue, starts_at=starts_at, defaults={"capacity": CAPACITY}
                )
                created_slots += created

        User = get_user_model()
        if not User.objects.filter(username="staff").exists():
            User.objects.create_user("staff", password=password, is_staff=True)

        self.stdout.write(self.style.SUCCESS(f"Added {created_slots} slots. Staff user: staff"))
