"""Approach estimates are not scheduled departure timestamps."""

from collections.abc import Callable
from dataclasses import dataclass
from datetime import datetime
from typing import Any

from homeassistant.components.sensor import (
    SensorDeviceClass,
    SensorEntity,
    SensorEntityDescription,
)
from homeassistant.const import UnitOfTime
from homeassistant.core import HomeAssistant
from homeassistant.helpers.device_registry import DeviceInfo
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback
from homeassistant.helpers.typing import StateType
from homeassistant.helpers.update_coordinator import CoordinatorEntity

from .const import DOMAIN
from .coordinator import BusCoordinator, BusSnapshot, TokyuBusConfigEntry


@dataclass(frozen=True, kw_only=True)
class BusSensorDescription(SensorEntityDescription):
    value_fn: Callable[[BusSnapshot], StateType | datetime]
    attributes_fn: Callable[[BusSnapshot], dict[str, Any]] | None = None


def _first_bus(snapshot: BusSnapshot, key: str) -> StateType:
    return snapshot.buses[0][key] if snapshot.buses else None


def _next_stop(snapshot: BusSnapshot) -> str | None:
    return next(
        (stop["name"] for stop in snapshot.stops or [] if stop["status"] == "NEXT"),
        None,
    )


def _arrival_attributes(snapshot: BusSnapshot) -> dict[str, Any]:
    return {
        "buses": snapshot.buses,
        "stops": snapshot.stops,
        "poll_seconds": snapshot.poll_seconds,
        "retrieved_at": snapshot.retrieved_at.isoformat(),
    }


def _departure_attributes(snapshot: BusSnapshot) -> dict[str, Any]:
    window = snapshot.departures
    return {"previous_departure": window.previous if window else None}


SENSORS = (
    BusSensorDescription(
        key="time_left",
        name="Arrival estimate",
        native_unit_of_measurement=UnitOfTime.MINUTES,
        value_fn=lambda snapshot: _first_bus(snapshot, "time_left"),
        attributes_fn=_arrival_attributes,
    ),
    BusSensorDescription(
        key="congestion_level",
        name="Congestion",
        value_fn=lambda snapshot: _first_bus(snapshot, "congestion_level"),
    ),
    BusSensorDescription(key="next_stop", name="Next stop", value_fn=_next_stop),
    BusSensorDescription(
        key="stops_remaining",
        name="Stops remaining",
        value_fn=lambda snapshot: snapshot.stops_remaining,
    ),
    BusSensorDescription(
        key="scheduled_departure",
        name="Scheduled departure",
        device_class=SensorDeviceClass.TIMESTAMP,
        value_fn=lambda snapshot: (
            snapshot.departures.next if snapshot.departures else None
        ),
        attributes_fn=_departure_attributes,
    ),
)


async def async_setup_entry(
    hass: HomeAssistant,
    entry: TokyuBusConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
) -> None:
    async_add_entities(
        BusSensor(entry.runtime_data, entry, description) for description in SENSORS
    )


class BusSensor(CoordinatorEntity[BusCoordinator], SensorEntity):
    entity_description: BusSensorDescription
    _attr_has_entity_name = True
    _attr_icon = "mdi:bus"
    _unrecorded_attributes = frozenset({"buses", "stops", "retrieved_at"})

    def __init__(
        self,
        coordinator: BusCoordinator,
        entry: TokyuBusConfigEntry,
        description: BusSensorDescription,
    ) -> None:
        super().__init__(coordinator)
        self.entity_description = description
        self._attr_unique_id = f"{entry.entry_id}_{description.key}"
        self._attr_device_info = DeviceInfo(
            identifiers={(DOMAIN, entry.entry_id)},
            name=entry.title,
            manufacturer="Community",
        )

    @property
    def native_value(self) -> StateType | datetime:
        return self.entity_description.value_fn(self.coordinator.data)

    @property
    def extra_state_attributes(self) -> dict[str, Any] | None:
        attributes_fn = self.entity_description.attributes_fn
        return attributes_fn(self.coordinator.data) if attributes_fn else None
