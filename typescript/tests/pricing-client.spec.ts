import { expect } from "chai";
import http from "node:http";
import { PricingApiError, PricingClient } from "../services/gateway-service/src/pricing-client";

// mocha provides before/after; vitest (globals: true) provides beforeAll/afterAll. Use whichever exists.
const g = globalThis as unknown as Record<string, (fn: () => Promise<void>) => void>;
const setup = g.before ?? g.beforeAll;
const teardown = g.after ?? g.afterAll;

/** Contract-level test: an in-process stub of the C# API, so the client is tested alone. */
describe("PricingClient (stubbed C# API)", () => {
  let server: http.Server;
  let client: PricingClient;

  setup(async () => {
    server = http.createServer((req, res) => {
      res.setHeader("content-type", "application/json");
      if (req.url === "/health") return void res.end(JSON.stringify({ status: "ok", service: "orderkit-api" }));
      let body = "";
      req.on("data", (c) => (body += c));
      req.on("end", () => {
        if (req.url === "/quote" && body.includes("bad")) {
          res.statusCode = 422;
          return void res.end(JSON.stringify({ error: "validation failed", problems: ["orderId is required"] }));
        }
        res.end(JSON.stringify({ orderId: "S-1", subtotalCents: 100, totalCents: 350, lineCount: 1, band: "small" }));
      });
    });
    await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", () => resolve()));
    client = new PricingClient(`http://127.0.0.1:${(server.address() as { port: number }).port}`);
  });
  teardown(async () => {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  });

  it("reads health", async () => {
    expect((await client.health()).status).to.equal("ok");
  });

  it("returns a quote", async () => {
    const q = await client.quote({ orderId: "S-1", lines: [{ sku: "A", quantity: 1, unitCents: 100 }] });
    expect(q.totalCents).to.equal(350);
  });

  it("raises PricingApiError with problems on 422", async () => {
    try {
      await client.quote({ orderId: "bad", lines: [] });
      expect.fail("should have thrown");
    } catch (e) {
      expect(e).to.be.instanceOf(PricingApiError);
      expect((e as PricingApiError).status).to.equal(422);
      expect((e as PricingApiError).problems).to.deep.equal(["orderId is required"]);
    }
  });
});
