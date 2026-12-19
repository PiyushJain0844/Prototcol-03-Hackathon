"""Dedicated Gemini AI Opportunity Generation Service for UdyamSakhi.

Features:
- Structured JSON prompts enriched with Skill Intelligence cluster insights
- Strict Pydantic response validation for AI outputs
- Retry handling (up to 2 attempts) for transient errors or invalid AI JSON
- Explicit, honest fallback to deterministic demo data when GEMINI_API_KEY
  is missing or API validation fails (never disguises demo data as live AI).
"""

from __future__ import annotations

import json
import logging
import re
import time
import urllib.error
import urllib.request
from typing import Any

from pydantic import BaseModel, Field, ValidationError

from backend.app.core.config import get_settings
from backend.app.services.skill_intelligence import (
    INDICATIVE_DISCLAIMER,
    analyze_user_skills,
    compute_budget_compatibility,
    compute_feasibility,
    compute_skill_compatibility,
)

logger = logging.getLogger(__name__)

LANGUAGE_LABELS = {
    "en": "English",
    "hi": "Hindi (Devanagari script)",
    "mr": "Marathi (Devanagari script)",
}


class RawOpportunitySchema(BaseModel):
    business_name: str = Field(..., min_length=3, max_length=200)
    business_description: str = Field(..., min_length=15)
    target_customers: str = Field(..., min_length=5)
    required_skills: list[str] = Field(..., min_length=1)
    min_investment: float = Field(..., ge=0)
    max_investment: float = Field(..., ge=0)
    equipment_requirements: list[str] = Field(..., min_length=1)
    raw_material_requirements: list[str] = Field(..., min_length=1)
    suggested_starting_prices: list[str] = Field(..., min_length=1)
    potential_customer_acquisition_channels: list[str] = Field(..., min_length=1)
    main_challenges: list[str] = Field(..., min_length=1)
    advantages: list[str] = Field(..., min_length=1)
    difficulty_level: str = Field(..., min_length=3)
    why_this_suits_you: str = Field(..., min_length=15)
    estimated_monthly_profit: float = Field(default=18000, ge=0)
    idea_mode: str = Field(default="home-based")


class RawOpportunityBatchSchema(BaseModel):
    opportunities: list[RawOpportunitySchema] = Field(..., min_length=3, max_length=6)


def _strip_json_fences(raw: str) -> str:
    cleaned = raw.strip()
    cleaned = re.sub(r"^```(?:json)?\s*", "", cleaned)
    cleaned = re.sub(r"\s*```$", "", cleaned)
    return cleaned.strip()


def _invoke_gemini_json(prompt: str, max_retries: int = 2) -> tuple[dict[str, Any] | None, str | None]:
    """Call Gemini REST API with retries and strict JSON parsing."""
    settings = get_settings()
    if not settings.ai_enabled:
        return None, "missing_key"

    url = (
        f"https://generativelanguage.googleapis.com/v1beta/models/"
        f"{settings.GEMINI_MODEL}:generateContent?key={settings.GEMINI_API_KEY}"
    )

    body = {
        "contents": [{"parts": [{"text": prompt}]}],
        "generationConfig": {
            "temperature": 0.65,
            "maxOutputTokens": 2800,
            "responseMimeType": "application/json",
        },
    }
    encoded = json.dumps(body).encode("utf-8")

    last_error = "api_error"
    for attempt in range(1, max_retries + 1):
        req = urllib.request.Request(
            url,
            data=encoded,
            headers={"Content-Type": "application/json"},
            method="POST",
        )
        try:
            with urllib.request.urlopen(req, timeout=20) as response:
                payload = json.loads(response.read().decode("utf-8"))
                raw_text = (
                    payload.get("candidates", [{}])[0]
                    .get("content", {})
                    .get("parts", [{}])[0]
                    .get("text", "")
                )
                if not raw_text:
                    last_error = "empty_response"
                    continue
                parsed = json.loads(_strip_json_fences(raw_text))
                if isinstance(parsed, list):
                    parsed = {"opportunities": parsed}
                validated = RawOpportunityBatchSchema.model_validate(parsed)
                return validated.model_dump(), None
        except ValidationError as exc:
            logger.warning("Gemini opportunity validation failed (attempt %d): %s", attempt, exc)
            last_error = "validation_failed"
        except (json.JSONDecodeError, KeyError, IndexError, TypeError) as exc:
            logger.warning("Gemini opportunity JSON parse failed (attempt %d): %s", attempt, exc)
            last_error = "invalid_json"
        except urllib.error.HTTPError as exc:
            if exc.code == 429:
                logger.warning("Gemini API rate-limited (429) on attempt %d", attempt)
                last_error = "rate_limited"
            else:
                logger.warning("Gemini API HTTP error (%s) on attempt %d", exc.code, attempt)
                last_error = f"http_{exc.code}"
        except (urllib.error.URLError, TimeoutError, OSError) as exc:
            logger.warning("Gemini API request failed (attempt %d): %s", attempt, type(exc).__name__)
            last_error = "timeout" if isinstance(exc, TimeoutError) else "network_error"

        if attempt < max_retries:
            time.sleep(0.5 * attempt)

    return None, last_error


