/**
 * pricing-client -- the TypeScript side of the TS -> C# integration.
 *
 * Calls the ASP.NET Core 8 OrderKit API (csharp/src/Api) over REST using only
 * Node's built-in http module. Routes: GET /health, POST /quote, POST /quote/batch.
 */
import http from "node:http";

export interface QuoteLine { sku: string; quantity: number; unitCents: number; category?: string }
export interface QuoteRequest {
  orderId: string; customerTier?: string; region?: string;
  expedited?: boolean; loyaltyYears?: number; lines: QuoteLine[];
}
export interface QuoteResponse {
  orderId: string; subtotalCents: number; totalCents: number; lineCount: number; band: string;
}

export class PricingApiError extends Error {
  readonly status: number;
  readonly problems: string[];
  constructor(status: number, problems: string[], message: string) {
    super(message);
    this.status = status;
    this.problems = problems;
    this.name = "PricingApiError";
  }
}

export class PricingClient {
  private readonly baseUrl: string;
  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  health(): Promise<{ status: string; service: string }> {
    return this.call("GET", "/health");
  }

  quote(request: QuoteRequest): Promise<QuoteResponse> {
    return this.call("POST", "/quote", request);
  }

  async quoteBatch(requests: QuoteRequest[]): Promise<QuoteResponse[]> {
    const body = await this.call<{ results: QuoteResponse[] }>("POST", "/quote/batch", { quotes: requests });
    return body.results;
  }

  /** Sends a raw body, so callers can exercise the 400 (not JSON) path. */
  raw(path: string, body: string): Promise<{ status: number; body: string }> {
    return this.send("POST", path, body);
  }

  private async call<T>(method: string, path: string, payload?: unknown): Promise<T> {
    const res = await this.send(method, path, payload === undefined ? undefined : JSON.stringify(payload));
    const parsed = res.body ? JSON.parse(res.body) : {};
    if (res.status >= 400) {
      throw new PricingApiError(res.status, parsed.problems ?? [], parsed.error ?? `HTTP ${res.status}`);
    }
    return parsed as T;
  }

  private send(method: string, path: string, body?: string): Promise<{ status: number; body: string }> {
    return new Promise((resolve, reject) => {
      const url = new URL(path, this.baseUrl);
      const req = http.request(url, { method, headers: { "content-type": "application/json" } }, (res) => {
        let data = "";
        res.on("data", (c) => (data += c));
        res.on("end", () => resolve({ status: res.statusCode ?? 0, body: data }));
      });
      req.on("error", reject);
      if (body !== undefined) req.write(body);
      req.end();
    });
  }
}
