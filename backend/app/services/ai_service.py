"""Modular AI Service for UdyamSakhi.

Uses Google Gemini REST API when GEMINI_API_KEY is configured in the environment.
Automatically falls back to rich, multilingual (EN / HI / MR) curated entrepreneurship
responses so the application stays completely functional in offline or keyless demos.
"""

from __future__ import annotations

import json
import re
import urllib.error
import urllib.request
from typing import Any

from backend.app.core.config import get_settings

LANGUAGE_NAMES = {
    "en": "English",
    "hi": "Hindi (Devanagari script)",
    "mr": "Marathi (Devanagari script)",
}


def _call_gemini(prompt: str, expect_json: bool = False) -> tuple[str | None, str]:
    """Call Google Gemini API safely using server-side environment variable."""
    settings = get_settings()
    if not settings.ai_enabled:
        return None, "curated"

    url = (
        f"https://generativelanguage.googleapis.com/v1beta/models/"
        f"{settings.GEMINI_MODEL}:generateContent?key={settings.GEMINI_API_KEY}"
    )

    body: dict[str, Any] = {
        "contents": [{"parts": [{"text": prompt}]}],
        "generationConfig": {"temperature": 0.7, "maxOutputTokens": 1400},
    }
    if expect_json:
        body["generationConfig"]["responseMimeType"] = "application/json"

    req = urllib.request.Request(
        url,
        data=json.dumps(body).encode("utf-8"),
        headers={"Content-Type": "application/json"},
        method="POST",
    )

    try:
        with urllib.request.urlopen(req, timeout=18) as response:
            payload = json.loads(response.read().decode("utf-8"))
            text = (
                payload.get("candidates", [{}])[0]
                .get("content", {})
                .get("parts", [{}])[0]
                .get("text", "")
            )
            if text:
                return text.strip(), "gemini"
    except (urllib.error.URLError, TimeoutError, KeyError, IndexError, json.JSONDecodeError):
        pass

    return None, "curated"


def _parse_json_safe(raw: str | None) -> Any:
    if not raw:
        return None
    cleaned = raw.strip()
    cleaned = re.sub(r"^```(?:json)?\s*", "", cleaned)
    cleaned = re.sub(r"\s*```$", "", cleaned)
    try:
        return json.loads(cleaned)
    except json.JSONDecodeError:
        return None


