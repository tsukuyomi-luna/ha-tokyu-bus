import logging
from dataclasses import dataclass
from datetime import datetime, timedelta

import aiohttp
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.helpers.aiohttp_client import async_get_clientsession
from homeassistant.helpers.update_coordinator import DataUpdateCoordinator, UpdateFailed
from homeassistant.util import dt as dt_util

from .api import BusApi
from .const import CONF_POLL_SECONDS, DOMAIN
from .errors import TokyuBusError
from .model import DepartureWindow, RouteConfig, stops_remaining

_LOGGER = logging.getLogger(__name__)

# 失敗が続いても、非公式 API を呼ぶ間隔はこれ以上延ばさない
MAX_BACKOFF_SECONDS = 900
MAX_BACKOFF_EXPONENT = 5

type TokyuBusConfigEntry = ConfigEntry[BusCoordinator]


@dataclass(frozen=True, slots=True)
class BusSnapshot:
    buses: list[dict]
    stops: list[dict] | None
    departures: DepartureWindow | None
    stops_remaining: int | None
    poll_seconds: int
    retrieved_at: datetime


class BusCoordinator(DataUpdateCoordinator[BusSnapshot]):
    config_entry: TokyuBusConfigEntry

    def __init__(self, hass: HomeAssistant, entry: TokyuBusConfigEntry) -> None:
        self._poll_seconds: int = entry.options[CONF_POLL_SECONDS]
        super().__init__(
            hass,
            _LOGGER,
            name=DOMAIN,
            config_entry=entry,
            update_interval=timedelta(seconds=self._poll_seconds),
        )
        self._route = RouteConfig.from_mapping(entry.data)
        self._api = BusApi(
            async_get_clientsession(hass), self._route, now=dt_util.utcnow
        )
        self._failures = 0

    async def _async_update_data(self) -> BusSnapshot:
        try:
            buses = await self._api.running()
        except (TimeoutError, aiohttp.ClientError, TokyuBusError) as err:
            self._failures += 1
            backoff = self._poll_seconds * 2 ** min(
                self._failures, MAX_BACKOFF_EXPONENT
            )
            self.update_interval = timedelta(seconds=min(MAX_BACKOFF_SECONDS, backoff))
            raise UpdateFailed("Bus service request failed.") from err
        self._failures = 0
        self.update_interval = timedelta(seconds=self._poll_seconds)
        stops = await self._tracking(buses[0]) if buses else None
        return BusSnapshot(
            buses=buses,
            stops=stops,
            departures=await self._departures(),
            stops_remaining=stops_remaining(stops, self._route.from_stop),
            poll_seconds=self._poll_seconds,
            retrieved_at=dt_util.utcnow(),
        )

    async def _tracking(self, bus: dict) -> list[dict] | None:
        try:
            return await self._api.tracking(bus)
        except TimeoutError, aiohttp.ClientError, TokyuBusError:
            # 位置は補足情報なので、取れなくても接近情報の更新は止めない
            _LOGGER.debug("Tracking unavailable; arrival data retained.")
            return None

    async def _departures(self) -> DepartureWindow | None:
        try:
            return await self._api.departures()
        except TimeoutError, aiohttp.ClientError, TokyuBusError:
            # 時刻表は接近情報と独立しているため、取れなくても接近情報の更新は止めない
            _LOGGER.debug("Timetable unavailable.")
            return None
