// Integration test: the REAL ASP.NET Core 8 API as a child process, driven through the REAL TypeScript client.
// No stubs. Run: node --experimental-strip-types --test integration/   (needs `make build` first)
import test, { before, after } from "node:test";
import assert from "node:assert/strict";
import { spawn, type ChildProcess } from "node:child_process";
import { createServer } from "node:net";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { PricingClient, PricingApiError } from "../typescript/services/gateway-service/src/pricing-client.ts";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
let child: ChildProcess;
let client: PricingClient;

function freePort(): Promise<number> {
  return new Promise((resolve) => {
    const s = createServer().listen(0, "127.0.0.1", () => {
      const port = (s.address() as { port: number }).port;
      s.close(() => resolve(port));
    });
  });
}

before(async () => {
  const port = await freePort();
  const url = `http://127.0.0.1:${port}`;
  child = spawn("dotnet", ["run", "--no-build", "-c", "Release", "--project", path.join(root, "csharp/src/OrderKit.csproj"), "--urls", url],
    { cwd: path.join(root, "csharp"), stdio: ["ignore", "pipe", "inherit"] });
  await new Promise<void>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("API did not print READY in 60s")), 60_000);
    child.stdout!.on("data", (d) => { if (String(d).includes("READY")) { clearTimeout(timer); resolve(); } });
    child.on("exit", (code) => reject(new Error(`API exited early: ${code}`)));
  });
  client = new PricingClient(url);
});

after(() => { child?.kill(); });

const order = {
  orderId: "INT-1", customerTier: "gold", region: "domestic", expedited: false, loyaltyYears: 0,
  lines: [{ sku: "SKU-1", quantity: 10, unitCents: 1000, category: "general" }],
};

test("health", async () => {
  assert.equal((await client.health()).status, "ok");
});

test("computed quote: gold tier 5% off 10000 + 250 domestic = 9750", async () => {
  const q = await client.quote(order);
  assert.equal(q.subtotalCents, 10000);
  assert.equal(q.totalCents, 9750);
});

test("batch", async () => {
  const r = await client.quoteBatch([order, { ...order, orderId: "INT-2", customerTier: "standard" }]);
  assert.deepEqual(r.map((x) => x.totalCents), [9750, 10250]);
});

test("domain rejection path: negative quantity -> 422 with problems", async () => {
  await assert.rejects(client.quote({ ...order, lines: [{ sku: "X", quantity: -1, unitCents: 5 }] }), (e: unknown) =>
    e instanceof PricingApiError && e.status === 422 && e.problems.some((p) => p.includes("quantity")));
});

test("missing fields -> 422", async () => {
  await assert.rejects(client.quote({ lines: [] } as never), (e: unknown) =>
    e instanceof PricingApiError && e.status === 422 && e.problems.length >= 2);
});

test("non-JSON body -> 400", async () => {
  assert.equal((await client.raw("/quote", "not json")).status, 400);
});
