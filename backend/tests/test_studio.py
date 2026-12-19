"""Automated tests for the interconnected 30-Day Roadmap, Brand Studio, and Marketing Studio."""

from __future__ import annotations

import subprocess
import sys
import time

import pytest
import requests

from backend.app.database.session import init_db

TEST_PORT = 8013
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


def test_interconnected_tailoring_flow(api_url):
    # 1. Generate 30-day tailoring roadmap across all 6 phases
    rm = requests.post(
        f"{api_url}/api/roadmap/generate",
        json={
            "business_name": "Custom Bridal Blouse Studio",
            "business_category": "Tailoring & Fashion Boutique",
            "target_audience": "Brides & apartment families",
            "budget": 25000,
            "language": "en",
        },
        timeout=10,
    )
    assert rm.status_code == 200
    plan = rm.json()
    assert plan["total_tasks"] == 12
    assert plan["completed_tasks"] == 0
    assert plan["completion_pct"] == 0
    phase_names = {t["phase"] for t in plan["tasks"]}
    assert len(phase_names) == 6
    assert "Days 1–5: Business planning" in phase_names
    assert "Days 26–30: Feedback and improvement" in phase_names

    # Mark 3 tasks completed & verify percentage updates & persists
    for t in plan["tasks"][:3]:
        p = requests.patch(f"{api_url}/api/roadmap/tasks/{t['id']}", json={"status": "done"}, timeout=5)
        assert p.status_code == 200 and p.json()["status"] == "done"

    fetched = requests.get(f"{api_url}/api/roadmap/{plan['id']}", timeout=5)
    assert fetched.status_code == 200
    assert fetched.json()["completed_tasks"] == 3
    assert fetched.json()["pending_tasks"] == 9
    assert fetched.json()["completion_pct"] == 25

    # 2. Generate brand identity for the tailoring business
    brand = requests.post(
        f"{api_url}/api/brand/generate",
        json={
            "business_category": "Tailoring & Fashion Boutique",
            "business_description": "Custom bridal blouses and hand embroidery",
            "target_audience": "Brides & festive shoppers",
            "brand_personality": "Warm & Trustworthy",
            "preferred_language": "en",
        },
        timeout=10,
    )
    assert brand.status_code == 200
    bdata = brand.json()
    assert len(bdata["names"]) >= 3
    assert len(bdata["taglines"]) >= 2
    assert len(bdata["brand_descriptions"]) >= 1
    assert len(bdata["color_palette"]) >= 3
    assert len(bdata["logo_concepts"]) >= 2
    assert bdata["brand_introduction"]

    chosen_brand = bdata["names"][0]["name"]

    # 3. Generate multilingual marketing content, edit, save, check history, delete
    for lang, tone, platform, length in [
        ("en", "Friendly", "WhatsApp", "Short"),
        ("hi", "Promotional", "Instagram", "Medium"),
        ("mr", "Professional", "Facebook", "Detailed"),
    ]:
        mk = requests.post(
            f"{api_url}/api/marketing/generate",
            json={
                "brand_name": chosen_brand,
                "business_category": "Tailoring & Fashion Boutique",
                "product_service": "Custom bridal blouses & embroidery",
                "audience": "Brides & festive shoppers",
                "content_type": "WhatsApp promotional message" if platform == "WhatsApp" else ("Instagram caption" if platform == "Instagram" else "Facebook advertisement"),
                "platform": platform,
                "tone": tone,
                "content_length": length,
                "goal": "First 25 orders",
                "language": lang,
            },
            timeout=10,
        )
        assert mk.status_code == 200
        mdata = mk.json()
        assert mdata["language"] == lang
        assert mdata["tone"] == tone
        assert mdata["platform"] == platform

        # Inline edit & verify save persists
        edited = requests.patch(
            f"{api_url}/api/marketing/{mdata['id']}",
            json={"headline": f"Edited Headline {lang.upper()}"},
            timeout=5,
        )
        assert edited.status_code == 200
        assert edited.json()["headline"] == f"Edited Headline {lang.upper()}"

        # Confirm present in /api/marketing/history
        hist = requests.get(f"{api_url}/api/marketing/history", timeout=5)
        assert hist.status_code == 200
        assert any(h["id"] == mdata["id"] and h["headline"] == f"Edited Headline {lang.upper()}" for h in hist.json())

        # Clean up test campaign
        requests.delete(f"{api_url}/api/marketing/{mdata['id']}", timeout=5)


def test_404_error_handling_for_roadmap_and_marketing(api_url):
    assert requests.get(f"{api_url}/api/roadmap/999999", timeout=5).status_code == 404
    assert requests.patch(f"{api_url}/api/roadmap/tasks/999999", json={"status": "done"}, timeout=5).status_code == 404
    assert requests.patch(f"{api_url}/api/marketing/999999", json={"headline": "X"}, timeout=5).status_code == 404
