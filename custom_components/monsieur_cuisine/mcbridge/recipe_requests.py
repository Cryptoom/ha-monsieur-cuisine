"""Track the local confirmation window for a single outstanding request per Smart."""
from __future__ import annotations

import asyncio
import json
import time
from collections.abc import Callable
from dataclasses import dataclass

from .grpcstatus import DeviceStatus

# This is HA's observation window. The appliance controls its own dialog timer.
REPLY_WINDOW_SECONDS = 60
PENDING_STATES = {"awaiting_confirmation", "delivery_unknown"}


@dataclass
class RecipeRequest:
    recipe_id: int
    title: str
    started: float
    status: str = "awaiting_confirmation"


class RecipeRequests:
    def __init__(self, companion_id: str, notify: Callable[[], None]) -> None:
        self._companion_id = companion_id
        self._notify = notify
        self.by_device: dict[str, RecipeRequest] = {}
        self._timers: dict[str, asyncio.TimerHandle] = {}

    def begin(self, device: str, recipe_id: int, title: str) -> RecipeRequest:
        if device in self._timers:
            raise ValueError("A recipe request is already awaiting confirmation")
        request = RecipeRequest(recipe_id, title, time.time())
        self.by_device[device] = request
        self._timers[device] = asyncio.get_running_loop().call_later(
            REPLY_WINDOW_SECONDS, self.update, device, "no_reply", request
        )
        self._notify()
        return request

    def update(self, device: str, status: str, expected: RecipeRequest) -> None:
        if device not in self._timers or self.by_device.get(device) is not expected:
            return
        expected.status = status
        if status not in PENDING_STATES:
            self._timers.pop(device).cancel()
        self._notify()

    def receive(self, frame: DeviceStatus) -> None:
        if frame.device_id not in self._timers or frame.app_connecting_id != self._companion_id:
            return
        request = self.by_device[frame.device_id]
        try:
            info = json.loads(frame.extra_info)
        except (TypeError, ValueError, RecursionError):
            return
        if not isinstance(info, dict) or info.get("command") != 2 or type(info.get("isAllowed")) is not bool:
            return
        rid = info.get("recipeID", info.get("recipeId"))
        if rid not in (None, 0, "0", "") and str(rid) != str(request.recipe_id):
            return
        # The recipe ID is reusable and there is no request nonce in this frame.
        # Even a matching title/ID can be replayed after reconnecting.
        stamp = frame.event_timestamp
        if stamp > 10**18:
            stamp /= 10**9
        elif stamp > 10**15:
            stamp /= 10**6
        elif stamp > 10**12:
            stamp /= 1000
        if stamp < int(request.started) or stamp > time.time() + 1:
            return
        self.update(frame.device_id, "accepted" if info["isAllowed"] else "declined", request)

    def close(self) -> None:
        for timer in self._timers.values():
            timer.cancel()
        self._timers.clear()
