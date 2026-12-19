"""Comprehensive tests for the AI Skill-to-Business Opportunity Discovery Engine.

Tests live FastAPI HTTP endpoints via an isolated ephemeral Uvicorn instance plus
direct unit tests for Gemini retry, invalid AI JSON validation, and API failure fallbacks.
"""

from __future__ import annotations

import json
import subprocess
import sys
import time
import urllib.error
from unittest.mock import MagicMock, patch

import pytest
import requests

from backend.app.database.session import init_db
from backend.app.services import opportunity_ai_service as opp_ai

TEST_PORT = 8011
BASE_URL = f"http://127.0.0.1:{TEST_PORT}"


@pytest.fixture(scope="module")
def api_url():
    init_db()
    proc = subprocess.Popen(
        [
            sys.executable,
            "-m",
            "uvicorn",
            "backend.app.main:app",
            "--host",
            "127.0.0.1",
            "--port",
            str(TEST_PORT),
        ],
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


def test_tailoring_embroidery_fashion_cluster(api_url):
    res = requests.post(
        f"{api_url}/api/opportunities/generate",
        json={
            "skills": ["Tailoring", "Embroidery", "Fashion Designing"],
            "experience_level": "intermediate",
            "interests": ["Ethnic wear"],
            "budget": 25000,
            "location": "Pune, Maharashtra",
            "preferred_language": "en",
            "working_hours": "15–25 hrs/week",
            "business_preference": "home-based",
        },
        timeout=10,
    )
    assert res.status_code == 200
    data = res.json()
    assert data["is_demo"] is True
    assert data["generation_mode"] == "demo-fallback"
    assert "Demo Mode" in data["data_source_note"]
    assert "Tailoring" in data["profile_analysis"]["detected_clusters"][0]["cluster_name"]
    assert len(data["opportunities"]) >= 3

    first = data["opportunities"][0]
    for field in [
        "business_name",
        "business_description",
        "target_customers",
        "required_skills",
        "investment_label",
        "equipment_requirements",
        "raw_material_requirements",
        "suggested_starting_prices",
        "potential_customer_acquisition_channels",
        "main_challenges",
        "advantages",
        "difficulty_level",
        "budget_compatibility",
        "skill_compatibility",
        "feasibility",
        "why_this_suits_you",
    ]:
        assert field in first and first[field]

    for opp in data["opportunities"]:
        requests.delete(f"{api_url}/api/opportunities/{opp['id']}", timeout=5)


def test_cooking_and_digital_skill_combinations(api_url):
    food_res = requests.post(
        f"{api_url}/api/opportunities/generate",
        json={
            "skills": ["Home cooking", "Baking"],
            "experience_level": "beginner",
            "interests": ["Healthy Food"],
            "budget": 18000,
            "location": "Nashik",
            "preferred_language": "hi",
            "working_hours": "15–25 hrs/week",
            "business_preference": "home-based",
        },
        timeout=10,
    )
    assert food_res.status_code == 200
    food_data = food_res.json()
    assert "Culinary" in food_data["profile_analysis"]["detected_clusters"][0]["cluster_name"]
    assert "डेमो मोड" in food_data["data_source_note"]

    digital_res = requests.post(
        f"{api_url}/api/opportunities/generate",
        json={
            "skills": ["Social Media", "Canva Design", "Writing"],
            "experience_level": "experienced",
            "interests": ["Digital Services"],
            "budget": 5000,
            "location": "Nagpur",
            "preferred_language": "mr",
            "working_hours": "10–15 hrs/week",
            "business_preference": "online",
        },
        timeout=10,
    )
    assert digital_res.status_code == 200
    dig_data = digital_res.json()
    assert "Digital" in dig_data["profile_analysis"]["detected_clusters"][0]["cluster_name"]
    assert "डेमो मोड" in dig_data["data_source_note"]

    for opp in food_data["opportunities"] + dig_data["opportunities"]:
        requests.delete(f"{api_url}/api/opportunities/{opp['id']}", timeout=5)


def test_very_low_budget_and_missing_inputs(api_url):
    res = requests.post(
        f"{api_url}/api/opportunities/generate",
        json={
            "skills": [],
            "experience_level": "beginner",
            "interests": [],
            "budget": 0,
            "location": "",
            "preferred_language": "en",
            "working_hours": "8–12 hrs/week",
            "business_preference": "home-based",
        },
        timeout=10,
    )
    assert res.status_code == 200
    data = res.json()
    warnings = " ".join(data["profile_analysis"]["warnings"]).lower()
    assert "no specific skills" in warnings
    assert "very low starting budget" in warnings
    assert "location was blank" in warnings
    assert len(data["opportunities"]) >= 3
    for opp in data["opportunities"]:
        requests.delete(f"{api_url}/api/opportunities/{opp['id']}", timeout=5)


def test_list_detail_save_and_compare_endpoints(api_url):
    gen = requests.post(
        f"{api_url}/api/opportunities/generate",
        json={
            "skills": ["Tailoring", "Embroidery"],
            "experience_level": "intermediate",
            "interests": ["Boutique"],
            "budget": 15000,
            "location": "Pune",
            "preferred_language": "en",
            "working_hours": "15–25 hrs/week",
            "business_preference": "home-based",
        },
        timeout=10,
    )
    assert gen.status_code == 200
    opps = gen.json()["opportunities"]
    ids = [opps[0]["id"], opps[1]["id"]]

    # GET list & detail
    all_res = requests.get(f"{api_url}/api/opportunities", timeout=5)
    assert all_res.status_code == 200
    assert any(o["id"] == ids[0] for o in all_res.json())

    det = requests.get(f"{api_url}/api/opportunities/{ids[0]}", timeout=5)
    assert det.status_code == 200
    assert det.json()["id"] == ids[0]

    # Save toggle
    saved = requests.patch(f"{api_url}/api/opportunities/{ids[0]}/save", json={"is_saved": True}, timeout=5)
    assert saved.status_code == 200 and saved.json()["is_saved"] is True
    saved_list = requests.get(f"{api_url}/api/opportunities?saved_only=true", timeout=5)
    assert any(o["id"] == ids[0] for o in saved_list.json())

    # Compare endpoint
    cmp_res = requests.post(
        f"{api_url}/api/opportunities/compare",
        json={"opportunity_ids": ids, "language": "en"},
        timeout=5,
    )
    assert cmp_res.status_code == 200
    cmp_data = cmp_res.json()
    assert len(cmp_data["opportunities"]) == 2
    assert "lowest_investment" in cmp_data["highlights"]
    assert "not a guarantee" in cmp_data["disclaimer"].lower()

    # Error handling: 404 detail & invalid compare
    assert requests.get(f"{api_url}/api/opportunities/999999", timeout=5).status_code == 404
    assert requests.post(f"{api_url}/api/opportunities/compare", json={"opportunity_ids": [ids[0], ids[0]]}, timeout=5).status_code == 400

    for opp in opps:
        requests.delete(f"{api_url}/api/opportunities/{opp['id']}", timeout=5)


def test_invalid_ai_response_triggers_retry_and_demo_fallback():
    """Simulate Gemini returning invalid JSON / incomplete schema and verify honest fallback."""
    fake_settings = MagicMock(ai_enabled=True, GEMINI_API_KEY="fake-test-key", GEMINI_MODEL="gemini-2.0-flash")

    bad_payload = json.dumps(
        {"candidates": [{"content": {"parts": [{"text": '{"opportunities": [{"business_name": "Bad"}]}'}]}}]}
    ).encode("utf-8")

    mock_resp = MagicMock()
    mock_resp.read.return_value = bad_payload
    mock_resp.__enter__.return_value = mock_resp

    with patch.object(opp_ai, "get_settings", return_value=fake_settings), patch(
        "backend.app.services.opportunity_ai_service.urllib.request.urlopen",
        return_value=mock_resp,
    ) as mock_open:
        result = opp_ai.generate_opportunities(
            skills=["Tailoring"],
            experience_level="beginner",
            interests=["Fashion"],
            budget=20000,
            location="Pune",
            preferred_language="en",
            working_hours="15–25 hrs/week",
            business_preference="home-based",
        )
        assert mock_open.call_count == 2
        assert result["is_demo"] is True
        assert result["generation_mode"] == "demo-fallback"
        assert "validation_failed" in result["data_source_note"]


def test_api_network_failure_triggers_fallback():
    fake_settings = MagicMock(ai_enabled=True, GEMINI_API_KEY="fake-test-key", GEMINI_MODEL="gemini-2.0-flash")
    with patch.object(opp_ai, "get_settings", return_value=fake_settings), patch(
        "backend.app.services.opportunity_ai_service.urllib.request.urlopen",
        side_effect=urllib.error.URLError("Simulated network outage"),
    ) as mock_open:
        result = opp_ai.generate_opportunities(
            skills=["Cooking"],
            experience_level="beginner",
            interests=["Food"],
            budget=15000,
            location="Mumbai",
            preferred_language="en",
            working_hours="15–25 hrs/week",
            business_preference="home-based",
        )
        assert mock_open.call_count == 2
        assert result["is_demo"] is True
        assert "network_error" in result["data_source_note"]
        assert len(result["opportunities"]) >= 3


def test_valid_live_ai_response_accepted():
    fake_settings = MagicMock(ai_enabled=True, GEMINI_API_KEY="fake-live-key", GEMINI_MODEL="gemini-2.0-flash")
    valid_opps = {
        "opportunities": [
            {
                "business_name": f"AI Craft Venture {i}",
                "business_description": "A tailored small-batch venture designed around your creative skills and local demand.",
                "target_customers": "Local apartment households and wedding shoppers",
                "required_skills": ["Tailoring", "Embroidery"],
                "min_investment": 5000,
                "max_investment": 15000,
                "equipment_requirements": ["Sewing machine", "Scissors"],
                "raw_material_requirements": ["Fabric", "Threads"],
                "suggested_starting_prices": ["Starter item: ₹499"],
                "potential_customer_acquisition_channels": ["Instagram", "WhatsApp", "Referrals"],
                "main_challenges": ["Peak season demand"],
                "advantages": ["Strong margin", "Home-based", "Low risk"],
                "difficulty_level": "Beginner Friendly",
                "why_this_suits_you": "Fits your tailoring skills, budget, and preferred home-based schedule seamlessly.",
                "estimated_monthly_profit": 22000,
                "idea_mode": "home-based",
            }
            for i in range(1, 4)
        ]
    }
    envelope = json.dumps(
        {"candidates": [{"content": {"parts": [{"text": json.dumps(valid_opps)}]}}]}
    ).encode("utf-8")
    mock_resp = MagicMock()
    mock_resp.read.return_value = envelope
    mock_resp.__enter__.return_value = mock_resp

    with patch.object(opp_ai, "get_settings", return_value=fake_settings), patch(
        "backend.app.services.opportunity_ai_service.urllib.request.urlopen",
        return_value=mock_resp,
    ):
        result = opp_ai.generate_opportunities(
            skills=["Tailoring", "Embroidery"],
            experience_level="intermediate",
            interests=["Ethnic wear"],
            budget=20000,
            location="Pune",
            preferred_language="en",
            working_hours="15–25 hrs/week",
            business_preference="home-based",
        )
        assert result["is_demo"] is False
        assert result["generation_mode"] == "live-ai"
        assert "Live AI Response" in result["data_source_note"]
        assert len(result["opportunities"]) == 3
