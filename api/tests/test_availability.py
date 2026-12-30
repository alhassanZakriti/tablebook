from datetime import UTC, datetime, timedelta

import pytest
from django.utils import timezone

from bookings.models import TimeSlot


def test_lists_slots_with_spaces_left(client, slot):
    slot.booked_covers = 4
    slot.save()

    response = client.get("/api/slots", {"date": timezone.localdate(slot.starts_at)})

    assert response.status_code == 200
    [result] = response.json()
    assert result["id"] == slot.pk
    assert result["spaces_left"] == 6


def test_other_days_are_not_listed(client, slot):
    other_day = timezone.localdate(slot.starts_at) + timedelta(days=1)

    assert client.get("/api/slots", {"date": other_day}).json() == []


def test_past_slots_are_not_listed(client, slot):
    slot.starts_at = timezone.now() - timedelta(minutes=1)
    slot.save()

    response = client.get("/api/slots", {"date": timezone.localdate(slot.starts_at)})

    assert response.json() == []


def test_date_means_the_venues_local_date(client, slot):
    # 23:30 UTC in July is 00:30 the next day in London (summer time).
    late = datetime(timezone.now().year + 1, 7, 1, 23, 30, tzinfo=UTC)
    TimeSlot.objects.create(venue=slot.venue, starts_at=late, capacity=10)

    assert client.get("/api/slots", {"date": f"{late.year}-07-01"}).json() == []
    assert len(client.get("/api/slots", {"date": f"{late.year}-07-02"}).json()) == 1


@pytest.mark.parametrize("query", [{}, {"date": "tomorrow"}])
def test_date_is_required_and_must_be_valid(client, query):
    assert client.get("/api/slots", query).status_code == 400
