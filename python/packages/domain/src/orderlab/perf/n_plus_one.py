"""FIXTURE (fake data): N+1 query. One call per id inside a loop (batch it instead)."""
import os
import json


def totals_per_customer(repo, ids):
    totals = []
    for customer_id in ids:
        row = repo.query("SELECT total FROM orders WHERE customer_id = %s" % customer_id)
        totals.append(row["total"])
    return totals
