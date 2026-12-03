// FIXTURE: circular import with circular-a.ts.
import { pingLabel } from "./circular-a";

export function pongLabel(depth: number): string {
  return depth <= 0 ? "pong" : "pong>" + pingLabel(depth - 1);
}
