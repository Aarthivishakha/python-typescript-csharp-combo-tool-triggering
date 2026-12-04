"""FIXTURE: circular import with circular_a."""
from orderlab.perf import circular_a


def pong(n):
    return n if n <= 0 else circular_a.ping(n - 1)
