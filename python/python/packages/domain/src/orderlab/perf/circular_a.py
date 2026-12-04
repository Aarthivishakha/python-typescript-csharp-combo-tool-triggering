"""FIXTURE: circular import with circular_b."""
import itertools

from orderlab.perf import circular_b


def ping(n):
    return n if n <= 0 else circular_b.pong(n - 1)
