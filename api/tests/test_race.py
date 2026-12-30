"""Requests that arrive at the same moment, on real threads with real transactions."""

from concurrent.futures import ThreadPoolExecutor
from threading import Barrier

import pytest
from django.db import connection
from rest_framework.test import APIClient

from bookings.models import Booking

GUESTS = 8

# Normally pytest-django wraps each test in one transaction that is rolled back. Threads have
# their own connections and couldn't see that data, so these tests commit for real.
pytestmark = pytest.mark.django_db(transaction=True)


def post_at_once(url, body=None):
    """Send the same POST from several threads together and return the status codes."""
    barrier = Barrier(GUESTS)

    def send(_):
        try:
            connection.ensure_connection()
            barrier.wait(timeout=10)  # hold every thread until all of them are ready
            return APIClient().post(url, body).status_code
        finally:
            connection.close()  # each thread opened its own connection

    with ThreadPoolExecutor(max_workers=GUESTS) as pool:
        return list(pool.map(send, range(GUESTS)))


def test_simultaneous_bookings_never_overbook(slot, details):
    # 8 guests each want 2 of the 10 places, so exactly 5 can succeed.
    results = post_at_once("/api/bookings", details)

    assert sorted(results) == [201] * 5 + [409] * 3
    slot.refresh_from_db()
    assert slot.booked_covers == 10
    assert Booking.objects.count() == 5


def test_simultaneous_cancels_give_the_spaces_back_once(client, slot, details):
    client.post("/api/bookings", details)
    token = Booking.objects.get().cancel_token
    client.post("/api/bookings", details | {"party_size": 6})

    results = post_at_once(f"/api/bookings/{token}/cancel")

    assert results == [200] * GUESTS
    slot.refresh_from_db()
    assert slot.booked_covers == 6
