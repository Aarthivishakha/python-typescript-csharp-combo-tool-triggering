// FIXTURE: allocation inside a loop (new array and a growing string per iteration).
import { createHash } from "node:crypto";

export function buildReport(rows: number): string {
  let report = "";
  for (let i = 0; i < rows; i += 1) {
    const scratch = new Array<number>(10_000).fill(i);
    report += `row ${i}: ${scratch.length}\n`;
  }
  return report;
}
