from rest_framework import serializers

from .models import Booking, TimeSlot, Venue


class VenueSerializer(serializers.ModelSerializer):
    class Meta:
        model = Venue
        fields = ["name", "max_party_size"]


class SlotQuerySerializer(serializers.Serializer):
    """Validates the ?date=YYYY-MM-DD query parameter."""

    date = serializers.DateField()


class TimeSlotSerializer(serializers.ModelSerializer):
    class Meta:
        model = TimeSlot
        fields = ["id", "starts_at", "spaces_left"]


class BookingCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Booking
        fields = ["slot", "party_size", "name", "email", "phone"]


class BookingSerializer(serializers.ModelSerializer):
    """What anyone holding the booking's link can see, so no email address or phone number."""

    starts_at = serializers.DateTimeField(source="slot.starts_at")

    class Meta:
        model = Booking
        fields = ["name", "party_size", "starts_at", "status"]
