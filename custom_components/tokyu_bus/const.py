DOMAIN = "tokyu_bus"

CONF_FROM_STOP = "from_stop"
CONF_TO_STOP = "to_stop"
CONF_ROUTE = "route"
CONF_POLE = "pole"
CONF_DIRECTION = "direction"
CONF_POLL_SECONDS = "poll_seconds"

# 非公式 API への負荷を抑えるため、これより短い間隔は選べない
POLL_SECONDS_MIN = 30
POLL_SECONDS_MAX = 3600
