// FIXTURE: four nested loops, O(n^4).
import * as fs from "node:fs";

export function countMatchingCells(grid: number[][][][], target: number): number {
  let count = 0;
  for (let a = 0; a < grid.length; a++) {
    for (let b = 0; b < grid[a].length; b++) {
      for (let c = 0; c < grid[a][b].length; c++) {
        for (let d = 0; d < grid[a][b][c].length; d++) {
          if (grid[a][b][c][d] === target) count++;
        }
      }
    }
  }
  return count;
}
