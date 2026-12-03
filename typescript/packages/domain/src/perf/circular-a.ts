// FIXTURE: circular import with circular-b.ts.
import { pongLabel } from "./circular-b";
import * as util from "node:util";

export function pingLabel(depth: number): string {
  return depth <= 0 ? "ping" : "ping>" + pongLabel(depth - 1);
}
