from fastapi.testclient import TestClient

from app import main

client = TestClient(main.app)


def setup_function():
    # Reset process-local demo state so tests are independent.
    with main._state_lock:
        main.demo_profile.update(username="Guest", gold=1200, xp=80, level=1, referrals=0)
        main._last_egg_date = None


def test_health_reports_demo_mode():
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json()["mode"] == "demo"


def test_egg_grants_fixed_virtual_reward_once_per_utc_day():
    first = client.post("/api/game/open-egg")
    assert first.status_code == 200
    payload = first.json()
    assert payload["reward"] == {"gold": 50, "xp": 10}
    assert payload["profile"]["gold"] == 1250
    assert payload["profile"]["xp"] == 90
    assert payload["demo"] is True

    second = client.post("/api/game/open-egg")
    assert second.status_code == 409