def _build_structured_prompt(
    *,
    skills: list[str],
    interests: list[str],
    experience_level: str,
    budget: float,
    location: str,
    language: str,
    working_hours: str,
    business_preference: str,
    analysis: dict[str, Any],
) -> str:
    lang_name = LANGUAGE_LABELS.get(language, "English")
    cluster_names = [c["cluster_name"] for c in analysis["detected_clusters"]]
    synergies = [s for c in analysis["detected_clusters"] for s in c["related_opportunities"]][:6]

    return f"""
You are UdyamSakhi's senior women-entrepreneurship business intelligence advisor in India.
Generate 4 practical, realistic, locally grounded business opportunities in {lang_name}.

FOUNDER PROFILE:
- Skills: {", ".join(skills) or "General communication & organizing (beginner)"}
- Interests: {", ".join(interests) or "Flexible home-based micro-enterprise"}
- Experience level: {experience_level}
- Available budget: INR {budget:,.0f}
- Location: {location or "India"}
- Weekly hours available: {working_hours}
- Setup preference: {business_preference}

DETECTED SKILL INTELLIGENCE:
- Clusters: {", ".join(cluster_names)}
- Related skill synergies: {", ".join(synergies)}

STRICT OUTPUT RULES:
Return ONLY valid JSON matching this exact object schema:
{{
  "opportunities": [
    {{
      "business_name": "string",
      "business_description": "string (2 sentences)",
      "target_customers": "string",
      "required_skills": ["string", "string"],
      "min_investment": number,
      "max_investment": number,
      "equipment_requirements": ["string", "string"],
      "raw_material_requirements": ["string", "string"],
      "suggested_starting_prices": ["string", "string"],
      "potential_customer_acquisition_channels": ["string", "string", "string"],
      "main_challenges": ["string", "string"],
      "advantages": ["string", "string", "string"],
      "difficulty_level": "Beginner Friendly" | "Intermediate" | "Advanced",
      "why_this_suits_you": "string referencing user's actual skills, budget, hours, and location",
      "estimated_monthly_profit": number,
      "idea_mode": "home-based" | "physical" | "hybrid" | "online"
    }}
  ]
}}
No markdown fences, no extra prose. Tailor investments realistically to INR {budget:,.0f}.
"""


