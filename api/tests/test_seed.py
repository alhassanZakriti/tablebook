import pytest
from django.contrib.auth import get_user_model
from django.core.management import call_command

from bookings.models import TimeSlot


@pytest.mark.django_db
def test_seed_can_run_twice(monkeypatch):
    monkeypatch.setenv("DEMO_STAFF_PASSWORD", "test-only")

    call_command("seed")
    call_command("seed")

    assert TimeSlot.objects.count() == 14 * 5
    staff = get_user_model().objects.get(username="staff")
    assert staff.is_staff
    assert staff.check_password("test-only")
