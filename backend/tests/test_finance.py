"""Unit and HTTP integration tests for UdyamSakhi Business Simulator & Financial Intelligence."""

from __future__ import annotations

import subprocess
import sys
import time

import pytest
import requests

from backend.app.database.session import init_db
from backend.app.services.finance_engine import (
    calculate_break_even,
    calculate_pricing,
    calculate_startup_cost,
    simulate_business_finance,
)

TEST_PORT = 8012
BASE_URL = f"http://127.0.0.1:{TEST_PORT}"


def test_startup_cost_known_case_and_zero():
    res = calculate_startup_cost(
        "Test Boutique",
        [
            {"key": "equipment", "label": "Equipment", "amount": 10000},
            {"key": "raw_materials", "label": "Raw Materials", "amount": 6000},
            {"key": "packaging", "label": "Packaging", "amount": 4000},
        ],
    )
    assert res["total_startup_investment"] == 20000.0
    assert res["largest_cost_category"] == "Equipment"
    shares = {b["key"]: b["share_pct"] for b in res["breakdown"]}
    assert shares["equipment"] == 50.0
    assert shares["raw_materials"] == 30.0
    assert shares["packaging"] == 20.0

    # Zero expenses edge case
    zero = calculate_startup_cost("Zero Start", [{"key": "equipment", "label": "Equipment", "amount": 0}])
    assert zero["total_startup_investment"] == 0.0
    assert zero["breakdown"][0]["share_pct"] == 0.0


def test_pricing_known_math_and_zero_cost():
    # Batch of 10, total cost = 1000 -> unit cost = 100, margin = 20% -> price = 100 / 0.8 = 125
    res = calculate_pricing(
        business_name="Millet Laddoo",
        raw_material_cost=500,
        labour_cost=250,
        packaging_cost=150,
        transportation_cost=50,
        other_expenses=50,
        batch_size=10,
        desired_margin_pct=20,
    )
    assert res["total_production_cost"] == 1000.0
    assert res["cost_per_product"] == 100.0
    assert res["suggested_selling_price"] == 125.0
    assert res["profit_per_sale"] == 25.0
    assert res["achieved_margin_pct"] == 20.0
    assert res["markup_pct"] == 25.0

    # Zero cost edge case
    zero = calculate_pricing(
        business_name="Free Demo",
        raw_material_cost=0,
        labour_cost=0,
        packaging_cost=0,
        transportation_cost=0,
        other_expenses=0,
        batch_size=5,
        desired_margin_pct=30,
    )
    assert zero["suggested_selling_price"] == 0.0
    assert zero["profit_per_sale"] == 0.0


def test_break_even_achievable_known_math():
    # Fixed = 6000, price = 200, var = 100 -> contribution = 100
    # Monthly break-even = 6000 / 100 = 60 units
    # At 100 units/mo -> net = 100*100 - 6000 = 4000/mo
    # Startup = 20000 -> recovery = 20000 / 4000 = 5.0 months
    res = calculate_break_even(
        business_name="Tiffin Studio",
        startup_investment=20000,
        monthly_fixed_costs=6000,
        selling_price=200,
        variable_cost_per_unit=100,
        expected_monthly_units=100,
    )
    assert res["achievable"] is True
    assert res["contribution_per_unit"] == 100.0
    assert res["monthly_break_even_units"] == 60
    assert res["monthly_break_even_revenue"] == 12000.0
    assert res["monthly_net_profit_at_expected"] == 4000.0
    assert res["investment_recovery_months"] == 5.0


def test_break_even_zero_and_negative_contribution():
    zero_cm = calculate_break_even(
        business_name="Zero CM",
        startup_investment=10000,
        monthly_fixed_costs=3000,
        selling_price=150,
        variable_cost_per_unit=150,
        expected_monthly_units=50,
    )
    assert zero_cm["achievable"] is False
    assert zero_cm["monthly_break_even_units"] is None
    assert "cannot be achieved" in zero_cm["explanation"].lower()

    neg_cm = calculate_break_even(
        business_name="Loss Per Unit",
        startup_investment=10000,
        monthly_fixed_costs=3000,
        selling_price=100,
        variable_cost_per_unit=140,
        expected_monthly_units=50,
    )
    assert neg_cm["achievable"] is False
    assert neg_cm["contribution_per_unit"] == -40.0
    assert neg_cm["monthly_net_profit_at_expected"] == -5000.0


