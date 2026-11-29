"""Feed device-scoped evidence into the actual live coordinator."""
import asyncio
from datetime import timedelta
import json

from test_live_reconnect import NS, _coord


def push(live, device="smart", *, connection="", stamp=0, **fields):
    live._verarbeiten(NS["DeviceStatus"](device_id=device, device_model="MC3.0",
                                         iot_connection_status=connection, event_timestamp=stamp,
                                         extra_info=json.dumps(fields)))


def test_fresh_turbo_start_stop_with_old_disconnected_poll():
    async def run():
        live = _coord()
        old = NS["utcnow"]() - timedelta(minutes=4)
        for command in ("start", "stop"):
            push(live, commandType=command, cookMode=1)
            assert live.data["smart"].command_type == command
            assert live.connection_state("smart", "DISCONNECT", old) is True
        assert live.connection_state("other", "DISCONNECT", old) is False
        await live.async_stop()
    asyncio.run(run())


def test_newer_explicit_disconnect_is_visible():
    async def run():
        live = _coord()
        push(live, commandType="running")
        later = live.last_usable["smart"] + timedelta(seconds=1)
        assert live.connection_state("smart", "DISCONNECT", later) is False
        live.invalidate_before("smart", later)
        assert "smart" not in live.data
        push(live, connection="DISCONNECT")
        assert live.connection_state("smart", None, None) is False
        assert "smart" not in live.data
        await live.async_stop()
    asyncio.run(run())


def test_missing_poll_status_is_unknown():
    live = _coord()
    for status in (None, "", "UNKNOWN"):
        assert live.connection_state("smart", status, NS["utcnow"]()) is None


def test_empty_message_preserves_last_usable_timestamp(monkeypatch):
    async def run():
        live = _coord()
        push(live, commandType="stop")
        first = live.last_usable["smart"]
        timer = live._expiry["smart"]
        monkeypatch.setitem(NS, "utcnow", lambda: first + timedelta(minutes=1))
        for fields in ({}, {"unrelated": 1}, {"command": 2, "recipeID": 7}):
            push(live, **fields)
        push(live, device="", commandType="running")
        assert live.last_usable == {"smart": first}
        assert live._expiry["smart"] is timer
        assert live.data["smart"].command_type == "stop"
        await live.async_stop()
    asyncio.run(run())