# ---------- Rich Deterministic Demo Opportunity Catalog ----------
def _demo_catalog() -> list[dict[str, Any]]:
    return [
        # --- Tailoring / Embroidery / Fashion ---
        {
            "cluster_id": "fashion_tailoring",
            "keywords": ["tailor", "stitch", "sewing", "embroid", "fashion", "blouse", "saree", "boutique", "alter", "सिलाई", "शिवणकाम"],
            "business_name": "Custom Bridal & Festive Blouse Design Studio",
            "business_description": "Design made-to-measure blouses, sleeve accents, and hand-embroidered festive necklines for women seeking boutique fit without high showroom markups.",
            "target_customers": "Brides, wedding guests, working women, and saree lovers in residential neighborhoods.",
            "required_skills": ["Tailoring", "Embroidery", "Measurements & fitting", "Fabric pairing"],
            "min_investment": 6000,
            "max_investment": 28000,
            "equipment_requirements": ["Domestic/industrial sewing machine", "Measuring tape & cutting shears", "Steam iron", "Embroidery hoop frame"],
            "raw_material_requirements": ["Cotton/silk lining fabrics", "Zari & resham threads", "Hooks, piping & tassels", "Paper patterns"],
            "suggested_starting_prices": ["Basic lined blouse: ₹550–₹800", "Designer embroidered blouse: ₹1,500–₹3,200", "Express bridal rush: ₹3,500+"],
            "potential_customer_acquisition_channels": ["Instagram before/after reels", "WhatsApp society groups", "Local makeup artist referrals", "Saree boutique tie-ups"],
            "main_challenges": ["Peak wedding season workload balancing", "Managing exact trial fittings & timelines"],
            "advantages": ["45–55% gross margins on embroidery", "Strong repeat word-of-mouth referrals", "Can run cleanly from one spare room"],
            "difficulty_level": "Intermediate",
            "estimated_monthly_profit": 28000,
            "idea_mode": "home-based",
            "synergies": ["Custom blouse designing", "Handmade embroidery", "Bridal ethnic wear"],
        },
        {
            "cluster_id": "fashion_tailoring",
            "keywords": ["tailor", "stitch", "sewing", "alter", "embroid", "fashion", "सिलाई", "शिवणकाम"],
            "business_name": "Doorstep Clothing Alterations & Saree Upcycling",
            "business_description": "Offer quick garment alterations, saree fall/pico, and transform vintage silk sarees into modern kurtas, dupattas, or festive co-ord sets.",
            "target_customers": "Apartment families, senior citizens, busy professionals, and sustainable-fashion shoppers.",
            "required_skills": ["Tailoring", "Garment finishing", "Creative restyling"],
            "min_investment": 2500,
            "max_investment": 12000,
            "equipment_requirements": ["Existing sewing machine", "Sharp fabric scissors", "Buttons/zipper kit", "Basic iron"],
            "raw_material_requirements": ["Matching threads & zippers", "Saree falls & edging lace", "Elastic & seam tape"],
            "suggested_starting_prices": ["Quick alteration: ₹100–₹220", "Saree fall & pico: ₹150–₹250", "Saree-to-dress upcycle: ₹1,200–₹2,400"],
            "potential_customer_acquisition_channels": ["Society notice boards & WhatsApp", "Nearby dry-cleaner partnership", "Google Maps local pin"],
            "main_challenges": ["Lower ticket size on simple repairs", "Needs reliable pickup/return schedule"],
            "advantages": ["Lowest risk entry into fashion business", "Cash flow starts in Week 1", "Naturally upsells into custom stitching"],
            "difficulty_level": "Beginner Friendly",
            "estimated_monthly_profit": 18500,
            "idea_mode": "home-based",
            "synergies": ["Clothing alterations", "Saree upcycling", "Boutique services"],
        },
        {
            "cluster_id": "fashion_tailoring",
            "keywords": ["embroid", "fashion", "boutique", "saree", "craft", "design", "कढ़ाई", "भरतकाम"],
            "business_name": "Handmade Embroidery & Personalized Ethnic Accessories",
            "business_description": "Craft hand-embroidered dupattas, potli bags, monogrammed handkerchiefs, and festive saree borders for gifting and boutique resale.",
            "target_customers": "Boutique owners, wedding planners, brides, and festival gift buyers.",
            "required_skills": ["Hand embroidery", "Color coordination", "Pattern sketching"],
            "min_investment": 1800,
            "max_investment": 9500,
            "equipment_requirements": ["Wooden embroidery hoops", "Tapestry & aari needles", "Small daylight ring lamp"],
            "raw_material_requirements": ["Silk/cotton potli blanks", "Anchor/resham threads", "Pearls, mirrors & sequin packs", "Eco organza sleeves"],
            "suggested_starting_prices": ["Embroidered potli bag: ₹450–₹950", "Personalized gift kerchief set: ₹399", "Custom saree border panel: ₹1,800+"],
            "potential_customer_acquisition_channels": ["Instagram Reels showcasing stitching process", "Wedding hamper collaborators", "Weekend flea pop-ups"],
            "main_challenges": ["Time-intensive handwork per piece", "Requires accurate pricing for labor hours"],
            "advantages": ["Extremely low startup investment", "Shippable pan-India without spoilage", "High perceived artisanal value"],
            "difficulty_level": "Beginner Friendly",
            "estimated_monthly_profit": 21000,
            "idea_mode": "home-based",
            "synergies": ["Handmade embroidery", "Customized ethnic wear", "Gifting hampers"],
        },
        # --- Food / Culinary ---
        {
            "cluster_id": "food_culinary",
            "keywords": ["cook", "food", "tiffin", "meal", "nutrition", "kitchen", "healthy", "खाना", "टिफिन", "स्वयंपाक", "डबा"],
            "business_name": "Healthy Home-Style Tiffin & Millet Meal Studio",
            "business_description": "Deliver balanced, low-oil regional meals and weekly millet lunch subscriptions crafted fresh for working professionals and elders.",
            "target_customers": "IT professionals, young couples, students, and senior citizens needing reliable home food.",
            "required_skills": ["Home cooking", "Menu planning", "Kitchen hygiene", "Timely batch packing"],
            "min_investment": 4500,
            "max_investment": 22000,
            "equipment_requirements": ["Gas stove & pressure cookers", "Food-grade weighing scale", "Thermal tiffin bags", "Label sticker printer (optional)"],
            "raw_material_requirements": ["Fresh seasonal vegetables & grains", "Millets & cold-pressed oil", "Leak-proof kraft/steel meal boxes"],
            "suggested_starting_prices": ["Trial meal box: ₹130–₹170", "Weekly 5-day plan: ₹650–₹850", "Monthly subscription: ₹2,600–₹3,400"],
            "potential_customer_acquisition_channels": ["WhatsApp apartment broadcasts", "Nearby PG/office flyers", "Google Business listing"],
            "main_challenges": ["Daily freshness & strict delivery punctuality", "Managing vegetable price swings"],
            "advantages": ["Advance weekly subscription cash flow", "Starts cleanly with pre-orders", "High retention once taste wins trust"],
            "difficulty_level": "Beginner Friendly",
            "estimated_monthly_profit": 26500,
            "idea_mode": "home-based",
            "synergies": ["Weekly tiffin plans", "Millet snacks", "Elder-care meal packs"],
        },
        {
            "cluster_id": "food_culinary",
            "keywords": ["bak", "cake", "sweet", "snack", "spice", "masala", "pickle", "food", "बेक", "मसाले"],
            "business_name": "Small-Batch Artisanal Masalas, Pickles & Dry Snacks",
            "business_description": "Produce preservative-free regional spice blends, millet laddoos, and homemade pickles packaged cleanly for urban pantries and gifting.",
            "target_customers": "Health-conscious households, NRIs, working parents, and local organic stores.",
            "required_skills": ["Cooking & roasting", "Recipe standardization", "Shelf-life packaging"],
            "min_investment": 3500,
            "max_investment": 18000,
            "equipment_requirements": ["Heavy-duty mixer grinder", "Sealing machine for pouches", "Digital kitchen scale", "Air-tight storage bins"],
            "raw_material_requirements": ["Whole spices & millets", "Jaggery/cold-pressed oils", "Food-grade zip kraft pouches", "FSSAI basic label"],
            "suggested_starting_prices": ["200g signature masala: ₹160–₹240", "250g roasted snack pack: ₹190–₹290", "Festive tasting trio: ₹649"],
            "potential_customer_acquisition_channels": ["WhatsApp Business catalog", "Local kirana/organic store shelf", "Housing society exhibitions"],
            "main_challenges": ["Consistent batch taste & shelf-life testing", "Competing against packaged retail brands"],
            "advantages": ["Longer shelf life than daily meals", "Flexible evening/weekend production", "Easy pan-India courier shipping"],
            "difficulty_level": "Beginner Friendly",
            "estimated_monthly_profit": 24000,
            "idea_mode": "home-based",
            "synergies": ["Homemade masalas", "Millet snacks", "Festive hampers"],
        },
        # --- Crafts / Candles / Gifting ---
        {
            "cluster_id": "crafts_decor",
            "keywords": ["craft", "candle", "art", "gift", "hamper", "decor", "jewel", "paint", "कला", "हस्तकला", "कैंडल"],
            "business_name": "Artisanal Soy Candles & Curated Festive Gifting",
            "business_description": "Hand-pour scented soy candles, painted diyas, and personalized return-gift hampers tailored for weddings, corporate HR, and Diwali.",
            "target_customers": "Corporate HR teams, event hosts, apartment communities, and boutique cafes.",
            "required_skills": ["Crafting", "Color & scent pairing", "Gift presentation", "Photography"],
            "min_investment": 3000,
            "max_investment": 16000,
            "equipment_requirements": ["Double-boiler melting pot", "Pouring pitcher & thermometer", "Silicone molds & drying rack"],
            "raw_material_requirements": ["Natural soy wax & cotton wicks", "Essential/fragrance oils", "Glass jars & ceramic vessels", "Ribbon & rigid gift boxes"],
            "suggested_starting_prices": ["Single jar candle: ₹299–₹449", "Festive duo hamper: ₹799", "Corporate bulk gift box: ₹499+/unit"],
            "potential_customer_acquisition_channels": ["Instagram aesthetic reels", "LinkedIn outreach to HR/event firms", "Apartment flea markets"],
            "main_challenges": ["Seasonal spikes (high demand Aug–Dec)", "Breakage protection during shipping"],
            "advantages": ["Strong 45–60% gross margin", "Zero daily spoilage", "Fun creative brand story"],
            "difficulty_level": "Beginner Friendly",
            "estimated_monthly_profit": 25000,
            "idea_mode": "home-based",
            "synergies": ["Soy candles", "Festive hampers", "Corporate return gifts"],
        },
        # --- Beauty & Wellness ---
        {
            "cluster_id": "beauty_wellness",
            "keywords": ["beauty", "makeup", "mehndi", "mehendi", "skin", "herbal", "soap", "yoga", "wellness", "मेहंदी", "योग"],
            "business_name": "At-Home Bridal Mehndi, Grooming & Herbal Care",
            "business_description": "Provide hygienic doorstep mehndi, party makeup, or small-batch herbal ubtan/hair oils trusted by women in nearby residential societies.",
            "target_customers": "Brides, families hosting festivals, working women, and neighborhood moms.",
            "required_skills": ["Personal care / mehndi artistry", "Hygiene & skin sensitivity awareness", "Client hospitality"],
            "min_investment": 2000,
            "max_investment": 15000,
            "equipment_requirements": ["Organized travel vanity kit", "Sterilization pouch & mirror light", "Cone-rolling supplies / glass jars"],
            "raw_material_requirements": ["Organic Sojat henna / essential oils", "Clean herbal powders or makeup basics", "Aftercare balm sachets"],
            "suggested_starting_prices": ["Festive hand mehndi: ₹300–₹700", "Bridal full package: ₹3,500–₹9,000", "Herbal ubtan & oil combo: ₹499"],
            "potential_customer_acquisition_channels": ["Instagram portfolio grid", "Wedding planner referrals", "Ladies' club WhatsApp groups"],
            "main_challenges": ["Weekend/festival booking clusters", "Managing travel time between appointments"],
            "advantages": ["High hourly earnings with minimal capital", "Zero rent overhead", "Strong repeat festive customer base"],
            "difficulty_level": "Beginner Friendly",
            "estimated_monthly_profit": 29000,
            "idea_mode": "hybrid",
            "synergies": ["Bridal mehndi", "Herbal self-care kits", "Home grooming"],
        },
        # --- Digital / Content / Accounting ---
        {
            "cluster_id": "digital_creative",
            "keywords": ["digital", "social", "market", "canva", "design", "write", "account", "computer", "excel", "bookkeep", "मार्केटिंग", "संगणक"],
            "business_name": "Local Business Digital Catalog & Social Media Studio",
            "business_description": "Help neighborhood bakeries, salons, clinics, and boutiques run Instagram posts, Canva festive posters, WhatsApp catalogs, and Google Maps profiles.",
            "target_customers": "Independent shops, home bakers, tuition centers, doctors, and local boutiques.",
            "required_skills": ["Social media literacy", "Canva / visual layout", "Clear written communication", "Client follow-up"],
            "min_investment": 0,
            "max_investment": 10000,
            "equipment_requirements": ["Smartphone or existing laptop", "Reliable Wi-Fi", "Canva free/pro & WhatsApp Business"],
            "raw_material_requirements": ["Zero physical raw materials needed", "Starter portfolio sample templates"],
            "suggested_starting_prices": ["One-time WhatsApp & Google setup: ₹2,500", "Monthly 12-post retainer: ₹4,500–₹8,000", "Festive poster pack (10): ₹1,200"],
            "potential_customer_acquisition_channels": ["Direct visits to 10 nearby shops", "LinkedIn & women founder groups", "Referral discounts"],
            "main_challenges": ["Convincing traditional owners of digital ROI", "Setting revision boundaries per retainer"],
            "advantages": ["Virtually ₹0 investment required", "100% flexible remote hours", "Predictable monthly client retainers"],
            "difficulty_level": "Beginner Friendly",
            "estimated_monthly_profit": 32000,
            "idea_mode": "online",
            "synergies": ["Social media management", "Canva design", "Catalog setup"],
        },
        # --- Teaching / Coaching ---
        {
            "cluster_id": "teaching_coaching",
            "keywords": ["teach", "tutor", "coach", "educat", "kid", "english", "math", "phonics", "music", "dance", "draw", "पढ़ाना", "शिक्षण"],
            "business_name": "Micro-Batch Phonics, Spoken English & Hobby Club",
            "business_description": "Run joyful small-group after-school learning or weekend art/skill workshops (6–8 kids per batch) from home or online via Zoom.",
            "target_customers": "Working parents of children aged 4–12 in nearby apartments or online communities.",
            "required_skills": ["Teaching & patience", "Lesson structuring", "Parent communication"],
            "min_investment": 1000,
            "max_investment": 8000,
            "equipment_requirements": ["Whiteboard / tablet", "Child-friendly seating mats", "Printed flashcards / workbook templates"],
            "raw_material_requirements": ["Stationery, crayons & craft paper", "Printable weekly worksheets"],
            "suggested_starting_prices": ["Monthly 3-day/wk batch: ₹1,200–₹2,200/child", "Weekend workshop pass: ₹399/session", "1-on-1 online spoken English: ₹3,000/mo"],
            "potential_customer_acquisition_channels": ["Parent WhatsApp groups", "Apartment demo session", "School gate referral cards"],
            "main_challenges": ["Aligning timings with school exam calendars", "Maintaining engaging batch energy"],
            "advantages": ["Very low risk & recurring monthly fees", "Deep personal fulfillment", "Easily expands into online recorded kits"],
            "difficulty_level": "Beginner Friendly",
            "estimated_monthly_profit": 24000,
            "idea_mode": "home-based",
            "synergies": ["Phonics micro-batches", "Weekend workshops", "Online tutoring"],
        },
        # --- Zero/Low Budget Community Service ---
        {
            "cluster_id": "retail_agri",
            "keywords": ["farm", "plant", "garden", "nursery", "organic", "retail", "saree", "resell", "flower", "kirana", "organi", "बागवानी", "शेती"],
            "business_name": "Pre-Order Community Essentials & Eco-Gifting Concierge",
            "business_description": "Curate farm-fresh greens, indoor herb kits, eco cloth bags, or regional handloom sarees on a pre-order basis with zero dead stock.",
            "target_customers": "Eco-conscious apartment families, elders, and busy professionals.",
            "required_skills": ["Sourcing & negotiation", "Community relationship building", "Order tracking on WhatsApp"],
            "min_investment": 1500,
            "max_investment": 12000,
            "equipment_requirements": ["Smartphone with UPI QR", "Simple Google Sheet/notebook ledger", "Reusable delivery tote"],
            "raw_material_requirements": ["Supplier tie-ups (zero upfront stock via pre-order)", "Paper bags & thank-you tags"],
            "suggested_starting_prices": ["Herb starter kit: ₹299–₹499", "Weekly greens subscription: ₹350/wk", "Curated saree sourcing margin: 18–25%"],
            "potential_customer_acquisition_channels": ["Apartment green clubs", "WhatsApp broadcast list", "Weekend community table"],
            "main_challenges": ["Supplier consistency & quality checks", "Logistics across scattered drop points"],
            "advantages": ["Minimal upfront risk through pre-orders", "Scales naturally with community trust", "Supports local farmers/artisans too"],
            "difficulty_level": "Beginner Friendly",
            "estimated_monthly_profit": 19500,
            "idea_mode": "hybrid",
            "synergies": ["Indoor plant kits", "Regional reselling", "Zero-stock pre-orders"],
        },
    ]


