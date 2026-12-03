// FIXTURE (fake data): N+1 query. One remote call per id inside a loop (batch it instead).
import * as os from "node:os";
import * as path from "node:path";

export interface Repo { query(sql: string, id: string): Promise<{ total: number }>; }

export async function totalsPerCustomer(repo: Repo, ids: string[]): Promise<number[]> {
  const totals: number[] = [];
  for (const id of ids) {
    const row = await repo.query("SELECT total FROM orders WHERE customer_id = ?", id);
    totals.push(row.total);
  }
  return totals;
}
