"""Automated tests for Contextual Multilingual Mentor, Growth Tracker, Orders, Expenses, and Schemes."""

from __future__ import annotations

import subprocess
import sys
import time

import pytest
import requests

from backend.app.database.session import init_db

TEST_PORT = 8014
BASE_URL = f"http://127.0.0.1:{TEST_PORT}"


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


def test_multilingual_contextual_mentor(api_url):
    ctx = requests.get(f"{api_url}/api/mentor/context?language=en", timeout=5)
    assert ctx.status_code == 200
    ctx_data = ctx.json()
    assert len(ctx_data["suggested_questions"]) >= 3
    assert "latest_financial_summary" in ctx_data

    for lang, msg in [
        ("en", "How should I price my products and explain gross profit vs net profit?"),
        ("hi", "मेरे पहले 15 ग्राहक कैसे मिलें?"),
        ("mr", "माझ्या उत्पादनाची योग्य किंमत कशी ठरवावी?"),
    ]:
        res = requests.post(
            f"{api_url}/api/mentor/chat",
            json={"message": msg, "language": lang},
            timeout=10,
        )
        assert res.status_code == 200
        body = res.json()
        assert body["role"] == "assistant"
        assert body["language"] == lang
        assert len(body["content"]) > 30

    hist = requests.get(f"{api_url}/api/mentor/history", timeout=5)
    assert hist.status_code == 200
    assert len(hist.json()) >= 3


def test_growth_orders_expenses_summary_analytics(api_url):
    # Create an order
    o_res = requests.post(
        f"{api_url}/api/growth/orders",
        json={
            "customer_name": "Kavita Test",
            "customer_contact": "9800000000",
            "product_name": "Bridal Blouse",
            "quantity": 2,
            "unit_price": 1500,
            "order_status": "pending",
            "payment_status": "unpaid",
            "order_date": "2026-12-19",
        },
        timeout=5,
    )
    assert o_res.status_code == 200
    ord_data = o_res.json()
    assert ord_data["total_amount"] == 3000.0
    oid = ord_data["id"]

    # Update order status & payment status
    p_res = requests.patch(
        f"{api_url}/api/growth/orders/{oid}",
        json={"order_status": "delivered", "payment_status": "paid"},
        timeout=5,
    )
    assert p_res.status_code == 200
    assert p_res.json()["order_status"] == "delivered"
    assert p_res.json()["payment_status"] == "paid"

    # Record an expense
    e_res = requests.post(
        f"{api_url}/api/growth/expenses",
        json={
            "category": "Raw Materials",
            "description": "Silk lining fabric",
            "amount": 900,
            "expense_date": "2026-12-19",
        },
        timeout=5,
    )
    assert e_res.status_code == 200
    eid = e_res.json()["id"]

    # Record milestone
    m_res = requests.post(
        f"{api_url}/api/growth/milestones",
        json={"title": "First paid bridal blouse order", "category": "Sales"},
        timeout=5,
    )
    assert m_res.status_code == 200

    # Summary & Analytics reflect actual recorded figures
    sum_res = requests.get(f"{api_url}/api/growth/summary", timeout=5)
    assert sum_res.status_code == 200
    sdata = sum_res.json()
    assert sdata["data_classification"] == "actual-recorded"
    assert sdata["total_revenue"] >= 3000.0
    assert sdata["total_expenses"] >= 900.0
    assert sdata["order_count"] >= 1

    ana_res = requests.get(f"{api_url}/api/growth/analytics", timeout=5)
    assert ana_res.status_code == 200
    adata = ana_res.json()
    assert adata["data_classification"] == "actual-recorded"
    assert len(adata["monthly_performance"]) >= 1
    assert any(p["product"] == "Bridal Blouse" for p in adata["product_sales"])
    assert any(c["category"] == "Raw Materials" for c in adata["expense_breakdown"])

    # Cleanup test rows
    requests.delete(f"{api_url}/api/growth/orders/{oid}", timeout=5)
    requests.delete(f"{api_url}/api/growth/expenses/{eid}", timeout=5)


def test_schemes_honest_metadata(api_url):
    res = requests.get(f"{api_url}/api/schemes", timeout=5)
    assert res.status_code == 200
    schemes = res.json()
    assert len(schemes) >= 6
    for s in schemes:
        assert s["official_url"].startswith("https://")
        assert len(s["benefits"]) >= 1
        assert len(s["required_documents"]) >= 1
        assert s["last_verified_date"]
        assert "verify" in s["last_verified_date"].lower() or "register directly" in s["last_verified_date"].lower()
