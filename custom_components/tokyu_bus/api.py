"""Bounded, read-only requests to the undocumented Tokyu app API."""

import asyncio
from collections.abc import Callable, Mapping
from datetime import date, datetime, timedelta
from time import monotonic
from typing import Any
from zoneinfo import ZoneInfo

import aiohttp
import jpholiday

from .errors import EndpointBackoffError, InvalidResponseError
from .model import (
    DepartureWindow,
    RouteConfig,
    departure_window,
    normalize_buses,
    normalize_stops,
)

BASE_URL = "https://api.railway.dp.tokyu.co.jp/v2.1/"
USER_AGENT = (
    "TokyuLine/4.25.0 (jp.co.tokyu.tokyulinesapplication; build:196; Android SDK 36) "
)
JAPAN_TIME = ZoneInfo("Asia/Tokyo")
REQUEST_TIMEOUT_SECONDS = 20
# 認証拒否・レート制限・障害の応答には再試行せず、この時間は同じエンドポイントを呼ばない
BACKOFF_SECONDS = 300
BACKOFF_STATUSES = frozenset({401, 403, 429})
TRACKING_KEYS = ("car_code", "dia_code", "route_code", "updown", "trip_round_number")


def timetable_kind(day: date) -> str:
    """Use the regular calendar; special operator schedules remain unsupported."""
    if day.weekday() == 6 or jpholiday.is_holiday(day):
        return "HOLIDAY"
    if day.weekday() == 5:
        return "SATURDAY"
    return "NORMAL"


class BusApi:
    def __init__(
        self,
        session: aiohttp.ClientSession,
        route: RouteConfig,
        *,
        now: Callable[[], datetime],
    ) -> None:
        self._session = session
        self._route = route
        self._now = now
        self._blocked_until: dict[str, float] = {}
        self._cache_date: date | None = None
        self._timetables: dict[str, list[dict]] = {}

    def _route_params(self) -> dict[str, str]:
        return {
            "from_busstop_id": self._route.from_stop,
            "to_busstop_id": self._route.to_stop,
            "routes": self._route.route,
        }

    async def _get(self, path: str, params: Mapping[str, Any]) -> dict[str, Any]:
        if monotonic() < self._blocked_until.get(path, 0):
            raise EndpointBackoffError(f"{path} is backed off after an HTTP failure.")
        async with (
            asyncio.timeout(REQUEST_TIMEOUT_SECONDS),
            self._session.get(
                BASE_URL + path,
                params=params,
                headers={"User-Agent": USER_AGENT, "Accept": "application/json"},
            ) as response,
        ):
            try:
                response.raise_for_status()
            except aiohttp.ClientResponseError as err:
                if err.status in BACKOFF_STATUSES or err.status >= 500:
                    self._blocked_until[path] = monotonic() + _backoff_seconds(err)
                raise
            data = await response.json()
        if not isinstance(data, dict):
            raise InvalidResponseError(f"{path} returned a non-object response.")
        return data

    async def running(self) -> list[dict]:
        """Return matching approaches while preserving direction and trip identity."""
        payload = await self._get("bus_running", self._route_params())
        return normalize_buses(payload, self._route)

    async def tracking(self, bus: Mapping[str, Any]) -> list[dict] | None:
        """Track the exact vehicle, route, direction, and loop iteration."""
        if any(bus.get(key) in (None, "") for key in TRACKING_KEYS):
            return None
        payload = await self._get(
            "bus_timetable_tracking",
            {
                "from_busstop_id": self._route.from_stop,
                "to_busstop_id": self._route.to_stop,
                "car_code": bus["car_code"],
                "busdia_code": bus["dia_code"],
                "busroute_code": bus["route_code"],
                "updown": bus["updown"],
                "trip_round_number": bus["trip_round_number"],
            },
        )
        return normalize_stops(payload)

    async def departures(self) -> DepartureWindow:
        """Select scheduled departures independently of live vehicle data."""
        now = self._now().astimezone(JAPAN_TIME)
        if self._cache_date != now.date():
            self._timetables.clear()
            self._cache_date = now.date()
        tables = []
        # 深夜は前日の運行日の 24 時以降の便が、翌日分は終車後の次便が候補になる
        for offset in (-1, 0, 1):
            service_day = now.date() + timedelta(days=offset)
            tables.append(
                (service_day, await self._timetable(timetable_kind(service_day)))
            )
        return departure_window(tables, now, self._route.route)

    async def _timetable(self, kind: str) -> list[dict]:
        if kind not in self._timetables:
            payload = await self._get(
                "bus_route_timetables", {**self._route_params(), "day_of_week": kind}
            )
            if not isinstance(payload.get("timetables"), list):
                raise InvalidResponseError("Missing timetables list.")
            self._timetables[kind] = payload["timetables"]
        return self._timetables[kind]


def _backoff_seconds(err: aiohttp.ClientResponseError) -> int:
    retry_after = (err.headers or {}).get("Retry-After", "")
    if retry_after.isdigit():
        return max(BACKOFF_SECONDS, int(retry_after))
    return BACKOFF_SECONDS
