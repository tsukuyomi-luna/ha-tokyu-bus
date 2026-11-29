"""Transport, route identity, timetable caching, and calendar regressions."""

from datetime import UTC, date, datetime
from zoneinfo import ZoneInfo

import aiohttp
import pytest

JAPAN = ZoneInfo("Asia/Tokyo")


async def test_running_sends_single_get_with_route(api_module, route):
    session = Session(Response({"approaching_to": []}))

    assert await client(api_module, session, route).running() == []

    assert len(session.calls) == 1
    url, request = session.calls[0]
    assert url.endswith("/bus_running")
    assert request["params"]["routes"] == "123"
    assert request["headers"]["User-Agent"] == api_module.USER_AGENT


async def test_non_object_response_is_invalid(api_module, errors_module, route):
    api = client(api_module, Session(Response([])), route)

    with pytest.raises(errors_module.InvalidResponseError, match="non-object"):
        await api.running()


async def test_http_failure_is_not_retried(api_module, route):
    session = Session(Response({}, RuntimeError("HTTP failure")))

    with pytest.raises(RuntimeError, match="HTTP failure"):
        await client(api_module, session, route).running()

    assert len(session.calls) == 1


async def test_rate_limit_backs_off_without_more_http(api_module, errors_module, route):
    error = aiohttp.ClientResponseError(
        None, (), status=429, headers={"Retry-After": "600"}
    )
    session = Session(Response({}, error))
    api = client(api_module, session, route)

    with pytest.raises(aiohttp.ClientResponseError):
        await api.running()
    with pytest.raises(errors_module.EndpointBackoffError, match="backed off"):
        await api.running()

    assert len(session.calls) == 1


async def test_tracking_without_vehicle_identity_does_not_request(api_module, route):
    session = Session(Response({}))

    assert await client(api_module, session, route).tracking({}) is None
    assert session.calls == []


async def test_tracking_keeps_loop_round_and_normalizes_stops(api_module, route):
    stop = {"stop": {"code": 1, "name": "A"}, "status": "NEXT", "stop_order": 3}
    session = Session(Response({"schedule": [stop]}))
    bus = {
        "car_code": "car",
        "dia_code": "dia",
        "route_code": "123",
        "updown": "DOWN",
        "trip_round_number": 2,
    }

    stops = await client(api_module, session, route).tracking(bus)

    assert session.calls[0][1]["params"]["trip_round_number"] == 2
    assert stops == [
        {"name": "A", "code": 1, "status": "NEXT", "type": None, "stop_order": 3}
    ]


async def test_timetable_cache_expires_on_japan_date_change(api_module, route):
    clock = [datetime(2026, 9, 29, 12, tzinfo=JAPAN)]
    session = Session(Response({"timetables": []}))
    api = api_module.BusApi(session, route, now=lambda: clock[0])

    await api.departures()
    await api.departures()
    requests_on_first_day = len(session.calls)
    clock[0] = clock[0].replace(day=30)
    await api.departures()

    assert requests_on_first_day == 1
    assert len(session.calls) == 2


async def test_invalid_timetable_is_not_cached(api_module, errors_module, route):
    api = client(api_module, Session(Response({})), route)

    with pytest.raises(errors_module.InvalidResponseError, match="timetables"):
        await api.departures()

    assert api._timetables == {}


@pytest.mark.parametrize(
    ("day", "expected"),
    [
        (date(2026, 9, 29), "NORMAL"),
        (date(2026, 9, 26), "SATURDAY"),
        (date(2026, 9, 27), "HOLIDAY"),
        (date(2026, 9, 23), "HOLIDAY"),
    ],
)
def test_regular_calendar(api_module, day, expected):
    assert api_module.timetable_kind(day) == expected


def client(api_module, session, route):
    return api_module.BusApi(
        session, route, now=lambda: datetime(2026, 9, 29, 3, tzinfo=UTC)
    )


class Response:
    def __init__(self, payload, error=None):
        self.payload = payload
        self.error = error

    async def __aenter__(self):
        return self

    async def __aexit__(self, *_args):
        return False

    def raise_for_status(self):
        if self.error:
            raise self.error

    async def json(self):
        return self.payload


class Session:
    def __init__(self, response):
        self.response = response
        self.calls = []

    def get(self, url, **kwargs):
        self.calls.append((url, kwargs))
        return self.response
