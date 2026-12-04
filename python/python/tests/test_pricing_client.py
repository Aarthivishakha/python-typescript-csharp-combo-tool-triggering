"""Contract tests for the Python pricing client, against an in-process stub of the C# API."""
import json
import os
import sys
import threading
from http.server import BaseHTTPRequestHandler, HTTPServer

import pytest

PY = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
for rel in ("services/gateway_service/src", "packages/contracts/src", "packages/domain/src"):
    path = os.path.join(PY, *rel.split("/"))
    if path not in sys.path:
        sys.path.insert(0, path)

from gateway_service.pricing_client import PricingApiError, PricingClient  # noqa: E402


class _Stub(BaseHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def _reply(self, status, payload):
        data = json.dumps(payload).encode()
        self.send_response(status)
        self.send_header("content-type", "application/json")
        self.send_header("content-length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def do_GET(self):
        self._reply(200, {"status": "ok", "service": "orderkit-api"})

    def do_POST(self):
        raw = self.rfile.read(int(self.headers.get("content-length", 0)))
        try:
            body = json.loads(raw)
        except ValueError:
            return self._reply(400, {"error": "body is not valid JSON"})
        if self.path == "/quote/batch":
            return self._reply(200, {"results": [{"orderId": q["orderId"], "totalCents": 1} for q in body["quotes"]]})
        if not body.get("orderId"):
            return self._reply(422, {"error": "validation failed", "problems": ["orderId is required"]})
        self._reply(200, {"orderId": body["orderId"], "subtotalCents": 10, "totalCents": 9, "lineCount": 1, "band": "A"})


@pytest.fixture(scope="module")
def client():
    server = HTTPServer(("127.0.0.1", 0), _Stub)
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    yield PricingClient("http://127.0.0.1:%d" % server.server_address[1])
    server.shutdown()


def test_health(client):
    assert client.health()["status"] == "ok"


def test_quote(client):
    assert client.quote({"orderId": "P-1", "lines": []})["totalCents"] == 9


def test_batch(client):
    assert [r["orderId"] for r in client.quote_batch([{"orderId": "A"}, {"orderId": "B"}])] == ["A", "B"]


def test_validation_error_is_raised(client):
    with pytest.raises(PricingApiError) as info:
        client.quote({"lines": []})
    assert info.value.status == 422 and info.value.problems == ["orderId is required"]


def test_non_json_is_400(client):
    assert client.raw("/quote", "not json")[0] == 400
