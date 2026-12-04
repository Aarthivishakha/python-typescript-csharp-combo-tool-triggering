"""pricing_client -- the Python side of the Python -> C# integration.

Calls the ASP.NET Core 8 OrderKit API (csharp/src/Api) over REST using only the
standard library. Routes: GET /health, POST /quote, POST /quote/batch.
400 = body is not JSON; 422 = JSON but invalid, with {"problems": [...]}.
"""
import json
import urllib.error
import urllib.parse
import urllib.request
from typing import Any, Dict, List, Optional, Tuple


class PricingApiError(Exception):
    def __init__(self, status: int, problems: List[str], message: str) -> None:
        super().__init__(message)
        self.status = status
        self.problems = problems


class PricingClient:
    def __init__(self, base_url: str, timeout: float = 10.0) -> None:
        self._base_url = base_url
        self._timeout = timeout

    def health(self) -> Dict[str, Any]:
        return self._call("GET", "/health")

    def quote(self, request: Dict[str, Any]) -> Dict[str, Any]:
        return self._call("POST", "/quote", request)

    def quote_batch(self, requests: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        return self._call("POST", "/quote/batch", {"quotes": requests})["results"]

    def raw(self, path: str, body: str) -> Tuple[int, str]:
        """Send a raw body, so callers can exercise the 400 (not JSON) path."""
        return self._send("POST", path, body)

    def _call(self, method: str, path: str, payload: Optional[Any] = None) -> Any:
        body = None if payload is None else json.dumps(payload)
        status, text = self._send(method, path, body)
        parsed = json.loads(text) if text else {}
        if status >= 400:
            raise PricingApiError(status, parsed.get("problems", []), parsed.get("error", "HTTP %d" % status))
        return parsed

    def _send(self, method: str, path: str, body: Optional[str]) -> Tuple[int, str]:
        url = urllib.parse.urljoin(self._base_url, path)
        data = None if body is None else body.encode("utf-8")
        req = urllib.request.Request(url, data=data, method=method, headers={"content-type": "application/json"})
        try:
            with urllib.request.urlopen(req, timeout=self._timeout) as res:
                return res.status, res.read().decode("utf-8")
        except urllib.error.HTTPError as err:
            return err.code, err.read().decode("utf-8")
