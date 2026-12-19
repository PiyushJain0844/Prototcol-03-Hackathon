"""Modular AI Studio Service with separate Gemini prompt templates for:
1. 30-Day Personalized Launch Roadmap (6 phases)
2. Business Naming
3. Complete Brand Identity & Detailed Logo Concepts (no broken image placeholders)
4. Multi-platform Marketing Content (EN / HI / MR)

Validates all structured AI responses with Pydantic and transparently flags
live-ai vs demo-fallback mode.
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

logger = logging.getLogger(__name__)

LANG_NAMES = {
    "en": "English",
    "hi": "Hindi (Devanagari script)",
    "mr": "Marathi (Devanagari script)",
}

ROADMAP_PHASES = [
    (1, "Days 1–5: Business planning"),
    (2, "Days 6–10: Resource preparation"),
    (3, "Days 11–15: Product/service development"),
    (4, "Days 16–20: Branding and online presence"),
    (5, "Days 21–25: Customer outreach and marketing"),
    (6, "Days 26–30: Feedback and improvement"),
]

# ---------- Dedicated Prompt Templates ----------
ROADMAP_PROMPT_TEMPLATE = """
You are UdyamSakhi's launch strategist for Indian women entrepreneurs.
Create a practical 30-day launch roadmap in {language} for:
- Business: {business_name} ({business_category})
- Description: {business_description}
- Target audience: {target_audience}
- Approximate budget: INR {budget:,.0f}

Include EXACTLY 12 concrete tasks (2 per phase) across these exact 6 phases:
1. "Days 1–5: Business planning"
2. "Days 6–10: Resource preparation"
3. "Days 11–15: Product/service development"
4. "Days 16–20: Branding and online presence"
5. "Days 21–25: Customer outreach and marketing"
6. "Days 26–30: Feedback and improvement"

Return ONLY valid JSON:
{{
  "tasks": [
    {{
      "phase": "Days 1–5: Business planning",
      "phase_index": 1,
      "task_title": "string",
      "description": "string",
      "deadline": "Day 2",
      "priority": "high" | "medium" | "low",
      "practical_instructions": "string (clear step-by-step action)"
    }}
  ]
}}
"""

NAMING_PROMPT_TEMPLATE = """
You are a creative Indian brand naming expert.
Generate 4 memorable, culturally resonant business names in {language}.
- Category: {business_category}
- Description: {business_description}
- Target audience: {target_audience}
- Brand personality: {brand_personality}

Return ONLY valid JSON:
{{
  "names": [
    {{"name": "string", "meaning": "string", "vibe": "string"}}
  ],
  "taglines": ["string", "string", "string"]
}}
"""

BRANDING_PROMPT_TEMPLATE = """
You are a senior brand identity designer for women-led startups in India.
Create a complete brand identity kit (with detailed text logo concepts, NOT image URLs) in {language}.
- Category: {business_category}
- Suggested name: {chosen_name}
- Description: {business_description}
- Audience: {target_audience}
- Personality: {brand_personality}

Return ONLY valid JSON:
{{
  "brand_descriptions": ["short bio (1 sentence)", "rich story description (2-3 sentences)"],
  "mission": "string",
  "brand_introduction": "string (friendly WhatsApp/website elevator pitch)",
  "color_palette": [
    {{"name": "string", "hex": "#RRGGBB", "usage": "string"}}
  ],
  "logo_concepts": [
    {{
      "title": "string",
      "symbol_motif": "string",
      "layout": "string",
      "typography": "string",
      "color_usage": "string",
      "description": "string"
    }}
  ],
  "packaging_ideas": ["string", "string", "string"]
}}
"""

MARKETING_PROMPT_TEMPLATE = """
You are an expert small-business marketing copywriter in India.
Write high-converting, respectful, culturally relatable content in {language}.
- Brand: {brand_name} ({business_category})
- Offer / Product: {product_service}
- Target audience: {audience}
- Content type: {content_type}
- Platform: {platform}
- Tone: {tone}
- Content length: {content_length}
- Campaign goal: {goal}