def generate_business_ideas(
    skills: list[str],
    interests: list[str],
    budget: float,
    location: str,
    language: str = "en",
    work_mode: str = "home-based",
) -> list[dict[str, Any]]:
    lang_label = LANGUAGE_NAMES.get(language, "English")
    prompt = f"""
You are UdyamSakhi, an expert entrepreneurship advisor for Indian women founders.
Suggest exactly 4 practical, high-margin, culturally grounded business ideas in {lang_label}.
User profile:
- Skills: {", ".join(skills) or "cooking, organizing, communication"}
- Interests: {", ".join(interests) or "wellness, food, design"}
- Budget: ₹{budget:,.0f}
- Location: {location}
- Mode: {work_mode}

Return ONLY a JSON array of 4 objects with keys:
title (string), category (string), summary (string), min_investment (number),
max_investment (number), estimated_monthly_profit (number), break_even_months (integer),
demand_score (integer 70-98), skill_match (integer 75-98), difficulty (string),
first_steps (array of 3 concise strings), revenue_channels (array of 3 strings).
"""
    raw, _ = _call_gemini(prompt, expect_json=True)
    parsed = _parse_json_safe(raw)
    if isinstance(parsed, list) and len(parsed) >= 3:
        return parsed[:4]

    # Curated smart skill-aware fallback
    skill_text = " ".join(skills + interests).lower()
    base_budget = max(5000, min(budget or 25000, 500000))

    catalog = [
        {
            "keywords": ["cook", "bake", "food", "tiffin", "spice", "pickle", "healthy", "nutrition", "खाना", "स्वयंपाक"],
            "title": {
                "en": "Artisanal Home Kitchen & Healthy Tiffin Studio",
                "hi": "होम-किचन और हेल्दी टिफिन स्टूडियो",
                "mr": "घरगुती आरोग्यदायी डबा आणि आहार स्टुडिओ",
            },
            "category": "Food & Wellness",
            "summary": {
                "en": f"Launch weekly subscription meals, millets snacks, and homemade masalas tailored for busy families and IT professionals in {location}.",
                "hi": f"{location} के कामकाजी परिवारों के लिए साप्ताहिक हेल्दी टिफिन, मिलेट स्नैक्स और घर के बने मसालों की सब्सक्रिप्शन सेवा शुरू करें।",
                "mr": f"{location} मधील नोकरदार कुटुंबांसाठी आठवड्याचे आरोग्यदायी डबे, मिलेट स्नॅक्स आणि घरगुती मसाले सेवा सुरू करा.",
            },
            "min_inv": round(base_budget * 0.45, -2),
            "max_inv": round(base_budget * 0.9, -2),
            "profit": 26000,
            "be_months": 3,
            "demand": 94,
            "match": 96,
            "difficulty": "Beginner Friendly",
            "steps": {
                "en": ["Register basic FSSAI & design 5-day menu", "Run 10-meal tasting batch for neighbors", "Start WhatsApp Business pre-order subscriptions"],
                "hi": ["बेसिक FSSAI पंजीकरण और 5-दिन का मेनू तय करें", "पड़ोसियों के लिए 10 ट्रायल टिफिन बैच चलाएं", "व्हाट्सऐप बिज़नेस पर सब्सक्रिप्शन शुरू करें"],
                "mr": ["बेसिक FSSAI नोंदणी व ५ दिवसांचा मेनू तयार करा", "शेजाऱ्यांसाठी १० ट्रायल डब्यांचा बॅच घ्या", "व्हॉट्सअॅप बिझनेसवर सबस्क्रिप्शन सुरू करा"],
            },
            "channels": ["WhatsApp Subscriptions", "Housing Societies", "Corporate Lunch Tie-ups"],
        },
        {
            "keywords": ["tailor", "stitch", "fashion", "embroid", "craft", "design", "art", "saree", "सिलाई", "शिवणकाम"],
            "title": {
                "en": "Custom Ethnic Boutique & Upcycling Studio",
                "hi": "कस्टम एथनिक बुटीक और अपसाइक्लिंग स्टूडियो",
                "mr": "कस्टम एथनिक बुटीक आणि अपसायक्लिंग स्टुडिओ",
            },
            "category": "Fashion & Craft",
            "summary": {
                "en": "Transform existing sarees into modern co-ord sets, bridal blouses, and festival kurtas with doorstep measurement pickup.",
                "hi": "पुरानी साड़ियों से आधुनिक ड्रेस, ब्राइडल ब्लाउज़ और फेस्टिवल कुर्ते तैयार करें और होम-मेज़रमेंट सेवा दें।",
                "mr": "जुन्या साड्यांपासून आधुनिक ड्रेस, डिझायनर ब्लाउज आणि सणांचे कुर्ते तयार करून घरपोच माप सेवा द्या.",
            },
            "min_inv": round(base_budget * 0.5, -2),
            "max_inv": round(base_budget * 1.0, -2),
            "profit": 31000,
            "be_months": 4,
            "demand": 91,
            "match": 93,
            "difficulty": "Intermediate",
            "steps": {
                "en": ["Build 6-piece lookbook from sample fabrics", "Post before/after reel videos on Instagram", "Partner with 2 local jewelry & makeup artists"],
                "hi": ["सैंपल कपड़ों से 6-पीस लुकबुक बनाएं", "इंस्टाग्राम पर बिफोर/आफ्टर रील शेयर करें", "2 स्थानीय मेकअप आर्टिस्ट के साथ साझेदारी करें"],
                "mr": ["सॅम्पल कपड्यांचा ६ डिझाईन लुकबुक तयार करा", "इंस्टाग्रामवर बिफोर/आफ्टर रील शेअर करा", "२ स्थानिक ब्युटी पार्लरसोबत सहकार्य करा"],
            },
            "channels": ["Instagram Reels", "Local Bridal Network", "Pop-up Exhibitions"],
        },
        {
            "keywords": ["beauty", "mehndi", "makeup", "skin", "herbal", "soap", "candle", "wellness", "yoga"],
            "title": {
                "en": "Natural Skincare, Herbal Soaps & Gifting Atelier",
                "hi": "प्राकृतिक स्किनकेयर, हर्बल साबुन और गिफ्टिंग ब्रांड",
                "mr": "नैसर्गिक स्किनकेअर, हर्बल साबण आणि गिफ्टिंग ब्रँड",
            },
            "category": "Beauty & Handmade",
            "summary": {
                "en": "Craft small-batch chemical-free ubtan, soy candles, and festive self-care hampers with strong 45–55% gross margins.",
                "hi": "केमिकल-मुक्त उबटन, सोया कैंडल्स और त्योहारों के गिफ्ट हैंपर बनाकर 45–55% तक शानदार मार्जिन कमाएं।",
                "mr": "रसायनमुक्त उटणे, सोया कॅण्डल्स आणि सणांचे गिफ्ट हॅम्पर्स बनवून ४५-५५% नफा मिळवा.",
            },
            "min_inv": round(base_budget * 0.4, -2),
            "max_inv": round(base_budget * 0.85, -2),
            "profit": 28500,
            "be_months": 3,
            "demand": 89,
            "match": 90,
            "difficulty": "Beginner Friendly",
            "steps": {
                "en": ["Test 3 signature scents with packaging mockups", "Create a ₹499 festive trial gift box", "Sell through exhibitions, WhatsApp & corporate HR"],
                "hi": ["3 खास सुगंधों के सैंपल और पैकेजिंग तैयार करें", "₹499 का फेस्टिवल ट्रायल गिफ्ट बॉक्स लॉन्च करें", "प्रदर्शनी, व्हाट्सऐप और कॉर्पोरेट गिफ्टिंग से बेचें"],
                "mr": ["३ खास सुगंधांचे सॅम्पल व पॅकेजिंग तयार करा", "₹४९९ चा सणांसाठी ट्रायल गिफ्ट बॉक्स बनवा", "प्रदर्शन, व्हॉट्सअॅप आणि कॉर्पोरेट ऑर्डर्स घ्या"],
            },
            "channels": ["Corporate Gifting", "Instagram Shop", "Weekend Flea Markets"],
        },
        {
            "keywords": ["teach", "tutor", "digital", "social", "market", "write", "account", "computer", "english"],
            "title": {
                "en": "Digital Marketing & Local Brand Setup Studio",
                "hi": "डिजिटल मार्केटिंग और लोकल ब्रांड सेटअप स्टूडियो",
                "mr": "डिजिटल मार्केटिंग आणि लोकल ब्रँड सेटअप स्टुडिओ",
            },
            "category": "Digital Services",
            "summary": {
                "en": "Help nearby shops, clinics, and boutiques run Instagram reels, WhatsApp catalogs, and Google Maps listings with near-zero inventory cost.",
                "hi": "पास की दुकानों, क्लिनिक और बुटीक के लिए इंस्टाग्राम रील, व्हाट्सऐप कैटलॉग और गूगल मैप लिस्टिंग संभालें।",
                "mr": "जवळपासच्या दुकानांसाठी, क्लिनिकसाठी इंस्टाग्राम रील्स, व्हॉट्सअॅप कॅटलॉग आणि गुगल मॅप सेवा द्या.",
            },
            "min_inv": round(min(base_budget * 0.3, 12000), -2),
            "max_inv": round(min(base_budget * 0.65, 28000), -2),
            "profit": 34000,
            "be_months": 2,
            "demand": 95,
            "match": 92,
            "difficulty": "Beginner Friendly",
            "steps": {
                "en": ["Pick 1 niche (bakeries, salons or tuition centers)", "Create 2 free sample post calendars as portfolio", "Offer ₹4,500/month starter retainer to 5 local owners"],
                "hi": ["एक क्षेत्र चुनें (बेकरी, सैलून या कोचिंग)", "पोर्टफोलियो के लिए 2 मुफ्त सैंपल कैलेंडर बनाएं", "5 स्थानीय व्यवसायों को ₹4,500/माह पैकेज दें"],
                "mr": ["एक क्षेत्र निवडा (बेकरी, सलून किंवा क्लासेस)", "पोर्टफोलिओसाठी २ मोफत सॅम्पल पोस्ट तयार करा", "५ स्थानिक व्यवसायांना ₹४,५००/महिना पॅकेज द्या"],
            },
            "channels": ["LinkedIn & Local Referrals", "Direct Shop Visits", "Business Retainers"],
        },
        {
            "keywords": [],
            "title": {
                "en": "Curated Festive Hampers & Community Concierge",
                "hi": "क्यूरेटेड फेस्टिवल हैंपर्स और कम्युनिटी गिफ्टिंग",
                "mr": "सणावारांचे गिफ्ट हॅम्पर्स आणि कम्युनिटी सेवा",
            },
            "category": "Gifting & Events",
            "summary": {
                "en": f"Aggregate local artisans, homemade sweets, and eco-decor into personalized event return gifts across {location}.",
                "hi": f"{location} में स्थानीय कारीगरों और घर के बने उत्पादों को जोड़कर शादी और त्योहारों के लिए पर्सनलाइज़्ड गिफ्ट हैंपर तैयार करें।",
                "mr": f"{location} मध्ये स्थानिक कलावंत व घरगुती वस्तू एकत्र करून लग्न व सणांसाठी खास रिटर्न गिफ्ट्स तयार करा.",
            },
            "min_inv": round(base_budget * 0.4, -2),
            "max_inv": round(base_budget * 0.85, -2),
            "profit": 24000,
            "be_months": 3,
            "demand": 88,
            "match": 87,
            "difficulty": "Beginner Friendly",
            "steps": {
                "en": ["Partner with 4 home bakers & craft makers", "Photograph 3 themed hampers in natural light", "Promote early-bird bookings in parent & society groups"],
                "hi": ["4 होम बेकर्स और कारीगरों के साथ जुड़ें", "3 थीम वाले हैंपर्स की सुंदर फोटो लें", "सोसायटी और पेरेंट ग्रुप्स में प्री-बुकिंग शुरू करें"],
                "mr": ["४ होम बेकर्स आणि कारागिरांसोबत जोडा", "३ थीम गिफ्ट हॅम्पर्सचे आकर्षक फोटो काढा", "सोसायटी आणि पालक ग्रुप्समध्ये प्री-बुकिंग करा"],
            },
            "channels": ["Apartment Communities", "Wedding Planners", "WhatsApp Broadcast"],
        },
    ]

    scored = []
    for item in catalog:
        hits = sum(1 for kw in item["keywords"] if kw in skill_text)
        scored.append((hits, item))
    scored.sort(key=lambda x: x[0], reverse=True)

    selected = [entry[1] for entry in scored[:4]]
    results = []
    for idx, item in enumerate(selected):
        lang_key = language if language in ("en", "hi", "mr") else "en"
        results.append(
            {
                "title": item["title"][lang_key],
                "category": item["category"],
                "summary": item["summary"][lang_key],
                "min_investment": max(3000, float(item["min_inv"])),
                "max_investment": max(8000, float(item["max_inv"])),
                "estimated_monthly_profit": float(item["profit"]),
                "break_even_months": item["be_months"],
                "demand_score": item["demand"],
                "skill_match": max(82, item["match"] - idx * 2),
                "difficulty": item["difficulty"],
                "first_steps": item["steps"][lang_key],
                "revenue_channels": item["channels"],
            }
        )
    return results


