from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import status
from rest_framework.decorators import api_view
from rest_framework.response import Response

from . import services
from .models import Booking, TimeSlot, Venue
from .serializers import (
    BookingCreateSerializer,
    BookingSerializer,
    SlotQuerySerializer,
    TimeSlotSerializer,
    VenueSerializer,
)


def conflict(error):
    return Response({"detail": str(error)}, status=status.HTTP_409_CONFLICT)


@api_view(["GET"])
def venue_detail(request):
    """The venue. There is only one, so it needs no id."""
    return Response(VenueSerializer(get_object_or_404(Venue)).data)


@api_view(["GET"])
def slot_list(request):
    """Upcoming slots on one day, including full ones (spaces_left is 0)."""
    query = SlotQuerySerializer(data=request.query_params)
    query.is_valid(raise_exception=True)
    slots = TimeSlot.objects.filter(
        starts_at__date=query.validated_data["date"],
        starts_at__gt=timezone.now(),
    )
    return Response(TimeSlotSerializer(slots, many=True).data)


@api_view(["POST"])
def booking_create(request):
    serializer = BookingCreateSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    data = serializer.validated_data
    slot = data.pop("slot")
    try:
        booking = services.create_booking(slot_id=slot.pk, **data)
    except services.BookingError as error:
        return conflict(error)
    # The guest gets the token here as well as by email, so a lost email doesn't lock them out.
    data = BookingSerializer(booking).data | {"token": booking.cancel_token}
    return Response(data, status=status.HTTP_201_CREATED)


@api_view(["GET"])
def booking_detail(request, token):
    booking = get_object_or_404(Booking.objects.select_related("slot"), cancel_token=token)
    return Response(BookingSerializer(booking).data)


@api_view(["POST"])
def booking_cancel(request, token):
    # POST only: email scanners open every link, and a GET must never cancel a booking.
    try:
        booking = services.cancel_booking(token)
    except Booking.DoesNotExist:
        return Response({"detail": "Booking not found."}, status=status.HTTP_404_NOT_FOUND)
    except services.BookingError as error:
        return conflict(error)
    return Response(BookingSerializer(booking).data)
