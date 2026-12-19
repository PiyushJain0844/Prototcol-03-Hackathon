"""Skill Intelligence & Transparent Feasibility Scoring Engine for UdyamSakhi.

Understands relationships across Indian women entrepreneurs' skill clusters,
maps complementary skills to realistic micro-business synergies, and computes
an explainable, weighted feasibility score.
"""

from __future__ import annotations

from typing import Any

INDICATIVE_DISCLAIMER = (
    "Indicative assessment only — calculated transparently from your skills, budget, "
    "resource requirements, and stated preferences. It is not a guarantee of business success. "
    "Validate local customer demand with a small pilot before making major investments."
)

SKILL_CLUSTERS: list[dict[str, Any]] = [
    {
        "id": "fashion_tailoring",
        "name": "Tailoring, Embroidery & Fashion Design",
        "keywords": [
            "tailor", "stitch", "sewing", "embroid", "fashion", "design", "blouse",
            "saree", "alter", "boutique", "aari", "zari", "knit", "crochet", "garment",
            "सिलाई", "कढ़ाई", "फैशन", "शिवणकाम", "भरतकाम", "ब्लाउज",
        ],
        "related_opportunities": [
            "Custom blouse designing",
            "Clothing alterations & fitting",
            "Handmade embroidery accents",
            "Customized ethnic & festive wear",
            "Home-based boutique services",
        ],
        "synergy_explanation": (
            "Combining garment construction with embroidery and design sensibility lets you "
            "move beyond low-margin repairs into high-margin bridal, festive, and saree-upcycling orders."
        ),
    },
    {
        "id": "food_culinary",
        "name": "Culinary, Baking & Healthy Foods",
        "keywords": [
            "cook", "bak", "food", "tiffin", "meal", "snack", "pickle", "papad",
            "spice", "masala", "sweet", "cake", "millet", "nutrition", "kitchen",
            "cater", "homemade", "खाना", "बेक", "टिफिन", "मसाले", "स्वयंपाक", "डबा",
        ],
        "related_opportunities": [
            "Healthy home-cooked tiffin subscriptions",
            "Small-batch homemade masalas & chutneys",
            "Millet & guilt-free evening snacks",
            "Custom celebration cakes & dessert boxes",
            "Festival faral & pickle hampers",
        ],
        "synergy_explanation": (
            "Pairing cooking proficiency with nutrition awareness and batch consistency "
            "supports repeat weekly subscriptions with predictable monthly cash flow."
        ),
    },
    {
        "id": "beauty_wellness",
        "name": "Beauty, Skincare, Mehndi & Wellness",
        "keywords": [
            "beauty", "makeup", "mehndi", "mehendi", "henna", "skin", "hair",
            "parlour", "salon", "herbal", "soap", "ubtan", "yoga", "wellness",
            "fitness", "aromatherap", "ब्यूटी", "मेहंदी", "योग", "सौंदर्य",
        ],
        "related_opportunities": [
            "At-home bridal & festive mehndi services",
            "Small-batch herbal skincare & ubtan",
            "Personal grooming & makeup studio",
            "Women-only guided yoga & wellness batches",
            "Curated self-care gift kits",
        ],
        "synergy_explanation": (
            "Blending personal care skills with trust and word-of-mouth referrals in residential "
            "communities unlocks strong repeat bookings and festive peak revenue."
        ),
    },
    {
        "id": "crafts_decor",
        "name": "Handicrafts, Candles & Festive Gifting",
        "keywords": [
            "craft", "art", "paint", "candle", "resin", "jewel", "decor", "pottery",
            "clay", "toran", "rangoli", "gift", "hamper", "diya", "handmade", "macrame",
            "कला", "हस्तकला", "कैंडल", "रांगोळी", "गिफ्ट",
        ],
        "related_opportunities": [
            "Eco-friendly soy candles & festive diyas",
            "Handmade jewelry & beaded accessories",
            "Personalized wedding & corporate gift hampers",
            "Hand-painted home decor & wall art",
            "Festival torans & eco return-gifts",
        ],
        "related_tags": ["gifting", "decor", "festival"],
        "synergy_explanation": (
            "Creative craft skills multiply in value when bundled as curated gifting sets for "
            "weddings, baby showers, corporate HR events, and Diwali/Ganeshotsav seasons."
        ),
    },
    {
        "id": "teaching_coaching",
        "name": "Teaching, Tutoring & Skill Coaching",
        "keywords": [
            "teach", "tutor", "coach", "educat", "phonics", "math", "english",
            "music", "dance", "draw", "abacus", "school", "kid", "child", "daycare",
            "mentor", "पढ़ाना", "शिक्षण", "क्लास", "शिकवणे",
        ],
        "related_opportunities": [
            "After-school micro-tuition & phonics batches",
            "Weekend hobby & art workshops for kids",
            "Spoken English & confidence classes",
            "Online music, craft, or cooking micro-courses",
            "Safe neighborhood activity club / creche",
        ],
        "synergy_explanation": (
            "Teaching requires minimal equipment and capital while delivering high recurring "
            "monthly fee revenue inside residential communities and online groups."
        ),
    },
    {
        "id": "digital_creative",
        "name": "Digital Services, Social Media & Design",
        "keywords": [
            "digital", "social", "market", "instagram", "canva", "graphic", "design",
            "write", "content", "video", "edit", "computer", "excel", "account",
            "bookkeep", "admin", "virtual", "assist", "data", "translate", "typing",
            "डिजिटल", "लेखन", "संगणक", "मार्केटिंग",
        ],
        "related_opportunities": [
            "Instagram & WhatsApp catalog management for local shops",
            "Canva poster & festive greeting design service",
            "Small-business bookkeeping & GST readiness help",
            "Bilingual content writing & translation studio",
            "Virtual assistant retainers for founders & clinics",
        ],
        "synergy_explanation": (
            "Digital and communication skills let you launch with near-zero inventory, work "
            "flexible hours from home, and earn recurring monthly client retainers."
        ),
    },
    {
        "id": "retail_agri",
        "name": "Organic Products, Gardening & Community Retail",
        "keywords": [
            "farm", "agri", "organic", "plant", "garden", "nursery", "flower",
            "garland", "kirana", "resell", "saree", "retail", "shop", "dairy",
            "mushroom", "honey", "bag", "jute", "बागवानी", "शेती", "किराना",
        ],
        "related_opportunities": [
            "Balcony herb & indoor plant nursery",
            "Fresh floral garlands & puja subscription packs",
            "Curated regional saree / textile reselling",
            "Organic pantry staples & cold-pressed supplies",
            "Eco cloth & jute bag supply for local stores",
        ],
        "synergy_explanation": (
            "Direct neighborhood relationships combined with sourcing discipline turn everyday "
            "essentials into steady, loyal repeat-order micro-enterprises."
        ),
    },
]