def generate_simulation_advice(
    business_name: str,
    monthly_profit: float,
    margin_pct: float,
    break_even_months: float,
    language: str = "en",
) -> str:
    lang_label = LANGUAGE_NAMES.get(language, "English")
    prompt = f"""
Give a warm, practical 2-sentence feasibility recommendation in {lang_label} for a woman entrepreneur starting '{business_name}'.
Numbers: Monthly net profit ₹{monthly_profit:,.0f}, Margin {margin_pct:.1f}%, Break-even {break_even_months:.1f} months.
"""
    raw, _ = _call_gemini(prompt)
    if raw:
        return raw

    if language == "hi":
        if margin_pct >= 28 and break_even_months <= 6:
            return f"'{business_name}' की वित्तीय स्थिति मजबूत है ({margin_pct:.1f}% मार्जिन, ~{break_even_months:.1f} महीने में ब्रेक-ईवन)। छोटे बैच से शुरुआत करें और पहले 20 नियमित ग्राहकों पर ध्यान दें।"
        return f"'{business_name}' को और सुरक्षित बनाने के लिए पैकेजिंग लागत कम रखें या प्रीमियम कॉम्बो पैक जोड़ें ताकि मार्जिन 25% से ऊपर रहे।"
    if language == "mr":
        if margin_pct >= 28 and break_even_months <= 6:
            return f"'{business_name}' आर्थिकदृष्ट्या सक्षम आहे ({margin_pct:.1f}% नफा मार्जिन, ~{break_even_months:.1f} महिन्यांत ब्रेक-ईवन). छोट्या बॅचने सुरुवात करून पहिल्या २० नियमित ग्राहकांवर लक्ष केंद्रित करा."
        return f"'{business_name}' अधिक फायदेशीर करण्यासाठी प्रीमियम कॉम्बो पॅक जोडा आणि कच्च्या मालाची खरेदी एकत्रित करून खर्च कमी करा."

    if margin_pct >= 28 and break_even_months <= 6:
        return f"'{business_name}' shows strong financial viability with a {margin_pct:.1f}% net margin and ~{break_even_months:.1f}-month payback. Start with a pilot batch and lock in 20 repeat buyers early."
    if monthly_profit > 0:
        return f"'{business_name}' is profitable, though boosting unit price by 10–15% via combo bundles or lowering fixed costs will speed up break-even from {break_even_months:.1f} months."
    return f"At current assumptions, monthly costs exceed revenue for '{business_name}'. Try raising selling price, reducing unit cost, or validating higher weekly order volume before investing."


