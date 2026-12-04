"""FIXTURE: allocation inside a loop (string concatenation and a new list per iteration)."""
import hashlib


def build_report(rows):
    report = ""
    for row in rows:
        parts = []
        parts.append(str(row))
        parts.append(str(len(parts)))
        report = report + ",".join(parts) + "\n"
    return report