def classify_budget_tier(budget: float) -> str:
    if budget <= 0:
        return "Zero / Skill-Only Start (₹0)"
    if budget < 5000:
        return "Ultra-Low Micro Budget (Under ₹5,000)"
    if budget < 20000:
        return "Starter Home Budget (₹5,000–₹20,000)"
    if budget < 75000:
        return "Growing Venture Budget (₹20,000–₹75,000)"
    return "Scale-Ready Budget (₹75,000+)"


def analyze_user_skills(
    skills: list[str],
    interests: list[str],
    budget: float,
    experience_level: str,
    location: str,
    working_hours: str,
    business_preference: str,
) -> dict[str, Any]:
    """Extract normalized skills, detect cluster synergies, and flag input edge cases."""
    warnings: list[str] = []
    cleaned_skills = [s.strip() for s in skills if s and s.strip()]
    cleaned_interests = [i.strip() for i in interests if i and i.strip()]

    if not cleaned_skills:
        warnings.append(
            "No specific skills were entered — showing versatile, beginner-friendly service "
            "and micro-business opportunities. Add 2–3 skills for sharper matches."
        )
    if budget < 3000:
        warnings.append(
            f"Very low starting budget (₹{budget:,.0f}) detected — prioritizing zero-inventory, "
            "pre-order, and skill-first business models to protect your savings."
        )
    if not (location or "").strip():
        warnings.append("Location was blank — using general Indian urban/semi-urban market assumptions.")

    combined_text = " ".join(cleaned_skills + cleaned_interests).lower()
    detected: list[dict[str, Any]] = []

    for cluster in SKILL_CLUSTERS:
        hits = []
        for s in cleaned_skills + cleaned_interests:
            sl = s.lower()
            if any(kw in sl for kw in cluster["keywords"]):
                if s not in hits:
                    hits.append(s)
        kw_hits = sum(1 for kw in cluster["keywords"] if kw in combined_text)
        if hits or kw_hits > 0:
            detected.append(
                {
                    "_score": kw_hits * 2 + len(hits),
                    "cluster_name": cluster["name"],
                    "matched_skills": hits or cleaned_skills[:2] or ["Everyday organizing & care"],
                    "related_opportunities": cluster["related_opportunities"],
                    "synergy_explanation": cluster["synergy_explanation"],
                }
            )

    detected.sort(key=lambda c: c["_score"], reverse=True)
    top_clusters = [
        {
            "cluster_name": c["cluster_name"],
            "matched_skills": c["matched_skills"],
            "related_opportunities": c["related_opportunities"],
            "synergy_explanation": c["synergy_explanation"],
        }
        for c in detected[:3]
    ]

    if not top_clusters:
        # Provide sensible default skill cluster insight when input is very novel or blank
        fallback_cluster = SKILL_CLUSTERS[1] if "food" in combined_text else SKILL_CLUSTERS[5]
        top_clusters = [
            {
                "cluster_name": "Versatile Community & Skill-First Ventures",
                "matched_skills": cleaned_skills[:3] or ["Communication", "Reliability"],
                "related_opportunities": [
                    "WhatsApp neighborhood concierge & gifting",
                    "Local social media / catalog support",
                    "Pre-order homemade specialty products",
                ],
                "synergy_explanation": fallback_cluster["synergy_explanation"],
            }
        ]

    return {
        "normalized_skills": cleaned_skills,
        "experience_level": experience_level,
        "budget_tier": classify_budget_tier(budget),
        "business_preference": business_preference,
        "working_hours": working_hours or "15–25 hrs/week",
        "location": (location or "India (General)").strip(),
        "detected_clusters": top_clusters,
        "warnings": warnings,
    }


