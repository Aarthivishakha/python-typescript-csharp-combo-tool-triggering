"""Regression tests for the input-handling fixes."""
import pytest

from orderlab.services.pricing_rules import PricingRules


def test_promo_code_ignores_surrounding_whitespace():
    assert PricingRules().promo_discount("  spring10 ") == 0.10


def test_negative_discount_cap_is_rejected():
    with pytest.raises(ValueError):
        PricingRules(max_combined=-0.1)


def test_volume_bonus_rejects_negative_units():
    with pytest.raises(ValueError):
        PricingRules().volume_bonus(-1)
