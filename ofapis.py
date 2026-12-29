"""Minimal account-scoped ofapis client. Python 3.10+, standard library only."""
import http.client
import json
import os
import re


class ApiError(Exception):
    def __init__(self, status):
        self.status = status
        super().__init__(f"ofapis HTTP {status}")


class Ofapis:
    def __init__(self, account=None, token=None):
        if account is None:
            account = os.environ.get("OFAPIS_ACCOUNT_ID")
        if token is None:
            token = os.environ.get("OFAPIS_TOKEN")
        if not re.fullmatch(r"[1-9][0-9]{0,18}", str(account)) or int(account) > 2**63 - 1:
            raise ValueError("Invalid account ID")
        if not token or re.search(r"\s", token):
            raise ValueError("Invalid token")
        self._base = f"/api/public/v1/accounts/{account}/"
        self._token = token

    def _read(self, route):
        conn = http.client.HTTPSConnection("api.ofapis.com", timeout=15)
        try:
            conn.request("GET", self._base + route, headers={
                "Authorization": "Bearer " + self._token, "Accept": "application/json"
            })
            result = conn.getresponse()
            if result.status != 200:
                raise ApiError(result.status)
            body = json.load(result)
            if not isinstance(body, dict) or "data" not in body:
                raise ValueError("Unexpected ofapis response")
            return body["data"]
        finally:
            conn.close()

    def profile(self):
        return self._read("me")

    def notification_count(self):
        return self._read("notifications/count")

    def lists(self):
        return self._read("lists")

    def subscribers(self):
        return self._read("subscribers")

    def following(self):
        return self._read("following")
