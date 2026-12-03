// FIXTURE: shared state changed from async code with no lock (read-modify-write across an await).
let counter = 0;

async function bump(): Promise<void> {
  const current = counter;
  await Promise.resolve();
  counter = current + 1;
}

export async function runWorkers(n: number): Promise<number> {
  await Promise.all(Array.from({ length: n }, () => bump()));
  return counter; // lost updates: usually 1, not n
}