def test_high_operating_expenses_and_small_budget():
    high_op = simulate_business_finance(
        business_name="High Rent Shop",
        startup_investment=1500,
        expected_orders=40,
        selling_price=200,
        production_cost_per_unit=100,
        monthly_operating_expenses=15000,
    )
    assert high_op["monthly_revenue"] == 8000.0
    assert high_op["gross_profit"] == 4000.0
    assert high_op["net_profit"] == -11000.0
    assert high_op["is_profitable"] is False
    assert high_op["break_even"]["investment_recovery_months"] is None


def test_price_and_volume_changes_and_scenarios():
    low = simulate_business_finance(
        business_name="Candle Studio",
        startup_investment=10000,
        expected_orders=50,
        selling_price=250,
        production_cost_per_unit=120,
        monthly_operating_expenses=2000,
    )
    high = simulate_business_finance(
        business_name="Candle Studio",
        startup_investment=10000,
        expected_orders=120,
        selling_price=300,
        production_cost_per_unit=120,
        monthly_operating_expenses=2000,
    )
    assert high["net_profit"] > low["net_profit"]
    sc = {s["name"]: s for s in high["scenarios"]}
    assert sc["Conservative"]["net_profit"] < sc["Moderate"]["net_profit"] < sc["Optimistic"]["net_profit"]
    assert "hypothetical" in sc["Conservative"]["label"].lower()


@pytest.fixture(scope="module")
def api_url():
    init_db()
    proc = subprocess.Popen(
        [sys.executable, "-m", "uvicorn", "backend.app.main:app", "--host", "127.0.0.1", "--port", str(TEST_PORT)],
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
    )
    try:
        for _ in range(40):
            try:
                r = requests.get(f"{BASE_URL}/api/health", timeout=1)
                if r.status_code == 200:
                    break
            except Exception:
                time.sleep(0.25)
        yield BASE_URL
    finally:
        proc.terminate()
        try:
            proc.wait(timeout=5)
        except subprocess.TimeoutExpired:
            proc.kill()


def test_finance_api_endpoints_and_persistence(api_url):
    sc_res = requests.post(
        f"{api_url}/api/finance/startup-cost",
        json={
            "business_name": "API Test Bakery",
            "items": [
                {"key": "equipment", "label": "Oven", "amount": 12000},
                {"key": "raw_materials", "label": "Flour & Sugar", "amount": 3000},
            ],
            "save_scenario": True,
        },
        timeout=5,
    )
    assert sc_res.status_code == 200
    assert sc_res.json()["total_startup_investment"] == 15000.0
    saved_id = sc_res.json()["scenario_id"]
    assert saved_id is not None

    pr_res = requests.post(
        f"{api_url}/api/finance/pricing",
        json={
            "business_name": "API Test Cake",
            "raw_material_cost": 400,
            "labour_cost": 200,
            "packaging_cost": 100,
            "transportation_cost": 50,
            "other_expenses": 50,
            "batch_size": 8,
            "desired_margin_pct": 25,
        },
        timeout=5,
    )
    assert pr_res.status_code == 200
    assert pr_res.json()["cost_per_product"] == 100.0
    assert pr_res.json()["suggested_selling_price"] == 133.33

    be_res = requests.post(
        f"{api_url}/api/finance/break-even",
        json={
            "business_name": "API Test Zero Margin",
            "startup_investment": 10000,
            "monthly_fixed_costs": 2000,
            "selling_price": 100,
            "variable_cost_per_unit": 100,
            "expected_monthly_units": 30,
        },
        timeout=5,
    )
    assert be_res.status_code == 200
    assert be_res.json()["achievable"] is False

    sim_res = requests.post(
        f"{api_url}/api/finance/simulate",
        json={
            "business_name": "API Test Bakery",
            "startup_investment": 15000,
            "expected_orders": 100,
            "selling_price": 250,
            "production_cost_per_unit": 120,
            "monthly_operating_expenses": 5000,
            "save_scenario": True,
        },
        timeout=5,
    )
    assert sim_res.status_code == 200
    sim_data = sim_res.json()
    assert sim_data["monthly_revenue"] == 25000.0
    assert sim_data["gross_profit"] == 13000.0
    assert sim_data["net_profit"] == 8000.0
    assert len(sim_data["scenarios"]) == 3

    # Verify persistence & cleanup
    listed = requests.get(f"{api_url}/api/finance/scenarios", timeout=5)
    assert listed.status_code == 200
    assert any(s["id"] == saved_id for s in listed.json())

    requests.delete(f"{api_url}/api/finance/scenarios/{saved_id}", timeout=5)
    requests.delete(f"{api_url}/api/finance/scenarios/{sim_data['scenario_id']}", timeout=5)
