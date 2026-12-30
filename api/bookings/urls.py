from django.urls import path

from . import views

urlpatterns = [
    path("venue", views.venue_detail, name="venue-detail"),
    path("slots", views.slot_list, name="slot-list"),
    path("bookings", views.booking_create, name="booking-create"),
    path("bookings/<uuid:token>", views.booking_detail, name="booking-detail"),
    path("bookings/<uuid:token>/cancel", views.booking_cancel, name="booking-cancel"),
]