Return ONLY valid JSON:
{{
  "headline": "string",
  "caption": "string (adapted strictly to {content_length} length and {tone} tone)",
  "hashtags": ["#tag1", "#tag2", "#tag3", "#tag4", "#tag5"],
  "cta": "string",
  "poster_copy": "string (3-4 short crisp lines)"
}}
"""


# ---------- Pydantic Validation Schemas for AI JSON ----------
class _RawRoadmapTask(BaseModel):
    phase: str
    phase_index: int = Field(ge=1, le=6)
    task_title: str = Field(min_length=3)
    description: str = Field(min_length=5)
    deadline: str = Field(min_length=3)
    priority: str = "medium"
    practical_instructions: str = ""


class _RawRoadmapBatch(BaseModel):
    tasks: list[_RawRoadmapTask] = Field(min_length=6, max_length=18)


class _RawNamingBatch(BaseModel):
    names: list[dict[str, Any]] = Field(min_length=3)
    taglines: list[str] = Field(min_length=2)


class _RawLogoConcept(BaseModel):
    title: str
    symbol_motif: str
    layout: str
    typography: str
    color_usage: str
    description: str


class _RawBrandingBatch(BaseModel):
    brand_descriptions: list[str] = Field(min_length=1)
    mission: str
    brand_introduction: str
    color_palette: list[dict[str, Any]] = Field(min_length=3)
    logo_concepts: list[_RawLogoConcept] = Field(min_length=2)
    packaging_ideas: list[str] = Field(default_factory=list)


class _RawMarketingBatch(BaseModel):
    headline: str = Field(min_length=3)
    caption: str = Field(min_length=10)
    hashtags: list[str] = Field(default_factory=list)
    cta: str = Field(min_length=3)
    poster_copy: str = Field(min_length=5)


def _call_gemini_validated(
    prompt: str,
    schema_cls: type[BaseModel],
    max_retries: int = 2,
) -> tuple[dict[str, Any] | None, str | None]:
    settings = get_settings()
    if not settings.ai_enabled:
        return None, "missing_key"

    url = (
        f"https://generativelanguage.googleapis.com/v1beta/models/"
        f"{settings.GEMINI_MODEL}:generateContent?key={settings.GEMINI_API_KEY}"
    )
    body = json.dumps(
        {
            "contents": [{"parts": [{"text": prompt}]}],
            "generationConfig": {
                "temperature": 0.7,
                "maxOutputTokens": 2600,
                "responseMimeType": "application/json",
            },
        }
    ).encode("utf-8")

    last_err = "api_error"
    for attempt in range(1, max_retries + 1):
        req = urllib.request.Request(
            url, data=body, headers={"Content-Type": "application/json"}, method="POST"
        )
        try:
            with urllib.request.urlopen(req, timeout=20) as resp:
                payload = json.loads(resp.read().decode("utf-8"))
                raw_text = (
                    payload.get("candidates", [{}])[0]
                    .get("content", {})
                    .get("parts", [{}])[0]
                    .get("text", "")
                )
                cleaned = re.sub(r"^```(?:json)?\s*", "", raw_text.strip())
                cleaned = re.sub(r"\s*```$", "", cleaned)
                parsed = json.loads(cleaned)
                validated = schema_cls.model_validate(parsed)
                return validated.model_dump(), None
        except ValidationError:
            last_err = "validation_failed"
        except (json.JSONDecodeError, KeyError, IndexError, TypeError):
            last_err = "invalid_json"
        except urllib.error.HTTPError as exc:
            last_err = "rate_limited" if exc.code == 429 else f"http_{exc.code}"
        except (urllib.error.URLError, TimeoutError, OSError) as exc:
            last_err = "timeout" if isinstance(exc, TimeoutError) else "network_error"
        if attempt < max_retries:
            time.sleep(0.4 * attempt)
    return None, last_err


# ---------- 1. 30-Day Launch Roadmap ----------
def generate_30day_roadmap(
    *,
    business_name: str,
    business_category: str,
    business_description: str,
    target_audience: str,
    budget: float,
    language: str = "en",
) -> dict[str, Any]:
    prompt = ROADMAP_PROMPT_TEMPLATE.format(
        language=LANG_NAMES.get(language, "English"),
        business_name=business_name,
        business_category=business_category,
        business_description=business_description or business_name,
        target_audience=target_audience,
        budget=budget,
    )
    ai_res, err = _call_gemini_validated(prompt, _RawRoadmapBatch)
    if ai_res:
        return {
            "tasks": ai_res["tasks"],
            "generation_mode": "live-ai",
            "is_demo": False,
            "data_source_note": "Live Gemini AI Roadmap — validated with Pydantic.",
        }

    # Deterministic, domain-aware 30-day plan across all 6 required phases
    b_name = business_name
    cat = (business_category or "small business").lower()
    is_tailor = any(k in (cat + " " + b_name.lower()) for k in ["tailor", "blouse", "boutique", "fashion", "embroid", "saree"])
    is_food = any(k in (cat + " " + b_name.lower()) for k in ["food", "tiffin", "bake", "snack", "masala", "kitchen", "cake"])

    if is_tailor:
        sample_item = "3 sample custom blouses / embroidered swatches"
        reg_note = "Complete free Udyam MSME registration & prepare measurement order cards."
        dev_action = "Stitch pilot pieces for 3 trusted customers and capture daylight fitting photos."
    elif is_food:
        sample_item = "tasting batch of 8–10 signature meals or snack packs"
        reg_note = "Complete basic FSSAI registration online and source food-grade kraft containers."
        dev_action = "Standardize recipe weights, hygiene checklist, and shelf-life labels."
    else:
        sample_item = "3 flagship sample products or starter service packages"
        reg_note = "Complete free Udyam MSME registration and set up a dedicated UPI business QR."
        dev_action = "Deliver a small pilot batch to 5 early buyers to test quality and turnaround time."

    tasks = [
        # Days 1–5
        {
            "phase": "Days 1–5: Business planning",
            "phase_index": 1,
            "task_title": f"Define core offer & customer niche for {b_name}",
            "description": f"Narrow down your top 3 offers tailored to {target_audience}.",
            "deadline": "Day 2",
            "priority": "high",
            "practical_instructions": "Write down the 3 exact items/services, who buys them most often, and why they would pick you over nearby options.",
        },
        {
            "phase": "Days 1–5: Business planning",
            "phase_index": 1,
            "task_title": "Validate unit pricing & profit margin",
            "description": f"Use the Business Simulator to confirm sustainable pricing within ₹{budget:,.0f}.",
            "deadline": "Day 5",
            "priority": "high",
            "practical_instructions": "Include raw materials, labour/time, packaging, delivery, and target at least 30% gross margin per order.",
        },
        # Days 6–10
        {
            "phase": "Days 6–10: Resource preparation",
            "phase_index": 2,
            "task_title": "Shortlist 2 reliable local suppliers",
            "description": "Compare wholesale rates, quality consistency, and delivery timelines.",
            "deadline": "Day 8",
            "priority": "high",
            "practical_instructions": "Visit or call 2 wholesale markets, buy only small trial quantities first, and save vendor contacts in one sheet.",
        },
        {
            "phase": "Days 6–10: Resource preparation",
            "phase_index": 2,
            "task_title": "Set up workspace, UPI QR & basic compliance",
            "description": reg_note,
            "deadline": "Day 10",
            "priority": "medium",
            "practical_instructions": "Separate business payments from household spending by using a dedicated bank account or merchant UPI QR.",
        },
        # Days 11–15
        {
            "phase": "Days 11–15: Product/service development",
            "phase_index": 3,
            "task_title": f"Produce {sample_item}",
            "description": dev_action,
            "deadline": "Day 13",
            "priority": "high",
            "practical_instructions": "Time how long each unit takes so your delivery promises stay realistic and stress-free.",
        },
        {
            "phase": "Days 11–15: Product/service development",
            "phase_index": 3,
            "task_title": "Finalize clean packaging & order workflow",
            "description": "Prepare neat, affordable packaging with thank-you notes and reorder contact.",
            "deadline": "Day 15",
            "priority": "medium",
            "practical_instructions": "Test unboxing in natural light and record a simple checklist: Order → Confirm UPI → Make → Quality Check → Deliver.",
        },
        # Days 16–20
        {
            "phase": "Days 16–20: Branding and online presence",
            "phase_index": 4,
            "task_title": "Generate brand name, palette & logo concept",
            "description": "Use UdyamSakhi Brand Studio to lock in your cohesive visual identity.",
            "deadline": "Day 18",
            "priority": "high",
            "practical_instructions": "Pick 1 primary color + 1 accent color, finalize a tagline, and design a clean profile icon in Canva.",
        },
        {
            "phase": "Days 16–20: Branding and online presence",
            "phase_index": 4,
            "task_title": "Launch WhatsApp Business catalog & Instagram page",
            "description": "Upload 5 crisp daylight photos with clear starting prices and delivery slots.",
            "deadline": "Day 20",
            "priority": "high",
            "practical_instructions": "Set up auto-greeting message, business hours, location pin, and direct UPI payment link.",
        },
        # Days 21–25
        {
            "phase": "Days 21–25: Customer outreach and marketing",
            "phase_index": 5,
            "task_title": "Publish soft-launch campaign across 3 channels",
            "description": "Generate WhatsApp, Instagram & Facebook copy in Marketing Studio.",
            "deadline": "Day 22",
            "priority": "high",
            "practical_instructions": "Share a limited early-bird offer (e.g., 10% off first 15 orders) in society groups, friends circles, and status updates.",
        },
        {
            "phase": "Days 21–25: Customer outreach and marketing",
            "phase_index": 5,
            "task_title": "Personally reach out to 20 warm contacts",
            "description": "Direct warm messages convert 3–5× better than passive posts during launch.",
            "deadline": "Day 25",
            "priority": "medium",
            "practical_instructions": "Send a polite personalized note with 1 photo and clear booking CTA — avoid spamming large groups.",
        },
        # Days 26–30
        {
            "phase": "Days 26–30: Feedback and improvement",
            "phase_index": 6,
            "task_title": "Collect 10 customer reviews & photo testimonials",
            "description": "Follow up 48 hours after delivery to ask what customers loved and what to improve.",
            "deadline": "Day 28",
            "priority": "high",
            "practical_instructions": "Ask permission to share kind WhatsApp reviews on your status and Instagram highlights.",
        },
        {
            "phase": "Days 26–30: Feedback and improvement",
            "phase_index": 6,
            "task_title": "Log Month 1 revenue, expenses & refine next month",
            "description": "Enter actual sales in UdyamSakhi Growth Tracker and adjust best-sellers.",
            "deadline": "Day 30",
            "priority": "high",
            "practical_instructions": "Double down on your highest-margin product, drop slow items, and introduce a repeat bundle for Month 2.",
        },
    ]

    note = (
        "Demo Mode (Deterministic 30-Day Template) — Live Gemini API key not configured."
        if err == "missing_key"
        else f"Demo Mode (Fallback after '{err}') — Validated 30-day launch plan generated."
    )
    return {
        "tasks": tasks,
        "generation_mode": "demo-fallback",
        "is_demo": True,
        "data_source_note": note,
    }


# ---------- 2 & 3. AI Brand Studio (Separate Naming + Branding Prompts) ----------
def generate_brand_studio_kit(
    *,
    business_category: str,
    business_description: str,
    target_audience: str,
    brand_personality: str,
    language: str = "en",
) -> dict[str, Any]:
    lang_name = LANG_NAMES.get(language, "English")

    naming_prompt = NAMING_PROMPT_TEMPLATE.format(
        language=lang_name,
        business_category=business_category,
        business_description=business_description or business_category,
        target_audience=target_audience,
        brand_personality=brand_personality,
    )
    naming_res, name_err = _call_gemini_validated(naming_prompt, _RawNamingBatch)

    if naming_res:
        names = naming_res["names"]
        taglines = naming_res["taglines"]
        chosen_name = str(names[0].get("name", business_category))
    else:
        root = (business_category.split()[0] if business_category.split() else "Sakhi").capitalize()
        if "tailor" in business_category.lower() or "fashion" in business_category.lower():
            names = [
                {"name": "Sutra & Silk Atelier", "meaning": "Threads of timeless craft tailored for modern women", "vibe": brand_personality},
                {"name": "Taanka House", "meaning": "Celebrates delicate hand-stitching and heirloom fitting", "vibe": "Artisanal & Proud"},
                {"name": "KalaVastra Studio", "meaning": "Artful garments customized to every silhouette", "vibe": "Graceful & Festive"},
                {"name": "Sakhi Couture", "meaning": "Warm, trustworthy neighborhood boutique experience", "vibe": "Friendly & Local"},
            ]
        elif "food" in business_category.lower() or "tiffin" in business_category.lower() or "bake" in business_category.lower():
            names = [
                {"name": "Annapurna Hearth", "meaning": "Nourishing, wholesome homemade goodness", "vibe": brand_personality},
                {"name": "Gharana Kitchen Co.", "meaning": "Authentic regional recipes crafted in small batches", "vibe": "Heritage & Trust"},
                {"name": "Poshan Dabba Studio", "meaning": "Balanced everyday wellness meals made fresh", "vibe": "Clean & Modern"},
                {"name": "Sakhi Spice & Grain", "meaning": "Warm woman-led culinary craft", "vibe": "Honest & Local"},
            ]
        else:
            names = [
                {"name": f"{root}Nest Studio", "meaning": "Thoughtful, handcrafted quality born from care", "vibe": brand_personality},
                {"name": f"Kala & {root}", "meaning": "Everyday craft elevated with refined design", "vibe": "Modern & Elegant"},
                {"name": f"Prakriti {root} Co.", "meaning": "Grounded, mindful, and authentically Indian", "vibe": "Warm & Organic"},
                {"name": f"Udyam {root} Collective", "meaning": "Confident woman-owned local enterprise", "vibe": "Bold & Trustworthy"},
            ]
        taglines = [
            "Crafted with care. Tailored for your everyday." if language == "en" else ("प्रेम और भरोसे से निर्मित।" if language == "hi" else "प्रेमाने आणि विश्वासाने घडवलेले."),
            f"Modern quality rooted in {business_category.lower()} craftsmanship.",
            "From local hands directly to your doorstep.",
        ]
        chosen_name = names[0]["name"]

    branding_prompt = BRANDING_PROMPT_TEMPLATE.format(
        language=lang_name,
        business_category=business_category,
        chosen_name=chosen_name,
        business_description=business_description or business_category,
        target_audience=target_audience,
        brand_personality=brand_personality,
    )
    brand_res, brand_err = _call_gemini_validated(branding_prompt, _RawBrandingBatch)

    if brand_res and naming_res:
        return {
            "names": names,
            "taglines": taglines,
            **brand_res,
            "generation_mode": "live-ai",
            "is_demo": False,
            "data_source_note": "Live Gemini AI Brand Kit — Naming & Branding validated with Pydantic.",
        }

    # Detailed text-based logo concepts (never broken images)
    palette = [
        {"name": "Forest Green", "hex": "#164B35", "usage": "Primary logo mark & headings"},
        {"name": "Warm Ivory", "hex": "#FFF9EF", "usage": "Labels, bags & clean backgrounds"},
        {"name": "Muted Gold", "hex": "#D6AD60", "usage": "Premium foil accents & borders"},
        {"name": "Terracotta", "hex": "#C77B58", "usage": "Warmth, tags & call-to-action buttons"},
    ]
    logo_concepts = [
        {
            "title": "Heritage Monogram Emblem",
            "symbol_motif": "Minimalist botanical leaf woven inside a circular brass seal around the founder's initial.",
            "layout": "Centered circular emblem stacked above refined serif brand wordmark and spaced uppercase tagline.",
            "typography": "Elegant serif (Fraunces / Playfair Display) paired with crisp sans-serif subtitle (Plus Jakarta Sans).",
            "color_usage": "Deep emerald (#164B35) icon on warm ivory (#FFF9EF) with fine muted gold (#D6AD60) inner ring.",
            "description": f"Gives {chosen_name} an instant boutique, trustworthy stamp that prints cleanly on cloth tags, kraft bags, and WhatsApp profile avatars.",
        },
        {
            "title": "Modern Artisan Wordmark",
            "symbol_motif": "Single fine-line curved flourish (needle/leaf/spark arc) underlining the primary wordmark.",
            "layout": "Horizontal lockup ideal for Instagram banners, invoice headers, and packaging sleeves.",
            "typography": "Rounded contemporary sans-serif for high readability at small mobile icon sizes.",
            "color_usage": "Charcoal (#252C27) lettering with terracotta (#C77B58) accent line and gold highlight dot.",
            "description": f"Feels approachable and contemporary for {target_audience}, working smoothly on digital catalogs and printed stickers.",
        },
    ]

    desc_short = f"{chosen_name} brings thoughtful, personalized {business_category.lower()} crafted especially for {target_audience.lower()}."
    desc_long = (
        f"Founded with passion and attention to detail, {chosen_name} transforms everyday {business_category.lower()} "
        f"into a dependable, {brand_personality.lower()} experience. "
        f"{business_description.strip() or 'Every order is produced in small batches with honest pricing and personal care.'}"
    )
    brand_intro = (
        f"Namaste! We are {chosen_name} — a woman-led {business_category.lower()} studio serving {target_audience.lower()}. "
        f"We focus on quality craftsmanship, fair transparent pricing, and warm local service. Message us on WhatsApp to explore our latest collection!"
    )

    err = name_err or brand_err
    note = (
        "Demo Mode (Deterministic Brand Kit & Detailed Logo Concepts) — Live Gemini API key not configured."
        if err == "missing_key"
        else f"Demo Mode (Fallback after '{err}') — Detailed text logo concepts provided safely."
    )
    return {
        "names": names,
        "taglines": taglines,
        "brand_descriptions": [desc_short, desc_long],
        "mission": f"To deliver dependable, {brand_personality.lower()} {business_category.lower()} that honors local craft while creating lasting economic independence.",
        "color_palette": palette,
        "logo_concepts": logo_concepts,
        "brand_introduction": brand_intro,
        "packaging_ideas": [
            "Reusable kraft pouch or cotton drawstring bag stamped with your Forest Green emblem.",
            "Pocket thank-you card carrying your brand story + WhatsApp QR code for instant reorders.",
            "Muted Gold round seal sticker to elevate unboxing into a shareable moment.",
        ],
        "generation_mode": "demo-fallback",
        "is_demo": True,
        "data_source_note": note,
    }


# ---------- 4. AI Marketing Studio ----------
def generate_marketing_studio_copy(
    *,
    brand_name: str,
    business_category: str,
    product_service: str,
    audience: str,
    content_type: str,
    platform: str,
    tone: str,
    content_length: str,
    goal: str,
    language: str = "en",
) -> dict[str, Any]:
    prompt = MARKETING_PROMPT_TEMPLATE.format(
        language=LANG_NAMES.get(language, "English"),
        brand_name=brand_name,
        business_category=business_category,
        product_service=product_service,
        audience=audience,
        content_type=content_type,
        platform=platform,
        tone=tone,
        content_length=content_length,
        goal=goal,
    )
    ai_res, err = _call_gemini_validated(prompt, _RawMarketingBatch)
    if ai_res:
        return {
            **ai_res,
            "generation_mode": "live-ai",
            "is_demo": False,
            "data_source_note": "Live Gemini AI Marketing Copy — validated with Pydantic.",
        }

    # Length & tone aware deterministic multilingual generator
    if language == "hi":
        tone_open = {
            "Friendly": f"नमस्ते दोस्तों! {brand_name} से एक प्यारी-सी अपडेट:",
            "Professional": f"{brand_name} की ओर से नमस्कार।",
            "Promotional": f"सीमित समय ऑफ़र! {brand_name} लेकर आया है खास पेशकश!",
        }[tone]
        body_core = f"{audience} के लिए खास {product_service} अब उपलब्ध है। हर ऑर्डर ताज़ा, भरोसेमंद और प्रेम से तैयार किया जाता है।"
        extra = (
            f"\n\nहमारा लक्ष्य: {goal} — स्वच्छ पैकेजिंग, समय पर डिलीवरी और पारदर्शी कीमत।"
            if content_length != "Short"
            else ""
        )
        detail = (
            "\n\n✔ छोटे बैच में गुणवत्ता जांच\n✔ आसान UPI भुगतान\n✔ नियमित ग्राहकों के लिए विशेष छूट"
            if content_length == "Detailed"
            else ""
        )
        headline = f"{brand_name} — {content_type}"
        caption = f"{tone_open}\n\n{body_core}{extra}{detail}"
        cta = "आज ही व्हाट्सऐप पर 'BOOK' मैसेज करें और पहले ऑर्डर पर 10% छूट पाएं।"
        poster_copy = f"{brand_name}\n{product_service}\nविश्वसनीय • स्थानीय • बेहतरीन गुणवत्ता\nआज ही ऑर्डर करें!"
        hashtags = ["#UdyamSakhi", "#VocalForLocal", "#WomenLedBusiness", "#LocalIndia", f"#{platform}India"]
    elif language == "mr":
        tone_open = {
            "Friendly": f"नमस्कार मैत्रिणींनो आणि शेजारी! {brand_name} कडून खास अपडेट:",
            "Professional": f"{brand_name} कडून हार्दिक नमस्कार.",
            "Promotional": f"खास लॉन्च सवलत! {brand_name} ची मर्यादित ऑफर सुरू!",
        }[tone]
        body_core = f"{audience} साठी दर्जेदार आणि खात्रीशीर {product_service} आता बुकिंगसाठी उपलब्ध आहे."
        extra = (
            f"\n\nस्वच्छ पॅकेजिंग, वेळेवर सेवा आणि योग्य किंमत — {goal} साठी खास तयार."
            if content_length != "Short"
            else ""
        )
        detail = (
            "\n\n✔ दर्जेदार घरगुती मानक\n✔ सोपी UPI पेमेंट सुविधा\n✔ पहिल्या ग्राहकांसाठी खास सवलत"
            if content_length == "Detailed"
            else ""
        )
        headline = f"{brand_name} — {content_type}"
        caption = f"{tone_open}\n\n{body_core}{extra}{detail}"
        cta = "व्हॉट्सअॅपवर 'BOOK' मेसेज करा आणि पहिल्या ऑर्डरवर १०% सूट मिळवा."
        poster_copy = f"{brand_name}\n{product_service}\nशुद्ध • विश्वासार्ह • स्थानिक सेवा\nआजच बुकिंग करा!"
        hashtags = ["#UdyamSakhi", "#MarathiUdyojika", "#VocalForLocal", "#SupportLocal", f"#{platform}"]
    else:
        tone_open = {
            "Friendly": f"Hi neighbors! Quick warm update from {brand_name}:",
            "Professional": f"Introducing {brand_name} — quality {business_category.lower()} services.",
            "Promotional": f"Limited Launch Offer from {brand_name} — Book Early & Save!",
        }[tone]
        body_core = f"We are excited to bring thoughtfully crafted {product_service} tailored for {audience}."
        extra = (
            f"\n\nDesigned for {goal.lower()}, every order comes with neat packaging, transparent pricing, and personal care."
            if content_length != "Short"
            else ""
        )
        detail = (
            "\n\nWhy customers choose us:\n• Small-batch quality checked personally\n• Easy WhatsApp booking & UPI payment\n• Flexible local delivery & repeat customer perks"
            if content_length == "Detailed"
            else ""
        )
        headline = f"{brand_name}: {product_service}"
        caption = f"{tone_open}\n\n{body_core}{extra}{detail}"
        cta = f"Reply 'INTERESTED' or message us on {platform} today to reserve your slot!"
        poster_copy = f"{brand_name}\n{product_service}\n{tone} • Trusted Local Quality\n{cta}"
        hashtags = ["#UdyamSakhi", "#WomenEntrepreneursIndia", "#VocalForLocal", "#ShopSmallIndia", f"#{platform}Marketing"]

    note = (
        "Demo Mode (Deterministic Copy Template) — Live Gemini API key not configured."
        if err == "missing_key"
        else f"Demo Mode (Fallback after '{err}') — Ready-to-edit copy generated cleanly."
    )
    return {
        "headline": headline,
        "caption": caption,
        "hashtags": hashtags,
        "cta": cta,
        "poster_copy": poster_copy,
        "generation_mode": "demo-fallback",
        "is_demo": True,
        "data_source_note": note,
    }
