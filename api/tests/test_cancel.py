import uuid
from datetime import timedelta

import pytest
from django.utils import timezone

from bookings import services
from bookings.models import Booking


@pytest.fixture
def booking(slot):
    return services.create_booking(
        slot_id=slot.pk, party_size=4, name="Ada", email="ada@example.com", phone="07700 900123"
    )


def test_cancelling_gives_the_spaces_back(client, slot, booking):
    response = client.post(f"/api/bookings/{booking.cancel_token}/cancel")

    assert response.status_code == 200
    assert response.json()["status"] == "cancelled"
    slot.refresh_from_db()
    assert slot.booked_covers == 0


def test_cancelling_twice_gives_the_spaces_back_once(client, slot, booking, details):
    client.post("/api/bookings", details)  # someone else's 2 covers must stay booked
    for _ in range(2):
        response = client.post(f"/api/bookings/{booking.cancel_token}/cancel")
        assert response.status_code == 200

    slot.refresh_from_db()
    assert slot.booked_covers == 2


def test_opening_the_link_does_not_cancel(client, booking):
    assert client.get(f"/api/bookings/{booking.cancel_token}").json()["status"] == "confirmed"
    assert client.get(f"/api/bookings/{booking.cancel_token}/cancel").status_code == 405

    booking.refresh_from_db()
    assert booking.status == Booking.Status.CONFIRMED


@pytest.mark.django_db
def test_unknown_token_is_not_found(client):
    token = uuid.uuid4()

    assert client.get(f"/api/bookings/{token}").status_code == 404
    assert client.post(f"/api/bookings/{token}/cancel").status_code == 404


def test_cannot_cancel_after_the_start_time(client, slot, booking):
    slot.starts_at = timezone.now() - timedelta(minutes=1)
    slot.save(update_fields=["starts_at"])

    assert client.post(f"/api/bookings/{booking.cancel_token}/cancel").status_code == 409


def test_cannot_cancel_a_no_show(client, booking):
    booking.status = Booking.Status.NO_SHOW
    booking.save()

    assert client.post(f"/api/bookings/{booking.cancel_token}/cancel").status_code == 409
