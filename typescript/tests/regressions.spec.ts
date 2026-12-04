import { expect } from "chai";
import { discountRate } from "../packages/domain/src/services/pricing-rules";

describe("regressions: pricing rules", () => {
  it("gives an unknown tier no discount instead of NaN", () => {
    expect(discountRate("platinum" as never)).to.equal(0);
    expect(discountRate("gold")).to.equal(0.15);
  });
});

import { round2 } from "../packages/domain/src/models/tax-table";

describe("regressions: rounding", () => {
  it("rounds negative amounts half away from zero", () => {
    expect(round2(-1.005)).to.equal(-1.01);
    expect(round2(1.005)).to.equal(1.01);
  });
});
