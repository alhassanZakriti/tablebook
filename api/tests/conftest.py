from datetime import timedelta

import pytest
from django.utils import timezone
from rest_framework.test import APIClient

from bookings.models import TimeSlot, Venue


@pytest.fixture
def client():
    return APIClient()


@pytest.fixture
def slot(db):
    """A slot tomorrow with room for 10 guests."""
    venue = Venue.objects.create(name="Test Venue", max_party_size=6)
    return TimeSlot.objects.create(
        venue=venue, starts_at=timezone.now() + timedelta(days=1), capacity=10
    )


@pytest.fixture
def details(slot):
    """A valid request body for POST /api/bookings."""
    return {
        "slot": slot.pk,
        "party_size": 2,
        "name": "Ada Guest",
        "email": "ada@example.com",
        "phone": "+44 7700 900123",
    }
