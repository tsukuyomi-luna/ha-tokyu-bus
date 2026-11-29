from datetime import UTC, date, datetime
from zoneinfo import ZoneInfo

import pytest


def bus_row(**overrides):
    return {
        "route_code": "123",
        "stop_pole_number": "a",
        "updown": "DOWN",
        "time_left": 4,
        "car_code": "1",
        "trip_round_number": 1,
        "congestion_level": "HIGH",
        **overrides,
    }


def stop(code, order, status, kind="OTHER"):
    return {
        "name": code,
        "code": code,
        "stop_order": order,
        "status": status,
        "type": kind,
    }


def test_normalize_buses_keeps_matching_vehicle(model_module, route):
    buses = model_module.normalize_buses({"approaching_to": [bus_row()]}, route)

    assert buses[0]["congestion_level"] == "HIGH"


@pytest.mark.parametrize(
    ("key", "value"),
    [
        ("route_code", "2"),
        ("stop_pole_number", "b"),
        ("updown", "UP"),
        ("time_left", -1),
        ("time_left", True),
    ],
)
def test_normalize_buses_drops_other_vehicles(model_module, route, key, value):
    payload = {"approaching_to": [bus_row(**{key: value})]}

    assert model_module.normalize_buses(payload, route) == []


def test_normalize_buses_keeps_each_loop_round(model_module, route):
    payload = {"approaching_to": [bus_row(), bus_row(trip_round_number=2)]}

    assert len(model_module.normalize_buses(payload, route)) == 2


def test_normalize_buses_maps_unknown_congestion(model_module, route):
    payload = {"approaching_to": [bus_row(congestion_level="NEW")]}

    assert model_module.normalize_buses(payload, route)[0]["congestion_level"] == (
        "UNKNOWN"
    )


@pytest.mark.parametrize(
    "payload", [{}, {"approaching_to": ["row"]}], ids=["missing", "bad-row"]
)
def test_normalize_buses_rejects_invalid_payload(
    model_module, errors_module, route, payload
):
    with pytest.raises(errors_module.InvalidResponseError):
        model_module.normalize_buses(payload, route)


@pytest.mark.parametrize(
    "row",
    [None, {"status": "NEXT"}, {"stop": {"code": 1}, "status": "NEXT"}],
    ids=["not-object", "no-stop", "no-name"],
)
def test_normalize_stops_rejects_unnamed_stop(model_module, errors_module, row):
    with pytest.raises(errors_module.InvalidResponseError):
        model_module.normalize_stops({"schedule": [row]})


def test_departure_window_uses_previous_service_day(model_module):
    now = datetime(2026, 9, 30, 0, 30, tzinfo=ZoneInfo("Asia/Tokyo"))
    tables = [(date(2026, 9, 29), [{"route_code": "123", "departure_time": "25:00"}])]

    assert model_module.departure_window(tables, now, "123").next.hour == 1


def test_departure_window_ignores_invalid_and_past(model_module):
    now = datetime(2026, 9, 29, 22, 0, tzinfo=UTC)
    rows = [
        {"route_code": "123", "departure_time": clock}
        for clock in ["21:00", "22:99", "48:00", "bad"]
    ]

    window = model_module.departure_window([(date(2026, 9, 29), rows)], now, "123")

    assert window.next is None
    assert window.previous.hour == 21


def test_departure_window_rolls_forward_at_exact_departure(model_module):
    now = datetime(2026, 9, 30, 8, 10, tzinfo=UTC)
    rows = [
        {"route_code": "123", "departure_time": clock}
        for clock in ["08:00", "08:10", "08:20"]
    ]

    window = model_module.departure_window([(now.date(), rows)], now, "123")

    assert window.previous.minute == 10
    assert window.next.minute == 20


def test_stops_remaining_counts_boarding_stop(model_module):
    stops = [stop("a", 4, "NEXT"), stop("b", 5, "UNPASSED", "FROM")]

    assert model_module.stops_remaining(stops, "b") == 2
    assert model_module.stops_remaining(stops[1:], "b") is None
    stops[1]["status"] = "NEXT"
    assert model_module.stops_remaining(stops[1:], "b") == 1


def test_stops_remaining_is_unknown_for_ambiguous_loop(model_module):
    stops = [stop("b", 1, "NEXT", "FROM"), stop("b", 2, "UNPASSED", "FROM")]

    assert model_module.stops_remaining(stops, "b") is None
    stops[0]["status"] = "PASSED"
    stops[1]["status"] = "NEXT"
    assert model_module.stops_remaining(stops, "b") == 1
    assert model_module.stops_remaining(None, "b") is None


def test_stops_remaining_is_unknown_for_gapped_order(model_module):
    stops = [stop("a", 1, "NEXT"), stop("b", 3, "UNPASSED", "FROM")]

    assert model_module.stops_remaining(stops, "b") is None
