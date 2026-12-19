"""End-to-end 12-step user journey, security headers, and AI rate-limit/timeout reliability tests."""

from __future__ import annotations

import subprocess
import sys
import time
import urllib.error
from io import BytesIO
from unittest.mock import MagicMock, patch

import pytest
import requests

from backend.app.database.session import init_db
from backend.app.services import opportunity_ai_service as opp_ai

TEST_PORT = 8015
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


def test_complete_12_step_user_journey(api_url):
    # 1. Health (/health & /api/health) & security headers
    root_h = requests.get(f"{api_url}/health", timeout=5)
    assert root_h.status_code == 200
    assert root_h.json()["status"] == "ok"
    assert "connected" in root_h.json()["database"]

    h = requests.get(f"{api_url}/api/health", timeout=5)
    assert h.status_code == 200
    assert h.headers.get("x-content-type-options") == "nosniff"
    assert h.headers.get("x-frame-options") == "DENY"
    assert h.headers.get("referrer-policy") == "strict-origin-when-cross-origin"

    # 2–3. Onboarding profile
    prof = requests.post(
        f"{api_url}/api/profile",
        json={
            "name": "Priya Kulkarni",
            "skills": ["Tailoring", "Embroidery", "Fashion Designing"],
            "interests": ["Ethnic Wear & Boutique"],
            "budget": 30000,
            "location": "Pune, Maharashtra",
            "preferred_language": "en",
            "business_preferences": {"work_mode": "home-based"},
        },
        timeout=5,
    )
    assert prof.status_code == 200

    # 4–5. Generate & save opportunity
    opp_res = requests.post(
        f"{api_url}/api/opportunities/generate",
        json={
            "skills": ["Tailoring", "Embroidery", "Fashion Designing"],
            "experience_level": "intermediate",
            "interests": ["Ethnic Wear & Boutique"],
            "budget": 30000,
            "location": "Pune, Maharashtra",
            "preferred_language": "en",
            "working_hours": "15–25 hrs/week",
            "business_preference": "home-based",
        },
        timeout=10,
    )
    assert opp_res.status_code == 200
    opps = opp_res.json()["opportunities"]
    selected = opps[0]
    save_opp = requests.patch(f"{api_url}/api/opportunities/{selected['id']}/save", json={"is_saved": True}, timeout=5)
    assert save_opp.status_code == 200 and save_opp.json()["is_saved"] is True

    # 6–7. Startup cost & financial scenario simulation
    sc = requests.post(
        f"{api_url}/api/finance/startup-cost",
        json={
            "business_name": selected["business_name"],
            "items": [
                {"key": "equipment", "label": "Sewing Machine", "amount": 14000},
                {"key": "raw_materials", "label": "Fabrics & Zari", "amount": 6000},
            ],
            "save_scenario": True,
        },
        timeout=5,
    )
    assert sc.status_code == 200 and sc.json()["total_startup_investment"] == 20000

    sim = requests.post(
        f"{api_url}/api/finance/simulate",
        json={
            "business_name": selected["business_name"],
            "startup_investment": 20000,
            "expected_orders": 20,
            "selling_price": 1800,
            "production_cost_per_unit": 700,
            "monthly_operating_expenses": 4000,
            "save_scenario": True,
        },
        timeout=5,
    )
    assert sim.status_code == 200 and sim.json()["net_profit"] == 18000.0

    # 8. 30-day roadmap generation & task completion
    rm = requests.post(
        f"{api_url}/api/roadmap/generate",
        json={
            "business_name": selected["business_name"],
            "business_category": "Tailoring & Fashion Boutique",
            "target_audience": "Brides & families",
            "budget": 30000,
            "language": "en",
        },
        timeout=10,
    )
    assert rm.status_code == 200
    plan = rm.json()
    first_task = plan["tasks"][0]
    requests.patch(f"{api_url}/api/roadmap/tasks/{first_task['id']}", json={"status": "done"}, timeout=5)

    # 9. Brand Studio
    brand = requests.post(
        f"{api_url}/api/brand/generate",
        json={
            "business_category": "Tailoring & Fashion Boutique",
            "business_description": selected["business_description"],
            "target_audience": "Brides & families",
            "brand_personality": "Warm & Trustworthy",
            "preferred_language": "en",
        },
        timeout=10,
    )
    assert brand.status_code == 200
    brand_name = brand.json()["names"][0]["name"]

    # 10. Marketing Studio
    mk = requests.post(
        f"{api_url}/api/marketing/generate",
        json={
            "brand_name": brand_name,
            "business_category": "Tailoring & Fashion Boutique",
            "product_service": selected["business_name"],
            "audience": "Brides & families",
            "content_type": "WhatsApp promotional message",
            "platform": "WhatsApp",
            "tone": "Friendly",
            "content_length": "Medium",
            "goal": "First 20 bookings",
            "language": "en",
        },
        timeout=10,
    )
    assert mk.status_code == 200

    # 11. Contextual AI Mentor uses roadmap + simulator + venture
    m_ctx = requests.get(f"{api_url}/api/mentor/context?language=en", timeout=5)
    assert m_ctx.status_code == 200
    assert m_ctx.json()["latest_financial_summary"] is not None
    m_chat = requests.post(
        f"{api_url}/api/mentor/chat",
        json={"message": "How do I price my bridal blouses?", "language": "en"},
        timeout=10,
    )
    assert m_chat.status_code == 200

    # 12. Growth tracking & dashboard aggregation
    ord_r = requests.post(
        f"{api_url}/api/growth/orders",
        json={
            "customer_name": "Sunita R.",
            "product_name": "Custom Bridal Blouse",
            "quantity": 1,
            "unit_price": 1800,
            "order_status": "delivered",
            "payment_status": "paid",
        },
        timeout=5,
    )
    assert ord_r.status_code == 200
    dash = requests.get(f"{api_url}/api/dashboard", timeout=5)
    assert dash.status_code == 200
    djson = dash.json()
    assert djson["roadmap_summary"]["total"] == 12
    assert djson["roadmap_summary"]["done"] == 1
    assert djson["financial_summary"]["has_actual_records"] is True
    assert djson["financial_summary"]["total_orders"] >= 1
    assert "active_business_title" in djson

    # Cleanup synthetic test records created by this E2E run
    requests.delete(f"{api_url}/api/growth/orders/{ord_r.json()['id']}", timeout=5)
    requests.delete(f"{api_url}/api/marketing/{mk.json()['id']}", timeout=5)
    requests.delete(f"{api_url}/api/finance/scenarios/{sc.json()['scenario_id']}", timeout=5)
    requests.delete(f"{api_url}/api/finance/scenarios/{sim.json()['scenario_id']}", timeout=5)
    for o in opps:
        requests.delete(f"{api_url}/api/opportunities/{o['id']}", timeout=5)


