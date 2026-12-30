import pytest


def test_shows_name_and_party_limit(client, slot):
    assert client.get("/api/venue").json() == {"name": "Test Venue", "max_party_size": 6}


@pytest.mark.django_db
def test_not_found_before_a_venue_is_set_up(client):
    assert client.get("/api/venue").status_code == 404
