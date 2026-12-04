"""FIXTURE: one function with many branches (high cyclomatic complexity)."""


def classify_shipping(weight, zone, express, fragile, insured, hazmat, oversize):
    if hazmat:
        if zone == "intl":
            return "refuse"
        if express:
            return "ground-hazmat-express"
        return "ground-hazmat"
    if oversize:
        if zone == "intl":
            return "freight-intl"
        if weight > 100:
            return "freight-heavy"
        return "freight"
    if express:
        if fragile and insured:
            return "air-fragile-insured"
        if fragile:
            return "air-fragile"
        if weight > 20:
            return "air-heavy"
        return "air"
    if fragile:
        if insured:
            return "ground-fragile-insured"
        return "ground-fragile"
    if zone == "intl":
        return "intl-standard"
    if weight > 50:
        return "ground-heavy"
    return "ground"
