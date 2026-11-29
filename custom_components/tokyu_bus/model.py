import re
from collections.abc import Iterable, Mapping
from dataclasses import dataclass
from datetime import date, datetime, time, timedelta
from typing import Any, NamedTuple

from .const import CONF_DIRECTION, CONF_FROM_STOP, CONF_POLE, CONF_ROUTE, CONF_TO_STOP
from .errors import InvalidResponseError

BUS_FIELDS = (
    "car_code",
    "dia_code",
    "route_code",
    "route_number",
    "route_name",
    "stop_pole_number",
    "trip_round_number",
    "updown",
    "departure_time",
    "arrival_time",
    "reach_time",
    "time_left",
    "congestion_level",
)
CONGESTION_LEVELS = frozenset({"LOW", "NORMAL", "HIGH", "UNCLEAR", "UNKNOWN"})
MAX_BUSES = 10
CLOCK_PATTERN = re.compile(r"(\d{1,2}):(\d{2})")


@dataclass(frozen=True, slots=True)
class RouteConfig:
    from_stop: str
    to_stop: str
    route: str
    pole: str
    direction: str

    @classmethod
    def from_mapping(cls, data: Mapping[str, Any]) -> RouteConfig:
        return cls(
            from_stop=data[CONF_FROM_STOP],
            to_stop=data[CONF_TO_STOP],
            route=data[CONF_ROUTE],
            pole=data[CONF_POLE],
            direction=data[CONF_DIRECTION],
        )


class DepartureWindow(NamedTuple):
    previous: datetime | None
    next: datetime | None


def normalize_buses(payload: Mapping[str, Any], route: RouteConfig) -> list[dict]:
    rows = payload.get("approaching_to")
    if not isinstance(rows, list):
        raise InvalidResponseError("Missing approaching_to list.")
    buses = []
    for row in rows:
        if not isinstance(row, dict):
            raise InvalidResponseError("Invalid vehicle row.")
        if not _matches_route(row, route) or not _has_time_left(row):
            continue
        bus = {key: row.get(key) for key in BUS_FIELDS}
        if bus["congestion_level"] not in CONGESTION_LEVELS:
            bus["congestion_level"] = "UNKNOWN"
        buses.append(bus)
    return sorted(buses, key=lambda bus: bus["time_left"])[:MAX_BUSES]


def _matches_route(row: Mapping[str, Any], route: RouteConfig) -> bool:
    return (
        str(row.get("route_code")) == route.route
        and str(row.get("stop_pole_number")) == route.pole
        and row.get("updown") == route.direction
    )


def _has_time_left(row: Mapping[str, Any]) -> bool:
    minutes = row.get("time_left")
    return (
        not isinstance(minutes, bool)
        and isinstance(minutes, int | float)
        and minutes >= 0
    )


def normalize_stops(payload: Mapping[str, Any]) -> list[dict]:
    rows = payload.get("schedule")
    if not isinstance(rows, list):
        raise InvalidResponseError("Missing tracking schedule.")
    return [_normalize_stop(row) for row in rows]


def _normalize_stop(row: Any) -> dict:
    stop = row.get("stop") if isinstance(row, dict) else None
    if not isinstance(stop, dict):
        raise InvalidResponseError("Invalid tracking row.")
    name, status = stop.get("name"), row.get("status")
    if not isinstance(name, str) or not isinstance(status, str):
        raise InvalidResponseError("Tracking row lacks stop name or status.")
    return {
        "name": name,
        "code": stop.get("code"),
        "status": status,
        "type": row.get("type"),
        "stop_order": row.get("stop_order"),
    }


def departure_window(
    tables: Iterable[tuple[date, list[dict]]], now: datetime, route: str
) -> DepartureWindow:
    """Pick timetable times only; they are NOT matched to any tracked vehicle."""
    departures = [
        stamp
        for day, rows in tables
        for row in rows
        if str(row.get("route_code")) == route
        and (stamp := _departure_at(day, row.get("departure_time"), now)) is not None
    ]
    past = [stamp for stamp in departures if stamp <= now]
    future = [stamp for stamp in departures if stamp > now]
    return DepartureWindow(max(past, default=None), min(future, default=None))


def _departure_at(day: date, clock: Any, now: datetime) -> datetime | None:
    match = CLOCK_PATTERN.fullmatch(clock) if isinstance(clock, str) else None
    if match is None:
        return None
    hour, minute = int(match[1]), int(match[2])
    # 時刻表は終車後も同じ運行日として 24 時以降の時刻で書かれる
    if hour > 47 or minute > 59:
        return None
    midnight = datetime.combine(day, time(), tzinfo=now.tzinfo)
    return midnight + timedelta(hours=hour, minutes=minute)


def stops_remaining(stops: list[dict] | None, boarding_code: str) -> int | None:
    """Count through boarding; ambiguous loop occurrences stay unknown."""
    if stops is None:
        return None
    next_indices = [i for i, stop in enumerate(stops) if stop["status"] == "NEXT"]
    if len(next_indices) != 1:
        return None
    start = next_indices[0]
    targets = [
        i
        for i, stop in enumerate(stops)
        if i >= start
        and str(stop["code"]) == boarding_code
        and stop["type"] == "FROM"
        and stop["status"] in ("NEXT", "UNPASSED")
    ]
    if len(targets) != 1:
        return None
    segment = stops[start : targets[0] + 1]
    orders = [stop["stop_order"] for stop in segment]
    if any(not isinstance(n, int) or isinstance(n, bool) for n in orders):
        return None
    if orders != list(range(orders[0], orders[0] + len(orders))):
        return None
    return len(segment)