def compute_budget_compatibility(
    user_budget: float,
    min_inv: float,
    max_inv: float,
) -> dict[str, Any]:
    """Return transparent budget compatibility score, label, and explanation."""
    if min_inv <= 0:
        return {
            "score": 96,
            "label": "Excellent Fit",
            "explanation": "Requires almost zero upfront capital — safe even on a tight budget.",
        }
    if user_budget >= max_inv:
        return {
            "score": 95,
            "label": "Comfortably Within Budget",
            "explanation": f"Your ₹{user_budget:,.0f} budget covers full launch setup (₹{min_inv:,.0f}–₹{max_inv:,.0f}) with buffer left for marketing.",
        }
    if user_budget >= min_inv:
        ratio = (user_budget - min_inv) / max(1.0, max_inv - min_inv)
        score = min(92, max(76, round(76 + ratio * 16)))
        return {
            "score": score,
            "label": "Good Fit (Start Lean)",
            "explanation": f"Your ₹{user_budget:,.0f} covers the lean entry cost (₹{min_inv:,.0f}). Begin with pre-orders before upgrading equipment.",
        }
    gap = min_inv - user_budget
    coverage = user_budget / max(1.0, min_inv)
    score = max(32, min(68, round(coverage * 70)))
    label = "Tight Budget — Phase Launch" if coverage >= 0.5 else "Needs Seed Support"
    return {
        "score": score,
        "label": label,
        "explanation": (
            f"Estimated starter cost is ₹{min_inv:,.0f} (~₹{gap:,.0f} above your current ₹{user_budget:,.0f}). "
            "Consider starting with sample pre-orders or checking Mudra Shishu / SHG support."
        ),
    }