def test_ai_rate_limit_429_and_timeout_fallbacks():
    fake_settings = MagicMock(ai_enabled=True, GEMINI_API_KEY="fake-key", GEMINI_MODEL="gemini-2.0-flash")

    http_429 = urllib.error.HTTPError(
        url="https://generativelanguage.googleapis.com",
        code=429,
        msg="Too Many Requests",
        hdrs=None,
        fp=BytesIO(b"{}"),
    )
    with patch.object(opp_ai, "get_settings", return_value=fake_settings), patch(
        "backend.app.services.opportunity_ai_service.urllib.request.urlopen",
        side_effect=http_429,
    ):
        res_429 = opp_ai.generate_opportunities(
            skills=["Tailoring"],
            experience_level="beginner",
            interests=["Fashion"],
            budget=20000,
            location="Pune",
            preferred_language="en",
            working_hours="15–25 hrs/week",
            business_preference="home-based",
        )
        assert res_429["is_demo"] is True
        assert "rate_limited" in res_429["data_source_note"]

    with patch.object(opp_ai, "get_settings", return_value=fake_settings), patch(
        "backend.app.services.opportunity_ai_service.urllib.request.urlopen",
        side_effect=TimeoutError("Timed out"),
    ):
        res_to = opp_ai.generate_opportunities(
            skills=["Cooking"],
            experience_level="beginner",
            interests=["Food"],
            budget=15000,
            location="Mumbai",
            preferred_language="en",
            working_hours="15–25 hrs/week",
            business_preference="home-based",
        )
        assert res_to["is_demo"] is True
        assert "timeout" in res_to["data_source_note"]


def test_database_url_normalization_for_postgres():
    from backend.app.core.config import normalize_database_url

    assert (
        normalize_database_url("postgres://user:pass@host:5432/db")
        == "postgresql://user:pass@host:5432/db"
    )
    assert (
        normalize_database_url("sqlite:////var/data/udyamsakhi.db")
        == "sqlite:////var/data/udyamsakhi.db"
    )
    assert normalize_database_url("") == "sqlite:///./udyamsakhi.db"
