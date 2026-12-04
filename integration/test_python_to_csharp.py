"""Integration test: the REAL ASP.NET Core 8 API as a child process, driven through the REAL Python client.

No stubs. Run: python -m unittest integration.test_python_to_csharp   (needs `make build` first)
"""
import os
import socket
import subprocess
import sys
import threading
import unittest

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
for _rel in ("services/gateway_service/src", "packages/contracts/src", "packages/domain/src"):
    sys.path.insert(0, os.path.join(ROOT, "python", *_rel.split("/")))

from gateway_service.pricing_client import PricingApiError, PricingClient  # noqa: E402

ORDER = {
    "orderId": "INT-1", "customerTier": "gold", "region": "domestic", "expedited": False, "loyaltyYears": 0,
    "lines": [{"sku": "SKU-1", "quantity": 10, "unitCents": 1000, "category": "general"}],
}


def _free_port():
    with socket.socket() as s:
        s.bind(("127.0.0.1", 0))
        return s.getsockname()[1]


class PythonToCSharp(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        url = "http://127.0.0.1:%d" % _free_port()
        cls.child = subprocess.Popen(
            ["dotnet", "run", "--no-build", "-c", "Release", "--project", os.path.join(ROOT, "csharp", "src", "OrderKit.csproj"), "--urls", url],
            cwd=os.path.join(ROOT, "csharp"), stdout=subprocess.PIPE, text=True)
        ready = threading.Event()

        def pump():
            for line in cls.child.stdout:
                if "READY" in line:
                    ready.set()

        threading.Thread(target=pump, daemon=True).start()
        if not ready.wait(60):
            cls.child.kill()
            raise RuntimeError("API did not print READY in 60s")
        cls.client = PricingClient(url)

    @classmethod
    def tearDownClass(cls):
        cls.child.kill()

    def test_health(self):
        self.assertEqual(self.client.health()["status"], "ok")

    def test_computed_quote(self):
        q = self.client.quote(ORDER)
        self.assertEqual((q["subtotalCents"], q["totalCents"]), (10000, 9750))

    def test_batch(self):
        r = self.client.quote_batch([ORDER, dict(ORDER, orderId="INT-2", customerTier="standard")])
        self.assertEqual([x["totalCents"] for x in r], [9750, 10250])

    def test_negative_quantity_is_422(self):
        with self.assertRaises(PricingApiError) as ctx:
            self.client.quote(dict(ORDER, lines=[{"sku": "X", "quantity": -1, "unitCents": 5}]))
        self.assertEqual(ctx.exception.status, 422)
        self.assertTrue(any("quantity" in p for p in ctx.exception.problems))

    def test_missing_fields_is_422(self):
        with self.assertRaises(PricingApiError) as ctx:
            self.client.quote({"lines": []})
        self.assertEqual(ctx.exception.status, 422)
        self.assertGreaterEqual(len(ctx.exception.problems), 2)

    def test_non_json_is_400(self):
        self.assertEqual(self.client.raw("/quote", "not json")[0], 400)


if __name__ == "__main__":
    unittest.main()
