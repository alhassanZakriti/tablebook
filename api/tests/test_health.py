from unittest.mock import patch

import pytest
from django.db import OperationalError


@pytest.mark.django_db
def test_healthy(client):
    response = client.get("/api/health")

    assert response.status_code == 200
    assert response.json() == {"status": "ok", "database": "ok"}


def test_database_down_returns_503(client):
    with patch("core.views.connection.cursor", side_effect=OperationalError):
        response = client.get("/api/health")

    assert response.status_code == 503
