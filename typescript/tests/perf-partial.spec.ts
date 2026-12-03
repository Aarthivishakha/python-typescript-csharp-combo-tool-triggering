import { expect } from "chai";
import { totalsPerCustomer } from "../packages/domain/src/perf/n-plus-one";
import { countMatchingCells } from "../packages/domain/src/perf/nested-loops";
import { classifyShipping } from "../packages/domain/src/perf/high-complexity";

// Partial coverage on purpose: alloc-in-loop, race-condition and circular-* are NOT tested.
describe("perf fixtures (partial coverage)", () => {
  it("n-plus-one returns one total per id", async () => {
    const repo = { query: async () => ({ total: 7 }) };
    expect(await totalsPerCustomer(repo, ["a", "b"])).to.deep.equal([7, 7]);
  });
  it("nested-loops counts matches", () => {
    expect(countMatchingCells([[[[1, 2], [2]]]], 2)).to.equal(2);
  });
  it("high-complexity classifies", () => {
    expect(classifyShipping(0, "local", false, false, false)).to.equal("invalid");
    expect(classifyShipping(5, "national", false, true, true)).to.equal("nat-mid-fragile-insured");
  });
});
