"""Partial coverage on purpose: n_plus_one, nested_loops and high_complexity are covered;
alloc_in_loop, race_condition and circular_* are not."""
from orderlab.perf.high_complexity import classify_shipping
from orderlab.perf.n_plus_one import totals_per_customer
from orderlab.perf.nested_loops import count_matching_cells


class _Repo:
    def query(self, sql):
        return {"total": 5}


def test_n_plus_one_returns_a_total_per_id():
    assert totals_per_customer(_Repo(), ["a", "b"]) == [5, 5]


def test_nested_loops_count():
    assert count_matching_cells([[[[1, 2], [2]]]], 2) == 2


def test_classify_shipping_branches():
    assert classify_shipping(10, "us", False, False, False, False, False) == "ground"
    assert classify_shipping(10, "intl", False, False, False, True, False) == "refuse"
    assert classify_shipping(120, "us", False, False, False, False, True) == "freight-heavy"
