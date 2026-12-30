import uuid

from django.core.validators import MinValueValidator, RegexValidator
from django.db import models
from django.db.models import F, Q


class Venue(models.Model):
    name = models.CharField(max_length=100)
    max_party_size = models.PositiveSmallIntegerField(default=8)

    def __str__(self):
        return self.name


class TimeSlot(models.Model):
    venue = models.ForeignKey(Venue, on_delete=models.CASCADE, related_name="slots")
    starts_at = models.DateTimeField()
    capacity = models.PositiveSmallIntegerField(help_text="Most guests this slot can take.")
    # A running total, so the database itself can compare it with capacity (see Meta).
    # Only bookings/services.py changes it.
    booked_covers = models.PositiveSmallIntegerField(default=0)

    class Meta:
        ordering = ["starts_at"]
        constraints = [
            models.UniqueConstraint(fields=["venue", "starts_at"], name="one_slot_per_time"),
            models.CheckConstraint(
                condition=Q(booked_covers__lte=F("capacity")), name="slot_not_overbooked"
            ),
        ]

    def __str__(self):
        return f"{self.venue} at {self.starts_at:%Y-%m-%d %H:%M}"

    @property
    def spaces_left(self):
        return self.capacity - self.booked_covers


class Booking(models.Model):
    class Status(models.TextChoices):
        CONFIRMED = "confirmed"
        CANCELLED = "cancelled"
        NO_SHOW = "no_show"

    # PROTECT: a slot that has bookings can't be deleted by accident.
    slot = models.ForeignKey(TimeSlot, on_delete=models.PROTECT, related_name="bookings")
    party_size = models.PositiveSmallIntegerField(validators=[MinValueValidator(1)])
    name = models.CharField(max_length=100)
    email = models.EmailField()
    phone = models.CharField(
        max_length=30,
        validators=[RegexValidator(r"^[0-9+() -]{7,30}$", "Enter a valid phone number.")],
    )
    status = models.CharField(max_length=10, choices=Status, default=Status.CONFIRMED)
    # Whoever has this token can view and cancel the booking, so it must be unguessable.
    # The numeric id is not: it would let anyone cancel booking 1, 2, 3...
    cancel_token = models.UUIDField(default=uuid.uuid4, unique=True, editable=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["created_at"]
        constraints = [
            models.CheckConstraint(condition=Q(party_size__gte=1), name="party_size_at_least_one"),
        ]

    def __str__(self):
        return f"{self.name}, party of {self.party_size}"