def _translate_demo_note(language: str) -> str:
    if language == "hi":
        return "डेमो मोड (निर्धारित नमूना डेटा) — लाइव Gemini AI कुंजी कॉन्फ़िगर नहीं है या API अनुपलब्ध है।"
    if language == "mr":
        return "डेमो मोड (नमुना डेटा) — थेट Gemini AI की उपलब्ध नाही किंवा API तात्पुरते बंद आहे."
    return "Demo Mode (Deterministic Sample Data) — Live Gemini API key is not configured or unavailable."


def _build_demo_opportunities(
    *,
    skills: list[str],
    interests: list[str],
    experience_level: str,
    budget: float,
    location: str,
    language: str,
    working_hours: str,
    business_preference: str,
) -> list[dict[str, Any]]:
    catalog = _demo_catalog()
    combined = " ".join(skills + interests).lower()

    scored: list[tuple[int, dict[str, Any]]] = []
    for item in catalog:
        kw_score = sum(3 for kw in item["keywords"] if kw in combined)
        # Prefer low-cost models automatically for very tight budgets (< ₹5,000)
        budget_bonus = 3 if (budget < 5000 and item["min_investment"] <= max(3500, budget + 1500)) else 0
        pref_bonus = 2 if item["idea_mode"] == business_preference else 0
        scored.append((kw_score + budget_bonus + pref_bonus, item))

    scored.sort(key=lambda pair: pair[0], reverse=True)
    # Pick top 4 ensuring diverse ideas
    chosen = [pair[1] for pair in scored[:4]]

    loc_label = (location or "your city").strip()
    skill_str = ", ".join(skills[:3]) if skills else "your adaptable strengths"

    enriched: list[dict[str, Any]] = []
    for item in chosen:
        if language == "hi":
            why = (
                f"यह अवसर आपके कौशल ({skill_str}), ₹{budget:,.0f} बजट और {working_hours} के समय के अनुसार "
                f"'{business_preference}' तरीके से {loc_label} में छोटे पायलट से शुरू करने के लिए उपयुक्त है।"
            )
        elif language == "mr":
            why = (
                f"हा व्यवसाय तुमच्या कौशल्यांना ({skill_str}), ₹{budget:,.0f} बजेटला आणि {working_hours} वेळेत "
                f"'{business_preference}' पद्धतीने {loc_label} मध्ये छोट्या पायलटने सुरू करण्यासाठी उत्तम आहे."
            )
        else:
            why = (
                f"Matches your background in {skill_str} at a {experience_level} level, fits a "
                f"{business_preference} style within {working_hours}, and can be tested in {loc_label} "
                f"starting near ₹{item['min_investment']:,.0f} against your ₹{budget:,.0f} budget."
            )

        enriched.append(
            {
                **item,
                "why_this_suits_you": why,
            }
        )
    return enriched


