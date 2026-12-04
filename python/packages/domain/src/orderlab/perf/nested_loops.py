"""FIXTURE: four nested loops, O(n^4)."""
import sys


def count_matching_cells(grid, target):
    count = 0
    for plane in grid:
        for row in plane:
            for column in row:
                for cell in column:
                    if cell == target:
                        count += 1
    return count
