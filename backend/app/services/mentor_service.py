"""Contextual Multilingual AI Business Mentor Service for UdyamSakhi.

Uses privacy-conscious context from:
- User skills & budget
- Selected business opportunity
- Latest financial simulation assumptions
- 30-day launch roadmap progress (detects incomplete marketing tasks)
- Actual recorded orders & revenue

Supports English (en), Hindi (hi), and Marathi (mr) with plain language,
unfamiliar business term explanations, and practical examples.
"""

from __future__ import annotations

import json
import urllib.error
import urllib.request
from typing import Any

from backend.app.core.config import get_settings

LANGUAGE_LABELS = {
    "en": "English (simple, warm, encouraging, jargon-free)",
    "hi": "Hindi in Devanagari script (सरल, अपनापन भरी और व्यावहारिक भाषा)",
    "mr": "Marathi in Devanagari script (सोपी, आपुलकीची आणि व्यावहारिक भाषा)",
}


def _call_gemini_mentor(prompt: str) -> tuple[str | None, str]:
    settings = get_settings()
    if not settings.ai_enabled:
        return None, "demo-fallback"

    url = (
        f"https://generativelanguage.googleapis.com/v1beta/models/"
        f"{settings.GEMINI_MODEL}:generateContent?key={settings.GEMINI_API_KEY}"
    )
    body = json.dumps(
        {
            "contents": [{"parts": [{"text": prompt}]}],
            "generationConfig": {"temperature": 0.65, "maxOutputTokens": 900},
        }
    ).encode("utf-8")

    req = urllib.request.Request(
        url, data=body, headers={"Content-Type": "application/json"}, method="POST"
    )
    try:
        with urllib.request.urlopen(req, timeout=18) as resp:
            payload = json.loads(resp.read().decode("utf-8"))
            text = (
                payload.get("candidates", [{}])[0]
                .get("content", {})
                .get("parts", [{}])[0]
                .get("text", "")
            )
            if text and text.strip():
                return text.strip(), "live-ai"
    except (urllib.error.URLError, TimeoutError, KeyError, IndexError, json.JSONDecodeError):
        pass
    return None, "demo-fallback"


def build_suggested_questions(context: dict[str, Any], language: str) -> list[str]:
    biz = context.get("active_business") or "my small business"
    pending_mkt = context.get("pending_marketing_tasks", 0)

    if language == "hi":
        qs = [
            f"'{biz}' के लिए सही कीमत कैसे तय करूं?",
            "मेरे पहले 15 ग्राहक व्हाट्सऐप से कैसे मिलें?",
            "खर्च और मुनाफा अलग कैसे संभालूं?",
        ]
        if pending_mkt > 0:
            qs.insert(0, "मेरे मार्केटिंग टास्क बाकी हैं — आज क्या आसान कदम लूं?")
        return qs

    if language == "mr":
        qs = [
            f"'{biz}' साठी योग्य किंमत कशी ठरवावी?",
            "व्हॉट्सअॅपवरून पहिले १५ ग्राहक कसे मिळवायचे?",
            "व्यवसायाचा खर्च आणि नफा वेगळा कसा ठेवावा?",
        ]
        if pending_mkt > 0:
            qs.insert(0, "माझी मार्केटिंग कामे बाकी आहेत — आज कोणते पहिले पाऊल उचलू?")
        return qs

    qs = [
        f"How should I price products for {biz}?",
        "How can I find my first 20 local customers?",
        "Explain gross profit vs net profit with an example.",
        "How do I reply politely when customers bargain on price?",
    ]
    if pending_mkt > 0:
        qs.insert(0, "I haven't finished my marketing tasks yet — what should I do today?")
    return qs[:4]


