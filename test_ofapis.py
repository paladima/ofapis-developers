import unittest
from io import BytesIO
from unittest.mock import patch
from ofapis import Ofapis, ApiError


class TestSDK(unittest.TestCase):
    @patch("ofapis.http.client.HTTPSConnection")
    def test_reads(self, connection):
        client = Ofapis("42", "mock")
        conn = connection.return_value
        for method, path in [(client.profile, "me"), (client.notification_count, "notifications/count"),
                             (client.lists, "lists"), (client.subscribers, "subscribers"),
                             (client.following, "following")]:
            response = BytesIO(b'{"data":123}')
            response.status = 200
            conn.getresponse.return_value = response
            self.assertEqual(method(), 123)
            self.assertEqual(conn.request.call_args.args, ("GET", "/api/public/v1/accounts/42/" + path))
        response.status = 429
        with self.assertRaises(ApiError) as cm:
            client.profile()
        self.assertEqual(cm.exception.status, 429)
        with self.assertRaises(ValueError):
            Ofapis("../", "mock")
