"""Advanced initial setup using explicitly selected route and boarding pole."""

import re
from typing import Any

import aiohttp
import voluptuous as vol
from homeassistant.config_entries import ConfigFlow, ConfigFlowResult, OptionsFlow
from homeassistant.const import CONF_NAME
from homeassistant.core import callback
from homeassistant.helpers.aiohttp_client import async_get_clientsession
from homeassistant.util import dt as dt_util

from .api import BusApi
from .const import (
    CONF_DIRECTION,
    CONF_FROM_STOP,
    CONF_POLE,
    CONF_POLL_SECONDS,
    CONF_ROUTE,
    CONF_TO_STOP,
    DOMAIN,
    POLL_SECONDS_MAX,
    POLL_SECONDS_MIN,
)
from .errors import TokyuBusError
from .model import RouteConfig

ROUTE_KEYS = (CONF_FROM_STOP, CONF_TO_STOP, CONF_ROUTE, CONF_POLE, CONF_DIRECTION)
NUMERIC_CODE = re.compile(r"[0-9]+")
POLE_CODE = re.compile(r"[A-Za-z0-9]+")
POLL_SECONDS = vol.All(
    vol.Coerce(int), vol.Range(min=POLL_SECONDS_MIN, max=POLL_SECONDS_MAX)
)
USER_SCHEMA = vol.Schema(
    {
        vol.Required(CONF_NAME, default="Tokyu Bus"): str,
        vol.Required(CONF_FROM_STOP): str,
        vol.Required(CONF_TO_STOP): str,
        vol.Required(CONF_ROUTE): str,
        vol.Required(CONF_POLE): str,
        vol.Required(CONF_DIRECTION): vol.In(["UP", "DOWN"]),
        vol.Required(CONF_POLL_SECONDS, default=POLL_SECONDS_MIN): POLL_SECONDS,
    }
)


def _valid_codes(user_input: dict[str, Any]) -> bool:
    # HA のフォームは vol.Match を表示できないため、送信後に形式を確かめる
    return all(
        NUMERIC_CODE.fullmatch(user_input[key])
        for key in (CONF_FROM_STOP, CONF_TO_STOP, CONF_ROUTE)
    ) and bool(POLE_CODE.fullmatch(user_input[CONF_POLE]))


class TokyuFlow(ConfigFlow, domain=DOMAIN):
    VERSION = 1

    @staticmethod
    @callback
    def async_get_options_flow(config_entry) -> TokyuOptionsFlow:
        return TokyuOptionsFlow()

    async def async_step_user(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        errors: dict[str, str] = {}
        if user_input is not None:
            if not _valid_codes(user_input):
                errors["base"] = "invalid_codes"
            else:
                await self.async_set_unique_id(
                    ":".join(user_input[key] for key in ROUTE_KEYS)
                )
                self._abort_if_unique_id_configured()
                route = RouteConfig.from_mapping(user_input)
                api = BusApi(
                    async_get_clientsession(self.hass), route, now=dt_util.utcnow
                )
                try:
                    await api.running()
                except TimeoutError, aiohttp.ClientError, TokyuBusError:
                    errors["base"] = "cannot_connect"
                else:
                    return self.async_create_entry(
                        title=user_input[CONF_NAME],
                        data={key: user_input[key] for key in ROUTE_KEYS},
                        options={CONF_POLL_SECONDS: user_input[CONF_POLL_SECONDS]},
                    )
        return self.async_show_form(
            step_id="user", data_schema=USER_SCHEMA, errors=errors
        )


class TokyuOptionsFlow(OptionsFlow):
    async def async_step_init(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        if user_input is not None:
            return self.async_create_entry(data=user_input)
        current = self.config_entry.options[CONF_POLL_SECONDS]
        return self.async_show_form(
            step_id="init",
            data_schema=vol.Schema(
                {vol.Required(CONF_POLL_SECONDS, default=current): POLL_SECONDS}
            ),
        )
