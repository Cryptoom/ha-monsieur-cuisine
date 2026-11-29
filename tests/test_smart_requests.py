"""Exercise physically issued pairing challenges and the local reply window."""
import asyncio
import base64
import json
import sys
import time
from pathlib import Path

import pytest
from cryptography.hazmat.primitives.ciphers import Cipher, algorithms, modes

sys.path.append(str(Path(__file__).resolve().parents[1] / "custom_components" / "monsieur_cuisine"))
from mcbridge import recipe_requests
from mcbridge.grpcstatus import DeviceStatus
from mcbridge.smart import open_recipe_request, pairing_request, read_pairing_qr


def fixture_qr():
    return {"deviceID": "fixture-smart", "cipherText": "opaque fixture",
            "aesKey": base64.b64encode(bytes(16)).decode(),
            "iv": base64.b64encode(bytes(range(16))).decode()}


@pytest.mark.parametrize("changed", [{"iv": " "}, {"aesKey": "!!"}, {"iv": "AAAA"},
                                    {"deviceID": None}, {"cipherText": ""}])
def test_invalid_display_challenge(changed):
    with pytest.raises(ValueError, match="Invalid Smart pairing QR"):
        read_pairing_qr(json.dumps({**fixture_qr(), **changed}))


def test_pairing_binds_only_the_two_identities_to_the_displayed_challenge():
    code = read_pairing_qr(json.dumps(fixture_qr()))
    request = pairing_request(code, "home-assistant-fixture")
    cipher = Cipher(algorithms.AES(bytes(16)), modes.CBC(bytes(range(16))))
    for field, expected in (("AesCompanionAppId", "home-assistant-fixture"), ("AesDeviceId", "fixture-smart")):
        decoder = cipher.decryptor()
        data = decoder.update(base64.b64decode(request[field])) + decoder.finalize()
        assert data[:-data[-1]].decode() == expected
        assert data[-data[-1]:] == bytes([data[-1]]) * data[-1]
    assert request["PairingRecord"] == code["cipherText"]
    assert set(request).isdisjoint({"aesKey", "iv"})


def test_only_the_current_request_can_be_completed(monkeypatch):
    async def run():
        monkeypatch.setattr(recipe_requests, "REPLY_WINDOW_SECONDS", 0.03)
        seen = []
        tracker = recipe_requests.RecipeRequests("our-app", lambda: seen.append(tracker.by_device["smart"].status))
        first = tracker.begin("smart", 17, "Sample")
        stamp = int(time.time() * 1000)

        def frame(info, device="smart", app="our-app", when=stamp):
            tracker.receive(DeviceStatus(device_id=device, app_connecting_id=app, event_timestamp=when,
                                         extra_info=json.dumps(info)))

        ack = {"command": 2, "isAllowed": True, "recipeID": 17}
        frame(ack, app="iphone")
        frame(ack, device="another-smart")
        frame(ack, when=0)
        frame(ack, when=stamp - 60000)
        frame({**ack, "recipeID": 99})
        frame({**ack, "command": 3})
        frame({**ack, "isAllowed": "true"})
        frame({"command": 2})
        assert seen == ["awaiting_confirmation"]
        frame({**ack, "isAllowed": False})
        assert first.status == "declined"
        second = tracker.begin("smart", 18, "Second")
        tracker.update("smart", "request_failed", first)
        assert second.status == "awaiting_confirmation"
        await asyncio.sleep(0.06)
        assert second.status == "no_reply"
        frame({**ack, "recipeID": 18})
        assert second.status == "no_reply"
        tracker.close()

    asyncio.run(run())


@pytest.mark.parametrize(("title", "language"), [("Hazelnut truffles", "en-US"), ('Trüffel "mit Nüssen"', "de-DE")])
def test_display_request_uses_the_companions_two_string_layers(title, language):
    body = json.loads(json.dumps(open_recipe_request("test-smart", "test-app", 17, title, language)))
    execution = json.loads(body["ExecuteInfo"])
    assert set(execution) == {"command", "data"}
    assert execution["command"] == 2
    assert json.loads(execution["data"]) == {"RecipeId": 17, "RecipeName": title, "language": language}