def generate_brand_identity(
    concept: str,
    audience: str,
    tone: str,
    language: str = "en",
) -> dict[str, Any]:
    lang_label = LANGUAGE_NAMES.get(language, "English")
    prompt = f"""
Create a complete brand identity kit in {lang_label} for a woman-led business in India.
Concept: {concept}
Target audience: {audience}
Brand tone: {tone}

Return ONLY JSON with keys:
names (array of 4 objects with name, meaning, vibe),
taglines (array of 3 strings),
mission (string),
color_palette (array of 4 objects with name, hex, usage),
packaging_ideas (array of 3 strings).
"""
    raw, _ = _call_gemini(prompt, expect_json=True)
    parsed = _parse_json_safe(raw)
    if isinstance(parsed, dict) and parsed.get("names"):
        return parsed

    word = (concept.split()[0] if concept.split() else "Sakhi").capitalize()
    return {
        "names": [
            {"name": f"{word}Nest Studio", "meaning": "Warm, trustworthy home-grown craft", "vibe": tone},
            {"name": f"Kala & {word}", "meaning": "Artistry blended with thoughtful quality", "vibe": "Refined & Modern"},
            {"name": f"Prakriti {word}", "meaning": "Pure, mindful and rooted in Indian heritage", "vibe": "Organic & Calm"},
            {"name": f"Udyam {word} Co.", "meaning": "Bold, contemporary women-led enterprise", "vibe": "Confident & Local"},
        ],
        "taglines": [
            "Crafted by hand. Rooted in care." if language == "en" else ("हाथों से निर्मित, भरोसे से जुड़ा।" if language == "hi" else "हाताने घडवलेले, प्रेमाने दिलेले."),
            "Thoughtful quality made for everyday joy.",
            "From local hands to your family table.",
        ],
        "mission": (
            f"We build trustworthy, small-batch {concept.lower()} created for {audience.lower()} — blending traditional Indian craftsmanship with modern convenience and sustainable packaging."
        ),
        "color_palette": [
            {"name": "Forest Green", "hex": "#164B35", "usage": "Primary logo & trust headers"},
            {"name": "Warm Ivory", "hex": "#FFF9EF", "usage": "Labels, boxes & website canvas"},
            {"name": "Muted Gold", "hex": "#D6AD60", "usage": "Premium accents & seal stickers"},
            {"name": "Terracotta", "hex": "#C77B58", "usage": "Call-to-action tags & warmth"},
        ],
        "packaging_ideas": [
            "Reusable kraft pouch or cotton drawstring bag with minimalist green stamp.",
            "Small thank-you card carrying the founder's story + WhatsApp QR for easy reorders.",
            "Festive gold-foil seal sticker that turns every order into a shareable unboxing moment.",
        ],
    }