def compute_skill_compatibility(
    user_skills: list[str],
    required_skills: list[str],
    experience_level: str,
    matched_count_hint: int = 0,
) -> dict[str, Any]:
    """Score alignment between user's entered skills/experience and business requirements."""
    u_tokens = {tok for s in user_skills for tok in s.lower().replace(",", " ").split() if len(tok) > 2}
    req_matches = 0
    for req in required_skills:
        r_tokens = {tok for tok in req.lower().replace(",", " ").split() if len(tok) > 2}
        if u_tokens & r_tokens or any(rt[:4] in ut or ut[:4] in rt for rt in r_tokens for ut in u_tokens if len(rt) >= 4 and len(ut) >= 4):
            req_matches += 1

    base = 70
    if not user_skills:
        score = 68 if experience_level == "beginner" else 74
        return {
            "score": score,
            "label": "Learnable Match",
            "explanation": "Designed to be easy to pick up quickly even without specialized prior experience.",
        }

    total_req = max(1, len(required_skills))
    overlap_ratio = min(1.0, (req_matches + matched_count_hint) / max(1, total_req))
    exp_bonus = {"beginner": 2, "intermediate": 6, "experienced": 10}.get(experience_level, 4)
    score = min(97, max(62, round(base + overlap_ratio * 20 + exp_bonus)))
    label = "Excellent Match" if score >= 88 else "Strong Match" if score >= 76 else "Moderate Match"
    explanation = (
        f"Directly aligns with your stated strengths ({', '.join(user_skills[:3])}) "
        f"at a {experience_level} experience level."
    )
    return {"score": score, "label": label, "explanation": explanation}


def _extract_hours_number(working_hours: str) -> int:
    digits = "".join(ch if ch.isdigit() or ch == " " else " " for ch in (working_hours or ""))
    nums = [int(p) for p in digits.split() if p.isdigit()]
    if not nums:
        return 18
    return max(nums) if len(nums) == 1 else round(sum(nums) / len(nums))


def compute_feasibility(
    *,
    skill_score: int,
    budget_score: int,
    difficulty_level: str,
    equipment_count: int,
    raw_material_count: int,
    business_preference: str,
    working_hours: str,
    idea_mode: str = "home-based",
) -> dict[str, Any]:
    """Transparent weighted feasibility assessment (never a guarantee)."""
    diff_lower = (difficulty_level or "").lower()
    if "beginner" in diff_lower or "easy" in diff_lower:
        complexity_score = 92
        complexity_note = "Low operational complexity; suitable for rapid pilot launch."
    elif "advanced" in diff_lower or "hard" in diff_lower:
        complexity_score = 58
        complexity_note = "Higher skill/operations complexity; test carefully before scaling."
    else:
        complexity_score = 76
        complexity_note = "Moderate complexity; manageable with simple weekly routines."

    total_items = equipment_count + raw_material_count
    resource_score = max(55, min(95, 96 - total_items * 4))
    resource_note = f"{equipment_count} equipment items and {raw_material_count} recurring materials needed."

    hours_val = _extract_hours_number(working_hours)
    pref_score = 88
    if business_preference == idea_mode:
        pref_score += 7
    elif idea_mode == "hybrid" or business_preference == "hybrid":
        pref_score += 3
    else:
        pref_score -= 10
    if hours_val < 12 and "advanced" in diff_lower:
        pref_score -= 14
    pref_score = max(52, min(96, pref_score))
    pref_note = f"Aligned with {business_preference} setup and ~{hours_val} hrs/week availability."

    overall = round(
        skill_score * 0.30
        + budget_score * 0.25
        + complexity_score * 0.15
        + resource_score * 0.15
        + pref_score * 0.15
    )

    if overall >= 85:
        rating = "High Feasibility"
    elif overall >= 72:
        rating = "Strong Potential"
    elif overall >= 58:
        rating = "Moderate Feasibility"
    else:
        rating = "Needs Careful Planning"

    return {
        "overall_score": overall,
        "rating": rating,
        "breakdown": [
            {
                "factor": "Skill Compatibility",
                "score": skill_score,
                "weight_pct": 30,
                "note": "How closely your existing skills match delivery requirements.",
            },
            {
                "factor": "Budget Compatibility",
                "score": budget_score,
                "weight_pct": 25,
                "note": "Whether your available capital covers starter investment safely.",
            },
            {
                "factor": "Execution Simplicity",
                "score": complexity_score,
                "weight_pct": 15,
                "note": complexity_note,
            },
            {
                "factor": "Resource Readiness",
                "score": resource_score,
                "weight_pct": 15,
                "note": resource_note,
            },
            {
                "factor": "Preference & Time Fit",
                "score": pref_score,
                "weight_pct": 15,
                "note": pref_note,
            },
        ],
        "disclaimer": INDICATIVE_DISCLAIMER,
    }