def generate_contextual_mentor_reply(
    *,
    user_message: str,
    language: str,
    topic: str,
    context: dict[str, Any],
) -> tuple[str, str]:
    lang_label = LANGUAGE_LABELS.get(language, LANGUAGE_LABELS["en"])
    active_biz = context.get("active_business") or "an early-stage micro-business"
    skills = ", ".join(context.get("skills") or []) or "general home-based strengths"
    budget = context.get("budget")
    budget_text = f"₹{budget:,.0f}" if budget is not None else "modest starter budget"
    rm_pct = context.get("roadmap_progress_pct", 0)
    pending_mkt = context.get("pending_marketing_tasks", 0)
    actual_orders = context.get("actual_orders_count", 0)
    actual_rev = context.get("actual_revenue", 0.0)
    fin_summary = context.get("latest_financial_summary") or "No simulator estimate saved yet"

    # Privacy-conscious prompt — never sends emails, phone numbers, keys, or private IDs
    prompt = f"""
You are Sakhi AI, an encouraging, practical entrepreneurship mentor for Indian women founders.
Always reply naturally in {lang_label}.
Avoid complex business jargon; if you mention a term like "margin" or "break-even", briefly explain it in plain words with a short INR example.

ANONYMIZED BUSINESS CONTEXT:
- Selected business: {active_biz}
- Core skills: {skills}
- Available starter budget: {budget_text}
- Latest financial calculation: {fin_summary}
- 30-day roadmap completion: {rm_pct}% ({pending_mkt} marketing/outreach task(s) still pending)
- Actual recorded orders so far: {actual_orders} (₹{actual_rev:,.0f} recorded sales)

Topic hint: {topic}
Founder's question: {user_message}

Give 3–5 clear, actionable steps tailored directly to her business context.
"""
    raw, source = _call_gemini_mentor(prompt)
    if raw:
        return raw, source

    q = user_message.lower()
    roadmap_nudge_en = (
        f"\n\n**Next step from your roadmap:** You still have **{pending_mkt} marketing/outreach task(s)** pending ({rm_pct}% roadmap done). Try completing one quick WhatsApp status post today!"
        if pending_mkt > 0
        else ""
    )
    roadmap_nudge_hi = (
        f"\n\n**आपके रोडमैप से सुझाव:** आपके **{pending_mkt} मार्केटिंग टास्क** अभी बाकी हैं ({rm_pct}% रोडमैप पूरा)। आज एक छोटा व्हाट्सऐप स्टेटस पोस्ट साझा करके शुरुआत करें!"
        if pending_mkt > 0
        else ""
    )
    roadmap_nudge_mr = (
        f"\n\n**तुमच्या रोडमॅपनुसार पुढचे पाऊल:** तुमची **{pending_mkt} मार्केटिंग कामे** अजून बाकी आहेत ({rm_pct}% पूर्ण). आज एक छोटा व्हॉट्सअॅप स्टेटस पोस्ट शेअर करा!"
        if pending_mkt > 0
        else ""
    )

    fin_note_en = (
        f"\n\n**From your simulator:** {fin_summary}." if context.get("latest_financial_summary") else ""
    )
    if language == "hi":
        if any(w in q for w in ["price", "margin", "profit", "कीमत", "मुनाफा", "मार्जिन", "नफा"]):
            return (
                f"**{active_biz}** के लिए सही कीमत तय करने का आसान तरीका:\n\n"
                "• **लागत जोड़ें:** कच्चा माल + पैकेजिंग + डिलीवरी + आपका समय (मज़दूरी)। मान लीजिए 1 चीज़ पर ₹100 लगे।\n"
                "• **मार्जिन क्या है?** बिक्री कीमत में से लागत घटाकर जो हिस्सा बचता है उसे मार्जिन कहते हैं।\n"
                "• **उदाहरण:** यदि आप ₹100 की चीज़ ₹150 में बेचें, तो ₹50 आपकी ग्रॉस बचत है। बाद में गैस/बिजली/विज्ञापन का खर्च घटाने पर असली 'नेट प्रॉफिट' मिलता है।\n"
                f"• ₹{budget or 20000:,.0f} बजट में पहले 10 ट्रायल ऑर्डर पर कीमत जांचें।"
                + (f"\n• **आपके सिम्युलेटर के अनुसार:** {fin_summary}।" if context.get("latest_financial_summary") else "")
                + roadmap_nudge_hi,
                "demo-fallback",
            )
        if any(w in q for w in ["market", "customer", "whatsapp", "sell", "order", "ग्राहक", "मार्केटिंग", "ऑर्डर", "बिक्री"]):
            return (
                f"**{active_biz}** के लिए पहले 15–20 ग्राहक लाने के सरल कदम:\n\n"
                "• **व्हाट्सऐप बिज़नेस कैटलॉग:** दिन की रोशनी में 4–5 साफ फोटो और कीमत जोड़ें।\n"
                "• **गर्म संपर्क (Warm contacts):** सबसे पहले 15 दोस्तों, रिश्तेदारों और सोसायटी ग्रुप को प्यार से संदेश भेजें।\n"
                "• **छोटा ऑफर:** 'पहले 10 ऑर्डर पर 10% छूट या मुफ्त सैंपल' रखें ताकि नए लोग भरोसा करें।\n"
                "• हमारे **Marketing Studio** से तुरंत तैयार हिंदी पोस्ट बनाएं।"
                + roadmap_nudge_hi,
                "demo-fallback",
            )
        return (
            f"**{active_biz}** को आगे बढ़ाने के लिए आपके लिए 3 व्यावहारिक सुझाव:\n\n"
            f"• **अपने कौशल पर ध्यान दें:** {skills} आपकी सबसे बड़ी ताकत हैं — पहले केवल 2–3 खास उत्पाद ही बेचें।\n"
            f"• **खर्च अलग रखें:** घर के पैसे और बिज़नेस के पैसे (UPI) पहले दिन से अलग खाते या कॉपी में लिखें। अभी तक आपके **{actual_orders} रिकॉर्ड ऑर्डर** हैं।\n"
            "• **छोटे लक्ष्य बनाएं:** हर हफ्ते कम से कम 2 ग्राहकों से फीडबैक लें और उनकी पसंद के अनुसार सुधार करें।"
            + roadmap_nudge_hi,
            "demo-fallback",
        )

    if language == "mr":
        if any(w in q for w in ["price", "margin", "profit", "किंमत", "नफा", "मार्जिन", "खर्च"]):
            return (
                f"**{active_biz}** साठी योग्य किंमत ठरवण्याचे सोपे सूत्र:\n\n"
                "• **एकूण खर्च काढा:** कच्चा माल + पॅकेजिंग + डिलिव्हरी + तुमचा वेळ. समजा १ वस्तूसाठी ₹१०० खर्च आला.\n"
                "• **मार्जिन म्हणजे काय?** विक्री किमतीतून खर्च वजा केल्यावर राहणारा हिस्सा म्हणजे मार्जिन.\n"
                "• **उदाहरण:** ₹१०० ची वस्तू ₹१५० ला विकली तर ₹५० हा ढोबळ नफा (Gross Profit). त्यातून वीज/मार्केटिंग वजा केल्यावर निव्वळ नफा (Net Profit) मिळतो.\n"
                "• अचूक गणितासाठी **Business Simulator** मध्ये तपासून पहा."
                + roadmap_nudge_mr,
                "demo-fallback",
            )
        if any(w in q for w in ["market", "customer", "whatsapp", "sell", "order", "ग्राहक", "मार्केटिंग", "ऑर्डर"]):
            return (
                f"**{active_biz}** साठी पहिले १५–२० ग्राहक मिळवण्याचे सोपे मार्ग:\n\n"
                "• **व्हॉट्सअॅप कॅटलॉग:** दिवसाच्या प्रकाशात काढलेले ४–५ स्वच्छ फोटो आणि किंमत जोडा.\n"
                "• **विश्वासाचे संपर्क:** ओळखीच्या १५ मैत्रिणी आणि सोसायटी ग्रुप्समध्ये साधा आणि आपुलकीचा मेसेज पाठवा.\n"
                "• **लॉन्च ऑफर:** पहिल्या १० ऑर्डरवर १०% सूट ठेवून सुरुवात करा.\n"
                "• तयार मराठी मेसेजसाठी **Marketing Studio** वापरा."
                + roadmap_nudge_mr,
                "demo-fallback",
            )
        return (
            f"**{active_biz}** पुढे नेण्यासाठी ३ उपयुक्त सल्ले:\n\n"
            f"• **कौशल्याचा योग्य वापर:** {skills} ही तुमची ताकद आहे — सुरुवातीला फक्त २–३ लोकप्रिय प्रकारांवर लक्ष द्या.\n"
            f"• **वेगळा हिशोब:** घरचा खर्च आणि व्यवसायाचे पैसे वेगळे नोंदवा. आतापर्यंत **{actual_orders} ऑर्डर** नोंदवलेल्या आहेत.\n"
            "• **ग्राहकांचा अभिप्राय:** प्रत्येक डिलिव्हरीनंतर ४८ तासांत अभिप्राय घ्या."
            + roadmap_nudge_mr,
            "demo-fallback",
        )

    # English (plain, warm, beginner-friendly)
    if any(w in q for w in ["price", "margin", "profit", "cost", "charge", "bargain"]):
        return (
            f"Here is a beginner-friendly way to price **{active_biz}** without undercharging:\n\n"
            "1. **Add all unit costs:** Raw materials + packaging + delivery + your own time. Suppose one item costs ₹100 to make.\n"
            "2. **Gross Profit vs Net Profit (simple example):** If you sell that ₹100 item for ₹160, you earn **₹60 gross profit**. Once you subtract monthly fixed bills (like Wi-Fi or marketing), what remains is your **net profit**.\n"
            "3. **Handling bargaining politely:** Instead of cutting your price, offer a small value perk (e.g., *“Our prices reflect fresh small-batch quality — if you order a combo of 3, I can give ₹40 off.”*)."
            + fin_note_en
            + roadmap_nudge_en,
            "demo-fallback",
        )
    if any(w in q for w in ["market", "customer", "find", "whatsapp", "instagram", "sell", "order"]):
        return (
            f"To bring the next wave of local buyers to **{active_biz}** without expensive ads:\n\n"
            "• **Message 15 warm contacts personally:** A polite personal note with 1 clear photo converts far better than forwarding into crowded groups.\n"
            "• **Offer a low-risk trial:** Example — *“Special ₹499 starter pack or 10% off for our first 10 neighbors.”*\n"
            "• **Share proof weekly:** Post happy customer feedback screenshots on your WhatsApp status every Friday.\n"
            "• Need ready text? Open **Marketing Studio** to generate WhatsApp, Instagram & Facebook posts in one click."
            + roadmap_nudge_en,
            "demo-fallback",
        )
    if any(w in q for w in ["expense", "manage", "money", "track", "budget", "record", "grow"]):
        return (
            f"Smart money habits for **{active_biz}** (your starter budget: {budget_text}):\n\n"
            f"• **Log every order & bill in Growth Tracker:** You currently have **{actual_orders} recorded order(s)** (₹{actual_rev:,.0f}). Even small ₹50 packaging bills matter!\n"
            "• **Separate business & household UPI:** Never mix grocery money with raw-material cash.\n"
            "• **Reinvest a steady slice:** Put 20–30% of net profit back into better packaging or bulk ingredients to lower cost per unit over time."
            + roadmap_nudge_en,
            "demo-fallback",
        )
    if any(w in q for w in ["communicat", "reply", "complaint", "angry", "delay", "message"]):
        return (
            "Simple template for warm, confident **customer communication**:\n\n"
            "• **Confirming an order:** *“Thank you for supporting us! Your order is confirmed for [Day, Time]. Total: ₹[Amount]. UPI QR attached.”*\n"
            "• **Handling a small delay:** *“Quick honest update — we’re finishing your batch carefully so quality stays perfect. New delivery time: [Time]. Thank you for your patience!”*\n"
            "• **Asking for a review:** *“Hope you loved your order! A quick 1-line feedback helps our small woman-led business grow.”*"
            + roadmap_nudge_en,
            "demo-fallback",
        )

    return (
        f"Great step forward for **{active_biz}**! Here is a focused plan based on your profile ({skills}, {budget_text}):\n\n"
        "• **Keep your starter menu small:** Start with 2–3 reliable offerings so quality stays consistently high.\n"
        "• **Validate before bulk spending:** Take pre-orders for your first batch to protect your savings.\n"
        f"• **Track actual progress:** You currently have **{actual_orders} recorded order(s)** and **{rm_pct}% roadmap completion**.\n\n"
        "Ask me about **pricing**, **handling bargains**, **finding customers**, **managing expenses**, or **growing step by step**!"
        + roadmap_nudge_en,
        "demo-fallback",
    )