def generate_marketing_content(
    brand_name: str,
    product_service: str,
    audience: str,
    channel: str,
    goal: str,
    language: str = "en",
) -> dict[str, Any]:
    lang_label = LANGUAGE_NAMES.get(language, "English")
    prompt = f"""
Create a ready-to-post marketing campaign in {lang_label} for a woman entrepreneur in India.
Brand: {brand_name}
Product/Service: {product_service}
Audience: {audience}
Channel: {channel}
Goal: {goal}

Return ONLY JSON with keys:
headline (string), caption (string), hashtags (array of 6 strings), cta (string), poster_copy (string).
"""
    raw, _ = _call_gemini(prompt, expect_json=True)
    parsed = _parse_json_safe(raw)
    if isinstance(parsed, dict) and parsed.get("caption"):
        return parsed

    if language == "hi":
        return {
            "headline": f"{brand_name} की खास पेशकश — अब आपके घर के पास!",
            "caption": f"नमस्ते! क्या आप शुद्ध और भरोसेमंद {product_service} की तलाश में हैं? {brand_name} लेकर आया है खास {audience} के लिए ताज़ा और प्रेम से तैयार विकल्प। सीमित प्री-ऑर्डर स्लॉट उपलब्ध हैं — आज ही अपना ऑर्डर बुक करें!",
            "hashtags": ["#UdyamSakhi", "#WomenLedIndia", "#LocalBusinessIndia", "#VocalForLocal", "#SmallBusinessLove", "#MadeWithCare"],
            "cta": "अभी व्हाट्सऐप पर 'ORDER' मैसेज करें और पहले ऑर्डर पर 10% छूट पाएं।",
            "poster_copy": f"{brand_name}\n{product_service}\nशुद्ध • ताज़ा • भरोसेमंद\nपहले 25 ग्राहकों के लिए विशेष लॉन्च ऑफ़र!",
        }
    if language == "mr":
        return {
            "headline": f"{brand_name} ची खास भेट — घरगुती दर्जा, आधुनिक सेवा!",
            "caption": f"नमस्कार! {audience} यांच्यासाठी {brand_name} घेऊन आले आहे दर्जेदार आणि खात्रीशीर {product_service}. मर्यादित प्री-ऑर्डर स्लॉट्स सुरू आहेत — आजच बुकिंग करा आणि खास लॉन्च सवलत मिळवा!",
            "hashtags": ["#UdyamSakhi", "#MarathiEntrepreneur", "#WomenLedBusiness", "#VocalForLocal", "#LocalSupport", "#HandmadeWithLove"],
            "cta": "व्हॉट्सअॅपवर 'ORDER' मेसेज करा आणि पहिल्या ऑर्डरवर १०% सूट मिळवा.",
            "poster_copy": f"{brand_name}\n{product_service}\nशुद्ध • ताजे • विश्वासार्ह\nपहिल्या २५ ग्राहकांसाठी खास सवलत!",
        }
    return {
        "headline": f"Meet {brand_name} — Thoughtfully crafted {product_service}!",
        "caption": f"Hi neighbors! Looking for reliable, high-quality {product_service} made with genuine care? {brand_name} is now open for {audience}. We make small fresh batches every week so you always get the best. Reserve your slot today to support a growing woman-led business in your community!",
        "hashtags": ["#UdyamSakhi", "#WomenEntrepreneursIndia", "#VocalForLocal", "#ShopSmallIndia", "#HandcraftedQuality", "#SupportWomenFounders"],
        "cta": "Message 'ORDER' on WhatsApp today and unlock 10% off your first booking.",
        "poster_copy": f"{brand_name}\n{product_service}\nSmall Batch • Trusted Quality • Local Delivery\nLimited Launch Offer: 10% Off First 25 Orders!",
    }


