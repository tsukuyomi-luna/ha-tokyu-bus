class TokyuBusError(Exception):
    pass


class InvalidResponseError(TokyuBusError):
    pass


class EndpointBackoffError(TokyuBusError):
    pass
