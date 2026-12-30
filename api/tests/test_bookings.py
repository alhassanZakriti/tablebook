from datetime import timedelta
from unittest.mock import patch

import pytest
from django.db import IntegrityError
from django.utils import timezone

from bookings.models import Booking, TimeSlot


def test_guest_can_book(client, slot, details):
    response = client.post("/api/bookings", details)

    assert response.status_code == 201
    assert response.json()["status"] == "confirmed"
    slot.refresh_from_db()
    assert slot.booked_covers == 2


def test_guest_can_open_the_new_booking_with_the_returned_token(client, details):
    token = client.post("/api/bookings", details).json()["token"]

    response = client.get(f"/api/bookings/{token}")

    assert response.status_code == 200
    assert response.json()["name"] == "Ada Guest"
    # The link may be forwarded, so it must not show contact details.
    assert "ada@example.com" not in response.content.decode()


def test_can_fill_a_slot_exactly_but_not_beyond(client, slot, details):
    slot.booked_covers = 8
    slot.save()

    assert client.post("/api/bookings", details).status_code == 201  # 10 of 10
    response = client.post("/api/bookings", details | {"party_size": 1})

    assert response.status_code == 409
    assert "enough spaces" in response.json()["detail"]
    slot.refresh_from_db()
    assert slot.booked_covers == 10
    assert Booking.objects.count() == 1


def test_party_over_the_venue_limit_is_rejected(client, details):
    assert client.post("/api/bookings", details | {"party_size": 7}).status_code == 409


def test_past_slot_cannot_be_booked(client, slot, details):
    slot.starts_at = timezone.now() - timedelta(minutes=1)
    slot.save()

    assert client.post("/api/bookings", details).status_code == 409


@pytest.mark.parametrize(
    ("field", "value"),
    [
        ("party_size", 0),
        ("party_size", -2),
        ("name", ""),
        ("email", "not-an-email"),
        ("phone", "call me"),
        ("slot", 999_999),
    ],
)
def test_invalid_input_is_rejected(client, details, field, value):
    response = client.post("/api/bookings", details | {field: value})

    assert response.status_code == 400
    assert field in response.json()


def test_confirmation_email_has_the_cancel_link(
    client, details, mailoutbox, settings, django_capture_on_commit_callbacks
):
    # Tests run in a transaction that never commits, so run the on_commit callbacks by hand.
    with django_capture_on_commit_callbacks(execute=True):
        client.post("/api/bookings", details)

    [email] = mailoutbox
    assert email.to == ["ada@example.com"]
    assert f"{settings.WEB_URL}/cancel/{Booking.objects.get().cancel_token}" in email.body


def test_booking_survives_an_email_failure(client, details, django_capture_on_commit_callbacks):
    with patch("bookings.services.send_mail", side_effect=OSError("mail server down")):
        with django_capture_on_commit_callbacks(execute=True):
            response = client.post("/api/bookings", details)

    assert response.status_code == 201
    assert Booking.objects.count() == 1


def test_database_refuses_to_overbook(slot):
    # Bypasses services.py on purpose: the constraint must hold even if the code is wrong.
    with pytest.raises(IntegrityError, match="slot_not_overbooked"):
        TimeSlot.objects.filter(pk=slot.pk).update(booked_covers=11)