def generate_mentor_reply(
    user_message: str,
    language: str = "en",
    topic: str = "general",
    profile_summary: str = "",
) -> tuple[str, str]:
    lang_label = LANGUAGE_NAMES.get(language, "English")
    prompt = f"""
You are Sakhi AI, a warm, knowledgeable, encouraging entrepreneurship mentor for women founders in India.
Respond concisely (3-5 actionable bullet points or short paragraphs) in {lang_label}.
Founder context: {profile_summary}
Topic: {topic}
Question: {user_message}
"""
    raw, source = _call_gemini(prompt)
    if raw:
        return raw, source

    q = user_message.lower()
    if language == "hi":
        if any(w in q for w in ["loan", "fund", "money", "scheme", "लोन", "पैसे", "योजना"]):
            return (
                "आपकी फंडिंग शुरुआत के लिए ये 3 व्यावहारिक कदम सबसे बेहतर हैं:\n\n"
                "• **Udyam पंजीकरण (निःशुल्क):** पहले msme पोर्टल पर अपना व्यवसाय पंजीकृत करें।\n"
                "• **PM Mudra शिशु ऋण:** बिना गारंटी के ₹50,000 तक का कम ब्याज वाला ऋण मिल सकता है।\n"
                "• **छोटे ऑर्डर रिकॉर्ड:** पिछले 2 महीने के UPI और बिल तैयार रखें ताकि बैंक स्वीकृति तेज़ हो।\n\n"
                "योजनाओं की पूरी सूची के लिए 'Schemes' पेज पर जाएं।",
                "curated",
            )
        return (
            "बहुत अच्छा सवाल है! एक सफल शुरुआत के लिए इस सरल योजना को अपनाएं:\n\n"
            "• **10 शुरुआती ग्राहकों से फीडबैक लें:** बड़े खर्च से पहले छोटा ट्रायल बैच चलाएं।\n"
            "• **कीमत सही तय करें:** कच्चा माल + पैकेजिंग + समय + कम से कम 30% शुद्ध मुनाफा जोड़ें।\n"
            "• **व्हाट्सऐप बिज़नेस कैटलॉग:** हर हफ्ते 2 ग्राहक रिव्यू स्टेटस पर साझा करें।\n\n"
            "यदि आप अपना बजट या उत्पाद बताएंगी, तो मैं आपके लिए सटीक 7-दिवसीय योजना बना दूँगी।",
            "curated",
        )

    if language == "mr":
        if any(w in q for w in ["loan", "fund", "money", "scheme", "कर्ज", "पैसे", "योजना"]):
            return (
                "तुमच्या व्यवसायासाठी निधी मिळवण्याचे ३ सोपे मार्ग:\n\n"
                "• **उद्यम नोंदणी (मोफत):** आधी Udyam पोर्टलवर व्यवसाय नोंदणी करा.\n"
                "• **मुद्रा शिशु कर्ज:** कोणतीही तारण न देता ₹५०,००० पर्यंत व्यवसाय कर्ज उपलब्ध आहे.\n"
                "• **बँक व्यवहार नोंद:** मागील ६० दिवसांचे UPI व्यवहार आणि बिल तयार ठेवा.\n\n"
                "अधिक माहितीसाठी 'Schemes' विभाग नक्की तपासा.",
                "curated",
            )
        return (
            "खूप छान प्रश्न आहे! सुरुवात मजबूत करण्यासाठी हे ३ टप्पे अमलात आणा:\n\n"
            "• **लहान ट्रायल बॅच घ्या:** मोठ्या गुंतवणुकीपूर्वी १० स्थानिक ग्राहकांचा अभिप्राय घ्या.\n"
            "• **योग्य किंमत ठरवा:** साहित्य + पॅकेजिंग + श्रम + किमान ३०% निव्वळ नफा.\n"
            "• **व्हॉट्सअॅप बिझनेस कॅटलॉग:** आठवड्यातून २ वेळा ग्राहकांचे रिव्ह्यू शेअर करा.\n\n"
            "तुमचे बजेट किंवा उत्पादनाची माहिती दिल्यास मी ७ दिवसांचा कृती आराखडा तयार करून देईन.",
            "curated",
        )

    if any(w in q for w in ["loan", "fund", "mudra", "scheme", "subsidy", "grant", "money", "capital"]):
        return (
            "Here is the smartest funding path for an early-stage woman entrepreneur in India:\n\n"
            "1. **Complete free Udyam Registration** — takes 10 minutes online and unlocks priority schemes.\n"
            "2. **Start with Mudra Shishu (up to ₹50K)** or **SHG Bank Linkage** if you need collateral-free launch capital.\n"
            "3. **Keep a 60-day UPI ledger** — even ₹15,000/month in clean digital sales dramatically improves loan approval.\n\n"
            "Visit the **Schemes** page in UdyamSakhi to compare Mudra, PMEGP (up to 35% subsidy for women), and Udyogini.",
            "curated",
        )
    if any(w in q for w in ["price", "pricing", "profit", "margin", "cost", "charge"]):
        return (
            "Use this simple **3-Layer Pricing Formula** so you never undercharge:\n\n"
            "• **Direct Cost:** Raw ingredients/materials + packaging + delivery.\n"
            "• **Time & Overhead:** Add 20% for your labor, electricity, and platform fees.\n"
            "• **Healthy Margin:** Add 30–45% net profit (or test combo bundles to raise average order value).\n\n"
            "Try plugging these numbers into the **Business Simulator** to see your exact break-even orders!",
            "curated",
        )
    if any(w in q for w in ["customer", "market", "whatsapp", "instagram", "sell", "order", "grow"]):
        return (
            "To win your **first 25 paying customers** without paid ads:\n\n"
            "• **Launch a WhatsApp Business Catalog** with 5 crisp daylight photos and clear prices.\n"
            "• **Share a soft-launch offer** in 3 apartment/community groups (e.g., 10% off or free sample for first 15 orders).\n"
            "• **Post 1 weekly behind-the-scenes reel** showing hygiene, packaging, and real customer testimonials.\n\n"
            "Head to **Marketing Studio** to generate ready-to-post copy in English, Hindi, or Marathi.",
            "curated",
        )

    return (
        "Great question! Here is a focused action plan you can apply right away:\n\n"
        "• **Validate before scaling:** Run a small pilot batch for 10 trusted buyers and record their exact feedback.\n"
        "• **Protect your cash flow:** Separate business UPI payments from household spending from Day 1.\n"
        "• **Build repeat demand:** Offer a small loyalty perk or weekly subscription so revenue becomes predictable.\n\n"
        "Ask me anything about **pricing**, **government loans**, **branding**, or **getting your first 50 orders**!",
        "curated",
    )
