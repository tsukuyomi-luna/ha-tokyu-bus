"""Load the HA-independent modules without importing the HA entrypoint."""

import importlib.util
import sys
import types
from pathlib import Path

import pytest

COMPONENT = Path(__file__).parents[1] / "custom_components" / "tokyu_bus"
PACKAGE_NAME = "tokyu_bus_unit_test"


def load_module(name):
    if PACKAGE_NAME not in sys.modules:
        package = types.ModuleType(PACKAGE_NAME)
        package.__path__ = [str(COMPONENT)]
        sys.modules[PACKAGE_NAME] = package
    return importlib.import_module(f"{PACKAGE_NAME}.{name}")


@pytest.fixture
def api_module():
    return load_module("api")


@pytest.fixture
def model_module():
    return load_module("model")


@pytest.fixture
def errors_module():
    return load_module("errors")


@pytest.fixture
def route(model_module):
    return model_module.RouteConfig(
        from_stop="111", to_stop="222", route="123", pole="a", direction="DOWN"
    )
