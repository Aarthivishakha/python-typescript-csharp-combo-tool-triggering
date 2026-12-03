import { expect } from "chai";
import { OrderService } from "../packages/domain/src/services/order-service";
import { RetailOrderProcessor } from "../packages/domain/src/services/retail-order-processor";
import { WholesaleOrderProcessor } from "../packages/domain/src/services/wholesale-order-processor";
import type { OrderRecord } from "../packages/domain/src/models/order-record";

const BOOK: OrderRecord[] = [
  {
    id: "R-1",
    channel: "retail",
    tier: "gold",
    lines: [{ sku: "A", quantity: 2, unitPrice: 30 }],
    placedAt: "2026-02-01T00:00:00.000Z",
  },
  {
    id: "W-1",
    channel: "wholesale",
    tier: "silver",
    lines: [{ sku: "B", quantity: 120, unitPrice: 9 }],
    placedAt: "2026-02-01T00:00:00.000Z",
  },
  {
    id: "P-1",
    channel: "partner",
    tier: "bronze",
    lines: [{ sku: "C", quantity: 5, unitPrice: 20 }],
    placedAt: "2026-02-01T00:00:00.000Z",
  },
];

describe("channel processors (the duplication fixture pair)", () => {
  it("retail processor takes only retail orders", () => {
    const p = new RetailOrderProcessor(new OrderService());
    expect(p.process(BOOK)).to.have.length(1);
    expect(p.summarise().count).to.equal(1);
  });

  it("wholesale processor takes only wholesale orders", () => {
    const p = new WholesaleOrderProcessor(new OrderService());
    expect(p.process(BOOK)).to.have.length(1);
    expect(p.summarise().count).to.equal(1);
  });

  it("uses a default order service when no service is supplied", () => {
    const retail = new RetailOrderProcessor();
    const wholesale = new WholesaleOrderProcessor();
    expect(retail.process([BOOK[0]])).to.have.length(1);
    expect(wholesale.process([BOOK[1]])).to.have.length(1);
    expect(retail.summarise().count).to.equal(1);
    expect(wholesale.summarise().count).to.equal(1);
  });

  it("both summarise to the same shape -- they are structural twins", () => {
    const r = new RetailOrderProcessor(new OrderService());
    const w = new WholesaleOrderProcessor(new OrderService());
    r.process(BOOK);
    w.process(BOOK);
    expect(Object.keys(r.summarise()).sort()).to.deep.equal(Object.keys(w.summarise()).sort());
  });

  it("reset clears accumulated state", () => {
    const p = new RetailOrderProcessor(new OrderService());
    p.process(BOOK);
    p.reset();
    expect(p.summarise().count).to.equal(0);
    expect(p.summarise().gross).to.equal(0);
  });

  it("skips empty input and counts zero-value retail orders as rejected", () => {
    const p = new RetailOrderProcessor(new OrderService());
    expect(p.process([])).to.deep.equal([]);
    expect(
      p.process([
        {
          ...BOOK[0],
          lines: [{ sku: "FREE", quantity: 1, unitPrice: 0 }],
        },
      ]),
    ).to.deep.equal([]);
    expect(p.summarise()).to.deep.equal({ count: 0, gross: 0, net: 0, rejected: 1 });
  });

  it("skips empty input and counts zero-value wholesale orders as rejected", () => {
    const p = new WholesaleOrderProcessor(new OrderService());
    expect(p.process([])).to.deep.equal([]);
    expect(
      p.process([
        {
          ...BOOK[1],
          lines: [{ sku: "FREE", quantity: 1, unitPrice: 0 }],
        },
      ]),
    ).to.deep.equal([]);
    expect(p.summarise()).to.deep.equal({ count: 0, gross: 0, net: 0, rejected: 1 });
  });

  it("rejects an order whose priced total overflows, on both channels", () => {
    const overflow = [{ sku: "HUGE", quantity: Number.MAX_VALUE, unitPrice: 2 }];
    const retail = new RetailOrderProcessor(new OrderService());
    const wholesale = new WholesaleOrderProcessor(new OrderService());
    expect(retail.process([{ ...BOOK[0], lines: overflow }])).to.deep.equal([]);
    expect(wholesale.process([{ ...BOOK[1], lines: overflow }])).to.deep.equal([]);
    expect(retail.summarise()).to.deep.equal({ count: 0, gross: 0, net: 0, rejected: 1 });
    expect(wholesale.summarise()).to.deep.equal({ count: 0, gross: 0, net: 0, rejected: 1 });
  });

  it("keeps both summaries unchanged when a returned order is edited", () => {
    const retail = new RetailOrderProcessor(new OrderService());
    const wholesale = new WholesaleOrderProcessor(new OrderService());
    const [fromRetail] = retail.process([BOOK[0]]);
    const [fromWholesale] = wholesale.process([BOOK[1]]);
    const before = [retail.summarise(), wholesale.summarise()];
    Object.assign(fromRetail, { total: 0 });
    Object.assign(fromWholesale, { total: 0 });
    expect([retail.summarise(), wholesale.summarise()]).to.deep.equal(before);
  });

  it("reset clears wholesale accepted and rejected state", () => {
    const p = new WholesaleOrderProcessor(new OrderService());
    p.process([BOOK[1]]);
    p.process([{ ...BOOK[1], lines: [{ sku: "FREE", quantity: 1, unitPrice: 0 }] }]);
    p.reset();
    expect(p.summarise()).to.deep.equal({ count: 0, gross: 0, net: 0, rejected: 0 });
  });
});