def generate_opportunities(
    *,
    skills: list[str],
    experience_level: str,
    interests: list[str],
    budget: float,
    location: str,
    preferred_language: str,
    working_hours: str,
    business_preference: str,
) -> dict[str, Any]:
    """Main entry point: analyze profile, try Gemini AI with retries/validation, else clear demo fallback."""
    analysis = analyze_user_skills(
        skills=skills,
        interests=interests,
        budget=budget,
        experience_level=experience_level,
        location=location,
        working_hours=working_hours,
        business_preference=business_preference,
    )

    prompt = _build_structured_prompt(
        skills=analysis["normalized_skills"],
        interests=interests,
        experience_level=experience_level,
        budget=budget,
        location=analysis["location"],
        language=preferred_language,
        working_hours=working_hours,
        business_preference=business_preference,
        analysis=analysis,
    )

    ai_payload, error_reason = _invoke_gemini_json(prompt, max_retries=2)

    if ai_payload and ai_payload.get("opportunities"):
        raw_items = ai_payload["opportunities"]
        generation_mode = "live-ai"
        is_demo = False
        data_source_note = "Live AI Response — Generated by Google Gemini API and validated with Pydantic."
    else:
        raw_items = _build_demo_opportunities(
            skills=analysis["normalized_skills"],
            interests=interests,
            experience_level=experience_level,
            budget=budget,
            location=analysis["location"],
            language=preferred_language,
            working_hours=working_hours,
            business_preference=business_preference,
        )
        generation_mode = "demo-fallback"
        is_demo = True
        if error_reason == "missing_key":
            data_source_note = _translate_demo_note(preferred_language)
        else:
            data_source_note = (
                f"Demo Mode (Deterministic Fallback) — Live Gemini API call returned '{error_reason}' "
                "after retries; showing validated curated opportunities instead."
            )

    primary_cluster = analysis["detected_clusters"][0]
    processed: list[dict[str, Any]] = []

    for item in raw_items[:4]:
        min_inv = max(0.0, float(item.get("min_investment", 0)))
        max_inv = max(min_inv, float(item.get("max_investment", min_inv)))
        inv_label = (
            "₹0 (Zero-inventory start)"
            if max_inv == 0
            else f"₹{min_inv:,.0f} – ₹{max_inv:,.0f}"
        )
        req_skills = [str(s) for s in item.get("required_skills", [])] or ["Communication"]
        eq_reqs = [str(s) for s in item.get("equipment_requirements", [])] or ["Smartphone"]
        mat_reqs = [str(s) for s in item.get("raw_material_requirements", [])] or ["Minimal supplies"]

        budget_compat = compute_budget_compatibility(budget, min_inv, max_inv)
        skill_compat = compute_skill_compatibility(
            analysis["normalized_skills"],
            req_skills,
            experience_level,
            matched_count_hint=len(primary_cluster["matched_skills"]) if generation_mode == "demo-fallback" else 1,
        )
        feasibility = compute_feasibility(
            skill_score=skill_compat["score"],
            budget_score=budget_compat["score"],
            difficulty_level=str(item.get("difficulty_level", "Beginner Friendly")),
            equipment_count=len(eq_reqs),
            raw_material_count=len(mat_reqs),
            business_preference=business_preference,
            working_hours=working_hours,
            idea_mode=str(item.get("idea_mode", "home-based")),
        )

        processed.append(
            {
                "business_name": str(item.get("business_name", "Local Skill Venture"))[:200],
                "business_description": str(item.get("business_description", "")),
                "target_customers": str(item.get("target_customers", "Local households & professionals"))[:320],
                "required_skills": req_skills,
                "min_investment": min_inv,
                "max_investment": max_inv,
                "investment_label": inv_label,
                "equipment_requirements": eq_reqs,
                "raw_material_requirements": mat_reqs,
                "suggested_starting_prices": [str(p) for p in item.get("suggested_starting_prices", [])],
                "potential_customer_acquisition_channels": [
                    str(c) for c in item.get("potential_customer_acquisition_channels", [])
                ],
                "main_challenges": [str(c) for c in item.get("main_challenges", [])],
                "advantages": [str(a) for a in item.get("advantages", [])],
                "difficulty_level": str(item.get("difficulty_level", "Beginner Friendly"))[:40],
                "budget_compatibility": budget_compat,
                "skill_compatibility": skill_compat,
                "feasibility": feasibility,
                "why_this_suits_you": str(item.get("why_this_suits_you", "")),
                "skill_cluster": primary_cluster["cluster_name"],
                "matched_skills": primary_cluster["matched_skills"],
                "related_synergies": list(item.get("synergies") or primary_cluster["related_opportunities"])[:4],
                "estimated_monthly_profit": float(item.get("estimated_monthly_profit", 18000)),
                "language": preferred_language,
                "generation_mode": generation_mode,
                "is_demo": is_demo,
                "data_source_note": data_source_note,
                "is_saved": False,
                "input_snapshot": {
                    "skills": analysis["normalized_skills"],
                    "interests": interests,
                    "experience_level": experience_level,
                    "budget": budget,
                    "location": analysis["location"],
                    "working_hours": working_hours,
                    "business_preference": business_preference,
                    "language": preferred_language,
                },
            }
        )

    return {
        "generation_mode": generation_mode,
        "is_demo": is_demo,
        "data_source_note": data_source_note,
        "disclaimer": INDICATIVE_DISCLAIMER,
        "profile_analysis": analysis,
        "opportunities": processed,
    }
