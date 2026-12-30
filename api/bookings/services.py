"""The booking rules. Every change to TimeSlot.booked_covers happens in this file."""

from django.conf import settings
from django.core.mail import send_mail
from django.db import transaction
from django.db.models import F
from django.utils import timezone

from .models import Booking, TimeSlot


class BookingError(Exception):
    """The request was valid, but the booking rules don't allow it."""


@transaction.atomic
def create_booking(*, slot_id, party_size, name, email, phone):
    # Lock the slot row until this transaction ends. A second booking for the same slot
    # waits here, then reads the total that already includes the first one.
    slot = TimeSlot.objects.select_for_update().get(pk=slot_id)

    if slot.starts_at <= timezone.now():
        raise BookingError("This time has already passed.")
    if party_size > slot.venue.max_party_size:
        raise BookingError(f"We can take up to {slot.venue.max_party_size} guests per booking.")
    if party_size > slot.spaces_left:
        raise BookingError("There aren't enough spaces left at this time.")

    booking = Booking.objects.create(
        slot=slot, party_size=party_size, name=name, email=email, phone=phone
    )
    # F() adds to the value in the database, not to our copy. Even without the lock,
    # both bookings would be counted and the check constraint would reject the second.
    TimeSlot.objects.filter(pk=slot.pk).update(booked_covers=F("booked_covers") + party_size)

    # Email only after the commit, so nobody is told about a booking that was rolled back.
    # robust=True logs an email failure instead of failing a booking that is already saved.
    transaction.on_commit(lambda: send_confirmation(booking), robust=True)
    return booking


@transaction.atomic
def cancel_booking(token):
    # Lock the booking so that two cancel requests can't both give the spaces back.
    booking = Booking.objects.select_for_update().get(cancel_token=token)

    if booking.status == Booking.Status.CANCELLED:
        return booking  # Clicking cancel twice is fine.
    if booking.status == Booking.Status.NO_SHOW or booking.slot.starts_at <= timezone.now():
        raise BookingError("This booking can no longer be cancelled.")

    booking.status = Booking.Status.CANCELLED
    booking.save(update_fields=["status"])
    TimeSlot.objects.filter(pk=booking.slot_id).update(
        booked_covers=F("booked_covers") - booking.party_size
    )
    return booking


def send_confirmation(booking):
    starts_at = timezone.localtime(booking.slot.starts_at)
    send_mail(
        subject=f"Your booking at {booking.slot.venue.name}",
        message=(
            f"Hi {booking.name},\n\n"
            f"Your table for {booking.party_size} is booked for "
            f"{starts_at:%A %d %B %Y at %H:%M}.\n\n"
            f"Need to cancel? {settings.WEB_URL}/cancel/{booking.cancel_token}\n"
        ),
        from_email=None,  # uses DEFAULT_FROM_EMAIL
        recipient_list=[booking.email],
    )
