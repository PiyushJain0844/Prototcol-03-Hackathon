from collections import defaultdict
from datetime import date
from uuid import uuid4
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from backend.app.core.config import get_settings
from backend.app.database.session import get_db
from backend.app.models.entities import (
    BrandAsset,
    BusinessExpense,
    BusinessIdea,
    BusinessMilestone,
    BusinessOrder,
    FinancialScenario,
    GrowthEntry,
    LaunchPlan,
    LaunchTask,
    MarketingCampaign,
    MentorMessage,
    OpportunityRecord,
    RoadmapTask,
    SimulationRecord,
    UserProfile,
)
from backend.app.schemas.schemas import (
    BrandAssetResponse,
    BrandGenerateRequest,
    BrandStudioGenerateRequest,
    BrandStudioResponse,
    BreakEvenRequest,
    BreakEvenResponse,
    BusinessExpenseCreate,
    BusinessExpenseResponse,
    BusinessIdeaResponse,
    BusinessMilestoneCreate,
    BusinessMilestoneResponse,
    BusinessOrderCreate,
    BusinessOrderPatch,
    BusinessOrderResponse,
    DiscoverIdeasRequest,
    FinanceSimulateRequest,
    FinanceSimulateResponse,
    GrowthAnalyticsResponse,
    GrowthEntryCreate,
    GrowthEntryResponse,
    GrowthSummaryResponse,
    HealthResponse,
    LaunchPlanGenerateRequest,
    LaunchPlanResponse,
    LaunchTaskPatchRequest,
    LaunchTaskResponse,
    MarketingCampaignPatchRequest,
    MarketingCampaignResponse,
    MarketingGenerateRequest,
    MarketingStudioGenerateRequest,
    MarketingStudioResponse,
    MentorChatRequest,
    MentorContextResponse,
    MentorMessageResponse,
    OpportunityCompareRequest,
    OpportunityCompareResponse,
    OpportunityComparisonRow,
    OpportunityGenerateResponse,
    OpportunityItemResponse,
    OpportunityProfileInput,
    OpportunitySaveUpdate,
    PricingRequest,
    PricingResponse,
    RoadmapTaskCreate,
    RoadmapTaskResponse,
    RoadmapTaskUpdate,
    SavedFinancialScenarioResponse,
    SchemeItem,
    SimulationRequest,
    SimulationResponse,
    StartupCostRequest,
    StartupCostResponse,
    UserProfileCreate,
    UserProfileResponse,
)
from backend.app.services.ai_service import (
    generate_brand_identity,
    generate_business_ideas,
    generate_marketing_content,
    generate_mentor_reply,
    generate_simulation_advice,
)
from backend.app.services.mentor_service import (
    build_suggested_questions,
    generate_contextual_mentor_reply,
)
from backend.app.services.studio_ai_service import (
    generate_30day_roadmap,
    generate_brand_studio_kit,
    generate_marketing_studio_copy,
)
from backend.app.services.finance_engine import (
    calculate_break_even,
    calculate_pricing,
    calculate_startup_cost,
    simulate_business_finance,
)
from backend.app.services.opportunity_ai_service import generate_opportunities
from backend.app.services.skill_intelligence import INDICATIVE_DISCLAIMER
from backend.app.services.data_seed import (
    DEFAULT_GROWTH_ENTRIES,
    DEFAULT_ROADMAP_TASKS,
    GOVERNMENT_SCHEMES,
)

router = APIRouter(prefix="/api", tags=["UdyamSakhi API"])


def _get_latest_profile(db: Session) -> UserProfile | None:
    return db.query(UserProfile).order_by(UserProfile.updated_at.desc(), UserProfile.id.desc()).first()


def _ensure_seed_data(db: Session, user_id: int | None = None) -> None:
    if db.query(RoadmapTask).count() == 0:
        for idx, t in enumerate(DEFAULT_ROADMAP_TASKS):
            db.add(RoadmapTask(user_id=user_id, sort_order=idx, **t))
    if db.query(GrowthEntry).count() == 0:
        for g in DEFAULT_GROWTH_ENTRIES:
            db.add(GrowthEntry(**g))
    if db.query(MentorMessage).count() == 0:
        db.add(
            MentorMessage(
                user_id=user_id,
                role="assistant",
                language="en",
                topic="welcome",
                source="curated",
                content=(
                    "Namaste! I am **Sakhi AI**, your entrepreneurship companion. "
                    "Ask me about **business ideas**, **pricing & profit**, **Mudra/PMEGP schemes**, "
                    "or **getting your first 50 customers** — in English, Hindi, or Marathi."
                ),
            )
        )
    db.commit()


@router.get("/health", response_model=HealthResponse)
def health_check():
    from backend.app.database.session import check_db_connection

    settings = get_settings()
    db_ok = check_db_connection()
    return HealthResponse(
        status="ok" if db_ok else "degraded",
        app_name=settings.APP_NAME,
        database=f"{settings.database_backend}-connected" if db_ok else "disconnected",
        ai_mode="gemini-live" if settings.ai_enabled else "curated-fallback",
        gemini_model=settings.GEMINI_MODEL,
    )


# ---------- Profile & Onboarding ----------
@router.get("/profile", response_model=UserProfileResponse | None)
def get_profile(db: Session = Depends(get_db)):
    return _get_latest_profile(db)


@router.post("/profile", response_model=UserProfileResponse)
def save_profile(payload: UserProfileCreate, db: Session = Depends(get_db)):
    existing = _get_latest_profile(db)
    if existing:
        existing.name = payload.name
        existing.skills = payload.skills
        existing.interests = payload.interests
        existing.budget = payload.budget
        existing.location = payload.location
        existing.preferred_language = payload.preferred_language
        existing.business_preferences = payload.business_preferences
        if payload.active_business_title is not None:
            existing.active_business_title = payload.active_business_title
        db.commit()
        db.refresh(existing)
        _ensure_seed_data(db, existing.id)
        return existing

    profile = UserProfile(**payload.model_dump())
    db.add(profile)
    db.commit()
    db.refresh(profile)
    _ensure_seed_data(db, profile.id)
    return profile


@router.put("/profile", response_model=UserProfileResponse)
def update_profile(payload: UserProfileCreate, db: Session = Depends(get_db)):
    return save_profile(payload, db)


# ---------- Dashboard Aggregator ----------
@router.get("/dashboard")
def get_dashboard(db: Session = Depends(get_db)):
    profile = _get_latest_profile(db)
    _ensure_seed_data(db, profile.id if profile else None)

    ideas = db.query(BusinessIdea).order_by(BusinessIdea.is_selected.desc(), BusinessIdea.id.desc()).limit(6).all()
    latest_plan = db.query(LaunchPlan).order_by(LaunchPlan.id.desc()).first()
    tasks = db.query(RoadmapTask).order_by(RoadmapTask.sort_order.asc()).all()
    growth = db.query(GrowthEntry).order_by(GrowthEntry.id.asc()).all()
    sims = db.query(SimulationRecord).order_by(SimulationRecord.id.desc()).limit(3).all()

    if latest_plan and latest_plan.plan_tasks:
        ordered_plan_tasks = sorted(latest_plan.plan_tasks, key=lambda t: (t.phase_index, t.sort_order, t.id))
        total_tasks = len(ordered_plan_tasks)
        done_tasks = sum(1 for t in ordered_plan_tasks if t.status == "done")
        in_progress_tasks = sum(1 for t in ordered_plan_tasks if t.status == "in_progress")
        next_tasks_payload = [
            {
                "id": t.id,
                "phase": t.phase,
                "week_label": t.deadline,
                "title": t.task_title,
                "description": t.description,
                "priority": t.priority,
                "status": t.status,
                "sort_order": t.sort_order,
                "created_at": t.created_at.isoformat(),
            }
            for t in ordered_plan_tasks
            if t.status != "done"
        ][:4]
    else:
        total_tasks = len(tasks)
        done_tasks = sum(1 for t in tasks if t.status == "done")
        in_progress_tasks = sum(1 for t in tasks if t.status == "in_progress")
        next_tasks_payload = [
            RoadmapTaskResponse.model_validate(t).model_dump()
            for t in tasks
            if t.status != "done"
        ][:4]

    actual_orders = db.query(BusinessOrder).filter(BusinessOrder.order_status != "cancelled").all()
    actual_expenses = db.query(BusinessExpense).all()
    has_actual_records = bool(actual_orders or actual_expenses)

    total_revenue = round(sum(o.total_amount for o in actual_orders), 2) if has_actual_records else 0.0
    total_expenses = round(sum(e.amount for e in actual_expenses), 2) if has_actual_records else 0.0
    total_orders = len(actual_orders) if has_actual_records else 0
    latest_month_rev = round(actual_orders[-1].total_amount, 2) if actual_orders else 0.0

    actual_monthly_series: list[dict] = []
    if has_actual_records:
        buckets: dict[str, dict[str, float]] = defaultdict(lambda: {"revenue": 0.0, "expenses": 0.0, "orders": 0})
        for o in actual_orders:
            ym = (o.order_date or "")[:7] or "Current"
            buckets[ym]["revenue"] += o.total_amount
            buckets[ym]["orders"] += 1
        for e in actual_expenses:
            ym = (e.expense_date or "")[:7] or "Current"
            buckets[ym]["expenses"] += e.amount
        actual_monthly_series = [
            {
                "id": idx + 1,
                "month_label": ym,
                "revenue": round(vals["revenue"], 2),
                "expenses": round(vals["expenses"], 2),
                "orders": int(vals["orders"]),
                "customers": int(vals["orders"]),
                "notes": "Actual recorded entries",
            }
            for idx, (ym, vals) in enumerate(sorted(buckets.items()))
        ]

    # Prefer latest active LaunchPlan business title if profile hasn't selected a legacy idea
    active_business_title = (
        (profile.active_business_title if profile and profile.active_business_title else None)
        or (latest_plan.business_name if latest_plan else None)
    )

    return {
        "profile": UserProfileResponse.model_validate(profile).model_dump() if profile else None,
        "selected_idea": BusinessIdeaResponse.model_validate(ideas[0]).model_dump() if ideas else None,
        "active_business_title": active_business_title,
        "ideas_count": db.query(BusinessIdea).count() + db.query(OpportunityRecord).count(),
        "simulations_count": db.query(SimulationRecord).count() + db.query(FinancialScenario).count(),
        "brands_count": db.query(BrandAsset).count(),
        "campaigns_count": db.query(MarketingCampaign).count(),
        "roadmap_summary": {
            "total": total_tasks,
            "done": done_tasks,
            "in_progress": in_progress_tasks,
            "progress_pct": round((done_tasks / total_tasks) * 100) if total_tasks else 0,
        },
        "financial_summary": {
            "has_actual_records": has_actual_records,
            "total_revenue": total_revenue,
            "total_expenses": total_expenses,
            "total_profit": round(total_revenue - total_expenses, 2),
            "total_orders": total_orders,
            "latest_month_revenue": latest_month_rev,
        },
        "growth_series": actual_monthly_series,
        "recent_simulations": [SimulationResponse.model_validate(s).model_dump() for s in sims],
        "next_tasks": next_tasks_payload,
    }


# ---------- Idea Discovery ----------
@router.get("/ideas", response_model=list[BusinessIdeaResponse])
def list_ideas(db: Session = Depends(get_db)):
    return db.query(BusinessIdea).order_by(BusinessIdea.is_selected.desc(), BusinessIdea.id.desc()).all()


@router.post("/ideas/discover", response_model=list[BusinessIdeaResponse])
def discover_ideas(payload: DiscoverIdeasRequest, db: Session = Depends(get_db)):
    profile = _get_latest_profile(db)
    generated = generate_business_ideas(
        skills=payload.skills or (profile.skills if profile else []),
        interests=payload.interests or (profile.interests if profile else []),
        budget=payload.budget or (profile.budget if profile else 25000),
        location=payload.location or (profile.location if profile else "Pune, Maharashtra"),
        language=payload.language,
        work_mode=payload.work_mode,
    )

    saved: list[BusinessIdea] = []
    for item in generated:
        idea = BusinessIdea(
            user_id=profile.id if profile else None,
            title=str(item.get("title", "Community Micro-Enterprise"))[:180],
            category=str(item.get("category", "Local Business"))[:80],
            summary=str(item.get("summary", "")),
            min_investment=float(item.get("min_investment", 10000)),
            max_investment=float(item.get("max_investment", 25000)),
            estimated_monthly_profit=float(item.get("estimated_monthly_profit", 20000)),
            break_even_months=int(item.get("break_even_months", 3)),
            demand_score=int(item.get("demand_score", 88)),
            skill_match=int(item.get("skill_match", 90)),
            difficulty=str(item.get("difficulty", "Beginner Friendly"))[:40],
            first_steps=list(item.get("first_steps", []))[:4],
            revenue_channels=list(item.get("revenue_channels", []))[:4],
            language=payload.language,
            is_selected=False,
        )
        db.add(idea)
        saved.append(idea)

    db.commit()
    for idea in saved:
        db.refresh(idea)
    return saved


@router.post("/ideas/{idea_id}/select", response_model=BusinessIdeaResponse)
def select_idea(idea_id: int, db: Session = Depends(get_db)):
    idea = db.query(BusinessIdea).filter(BusinessIdea.id == idea_id).first()
    if not idea:
        raise HTTPException(status_code=404, detail="Business idea not found")

    db.query(BusinessIdea).update({BusinessIdea.is_selected: False})
    idea.is_selected = True

    profile = _get_latest_profile(db)
    if profile:
        profile.active_business_title = idea.title

    db.commit()
    db.refresh(idea)
    return idea


# ---------- Business Simulator ----------
@router.get("/simulator/history", response_model=list[SimulationResponse])
def list_simulations(db: Session = Depends(get_db)):
    return db.query(SimulationRecord).order_by(SimulationRecord.id.desc()).limit(10).all()


@router.post("/simulator/evaluate", response_model=SimulationResponse)
def evaluate_simulation(payload: SimulationRequest, db: Session = Depends(get_db)):
    profile = _get_latest_profile(db)
    monthly_revenue = round(payload.selling_price * payload.expected_monthly_units, 2)
    variable_cost = round(payload.unit_cost * payload.expected_monthly_units, 2)
    monthly_expenses = round(payload.monthly_fixed_cost + variable_cost, 2)
    monthly_profit = round(monthly_revenue - monthly_expenses, 2)
    profit_margin_pct = round((monthly_profit / monthly_revenue) * 100, 1) if monthly_revenue > 0 else 0.0

    contribution = payload.selling_price - payload.unit_cost
    break_even_units = (
        int((payload.monthly_fixed_cost + contribution - 1) // contribution)
        if contribution > 0
        else 0
    )
    break_even_months = (
        round(payload.initial_investment / monthly_profit, 1)
        if monthly_profit > 0
        else 99.0
    )
    annual_roi_pct = round(((monthly_profit * 12) / payload.initial_investment) * 100, 1)

    if monthly_profit <= 0:
        feasibility = "Needs Revision"
    elif profit_margin_pct >= 28 and break_even_months <= 6:
        feasibility = "High Potential"
    elif profit_margin_pct >= 18 and break_even_months <= 12:
        feasibility = "Promising"
    else:
        feasibility = "Moderate Risk"

    projection = []
    cumulative = -payload.initial_investment
    for month_idx in range(1, 13):
        # Gradual realistic ramp from 65% in month 1 to 118% by month 12
        ramp = min(1.22, 0.62 + (month_idx - 1) * 0.055)
        units = max(1, round(payload.expected_monthly_units * ramp))
        rev = round(units * payload.selling_price, 0)
        exp = round(payload.monthly_fixed_cost + units * payload.unit_cost, 0)
        prof = round(rev - exp, 0)
        cumulative = round(cumulative + prof, 0)
        projection.append(
            {
                "month": f"M{month_idx}",
                "revenue": rev,
                "expenses": exp,
                "profit": prof,
                "cumulative": cumulative,
            }
        )

    advice = generate_simulation_advice(
        business_name=payload.business_name,
        monthly_profit=monthly_profit,
        margin_pct=profit_margin_pct,
        break_even_months=break_even_months,
        language=payload.language,
    )

    record = SimulationRecord(
        user_id=profile.id if profile else None,
        business_name=payload.business_name,
        initial_investment=payload.initial_investment,
        monthly_fixed_cost=payload.monthly_fixed_cost,
        unit_cost=payload.unit_cost,
        selling_price=payload.selling_price,
        expected_monthly_units=payload.expected_monthly_units,
        monthly_revenue=monthly_revenue,
        monthly_expenses=monthly_expenses,
        monthly_profit=monthly_profit,
        profit_margin_pct=profit_margin_pct,
        break_even_units=max(0, break_even_units),
        break_even_months=break_even_months,
        annual_roi_pct=annual_roi_pct,
        feasibility_rating=feasibility,
        recommendation=advice,
        projection=projection,
    )
    db.add(record)
    db.commit()
    db.refresh(record)
    return record


# ---------- Roadmap (30-Day Personalized Launch Plan + Legacy Checklist) ----------
def _serialize_launch_plan(plan: LaunchPlan) -> LaunchPlanResponse:
    ordered = sorted(plan.plan_tasks, key=lambda t: (t.phase_index, t.sort_order, t.id))
    total = len(ordered)
    done = sum(1 for t in ordered if t.status == "done")
    pending = total - done
    pct = round((done / total) * 100) if total else 0
    return LaunchPlanResponse(
        id=plan.id,
        business_name=plan.business_name,
        business_category=plan.business_category,
        target_audience=plan.target_audience,
        language=plan.language,
        generation_mode=plan.generation_mode or "demo-fallback",
        is_demo=bool(plan.is_demo),
        data_source_note=plan.data_source_note or "",
        total_tasks=total,
        completed_tasks=done,
        pending_tasks=pending,
        completion_pct=pct,
        tasks=[LaunchTaskResponse.model_validate(t) for t in ordered],
        created_at=plan.created_at,
    )


@router.post("/roadmap/generate", response_model=LaunchPlanResponse)
def generate_roadmap_plan(payload: LaunchPlanGenerateRequest, db: Session = Depends(get_db)):
    profile = _get_latest_profile(db)
    generated = generate_30day_roadmap(
        business_name=payload.business_name,
        business_category=payload.business_category,
        business_description=payload.business_description,
        target_audience=payload.target_audience,
        budget=payload.budget,
        language=payload.language,
    )
    plan = LaunchPlan(
        user_id=profile.id if profile else None,
        business_name=payload.business_name,
        business_category=payload.business_category,
        target_audience=payload.target_audience,
        language=payload.language,
        generation_mode=generated["generation_mode"],
        is_demo=generated["is_demo"],
        data_source_note=generated["data_source_note"],
    )
    db.add(plan)
    db.flush()

    for idx, t in enumerate(generated["tasks"]):
        db.add(
            LaunchTask(
                plan_id=plan.id,
                phase=t["phase"],
                phase_index=int(t.get("phase_index", 1)),
                task_title=t["task_title"],
                description=t["description"],
                deadline=t["deadline"],
                priority=str(t.get("priority", "medium")).lower(),
                status="todo",
                practical_instructions=t.get("practical_instructions", ""),
                sort_order=idx,
            )
        )
    db.commit()
    db.refresh(plan)
    return _serialize_launch_plan(plan)


@router.get("/roadmap/plans", response_model=list[LaunchPlanResponse])
def list_launch_plans(db: Session = Depends(get_db)):
    plans = db.query(LaunchPlan).order_by(LaunchPlan.id.desc()).limit(15).all()
    return [_serialize_launch_plan(p) for p in plans]


@router.patch("/roadmap/tasks/{task_id}", response_model=LaunchTaskResponse)
def patch_launch_task(
    task_id: int,
    payload: LaunchTaskPatchRequest,
    db: Session = Depends(get_db),
):
    task = db.query(LaunchTask).filter(LaunchTask.id == task_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Launch task not found")
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(task, field, value)
    db.commit()
    db.refresh(task)
    return task


@router.get("/roadmap/{plan_id}", response_model=LaunchPlanResponse)
def get_launch_plan(plan_id: int, db: Session = Depends(get_db)):
    plan = db.query(LaunchPlan).filter(LaunchPlan.id == plan_id).first()
    if not plan:
        raise HTTPException(status_code=404, detail="Launch plan not found")
    return _serialize_launch_plan(plan)


@router.get("/roadmap", response_model=list[RoadmapTaskResponse])
def get_roadmap(db: Session = Depends(get_db)):
    profile = _get_latest_profile(db)
    _ensure_seed_data(db, profile.id if profile else None)
    return db.query(RoadmapTask).order_by(RoadmapTask.sort_order.asc(), RoadmapTask.id.asc()).all()


@router.post("/roadmap", response_model=RoadmapTaskResponse)
def create_task(payload: RoadmapTaskCreate, db: Session = Depends(get_db)):
    profile = _get_latest_profile(db)
    max_order = db.query(RoadmapTask).count()
    task = RoadmapTask(user_id=profile.id if profile else None, sort_order=max_order + 1, **payload.model_dump())
    db.add(task)
    db.commit()
    db.refresh(task)
    return task


@router.patch("/roadmap/{task_id}", response_model=RoadmapTaskResponse)
def update_task(task_id: int, payload: RoadmapTaskUpdate, db: Session = Depends(get_db)):
    task = db.query(RoadmapTask).filter(RoadmapTask.id == task_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Roadmap task not found")
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(task, field, value)
    db.commit()
    db.refresh(task)
    return task


@router.delete("/roadmap/{task_id}")
def delete_task(task_id: int, db: Session = Depends(get_db)):
    task = db.query(RoadmapTask).filter(RoadmapTask.id == task_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Roadmap task not found")
    db.delete(task)
    db.commit()
    return {"deleted": True, "id": task_id}


# ---------- Brand Studio ----------
def _serialize_brand(asset: BrandAsset) -> BrandStudioResponse:
    return BrandStudioResponse(
        id=asset.id,
        business_category=asset.business_category or "Small Business",
        business_concept=asset.business_concept,
        business_description=asset.business_description or asset.mission,
        brand_personality=asset.tone,
        tone=asset.tone,
        language=asset.language or "en",
        names=asset.names or [],
        taglines=asset.taglines or [],
        brand_descriptions=asset.brand_descriptions or [asset.mission],
        mission=asset.mission,
        color_palette=asset.color_palette or [],
        logo_concepts=asset.logo_concepts or [],
        brand_introduction=asset.brand_introduction or asset.mission,
        packaging_ideas=asset.packaging_ideas or [],
        generation_mode=asset.generation_mode or "demo-fallback",
        is_demo=bool(asset.is_demo) if asset.is_demo is not None else True,
        data_source_note=asset.data_source_note or "Demo Mode (Curated Brand Kit)",
        created_at=asset.created_at,
    )


@router.get("/brand", response_model=list[BrandStudioResponse])
def list_brands(db: Session = Depends(get_db)):
    rows = db.query(BrandAsset).order_by(BrandAsset.id.desc()).limit(12).all()
    return [_serialize_brand(r) for r in rows]


@router.post("/brand/generate", response_model=BrandStudioResponse)
def create_brand(payload: BrandStudioGenerateRequest, db: Session = Depends(get_db)):
    category = payload.business_category or payload.business_concept or "Small Business"
    desc = payload.business_description or payload.business_concept or category
    personality = payload.brand_personality or payload.tone or "Warm & Trustworthy"
    lang = payload.preferred_language or payload.language or "en"

    generated = generate_brand_studio_kit(
        business_category=category,
        business_description=desc,
        target_audience=payload.target_audience,
        brand_personality=personality,
        language=lang,
    )
    asset = BrandAsset(
        business_concept=(payload.business_concept or category)[:180],
        business_category=category[:120],
        business_description=desc,
        tone=personality[:60],
        language=lang,
        names=generated.get("names", []),
        taglines=generated.get("taglines", []),
        brand_descriptions=generated.get("brand_descriptions", []),
        mission=generated.get("mission", ""),
        color_palette=generated.get("color_palette", []),
        logo_concepts=generated.get("logo_concepts", []),
        brand_introduction=generated.get("brand_introduction", ""),
        packaging_ideas=generated.get("packaging_ideas", []),
        generation_mode=generated["generation_mode"],
        is_demo=generated["is_demo"],
        data_source_note=generated["data_source_note"],
    )
    db.add(asset)
    db.commit()
    db.refresh(asset)
    return _serialize_brand(asset)


# ---------- Marketing Studio ----------
@router.get("/marketing/history", response_model=list[MarketingStudioResponse])
def list_marketing_history(db: Session = Depends(get_db)):
    return db.query(MarketingCampaign).order_by(MarketingCampaign.id.desc()).limit(25).all()


@router.get("/marketing", response_model=list[MarketingStudioResponse])
def list_campaigns(db: Session = Depends(get_db)):
    return db.query(MarketingCampaign).order_by(MarketingCampaign.id.desc()).limit(25).all()


@router.post("/marketing/generate", response_model=MarketingStudioResponse)
def create_campaign(payload: MarketingStudioGenerateRequest, db: Session = Depends(get_db)):
    platform = payload.platform or payload.channel or "WhatsApp"
    generated = generate_marketing_studio_copy(
        brand_name=payload.brand_name,
        business_category=payload.business_category,
        product_service=payload.product_service,
        audience=payload.audience,
        content_type=payload.content_type,
        platform=platform,
        tone=payload.tone,
        content_length=payload.content_length,
        goal=payload.goal,
        language=payload.language,
    )
    campaign = MarketingCampaign(
        brand_name=payload.brand_name,
        product_service=payload.product_service,
        audience=payload.audience,
        channel=platform,
        platform=platform,
        content_type=payload.content_type,
        tone=payload.tone,
        content_length=payload.content_length,
        goal=payload.goal,
        language=payload.language,
        headline=str(generated.get("headline", payload.brand_name))[:220],
        caption=str(generated.get("caption", "")),
        hashtags=list(generated.get("hashtags", []))[:8],
        cta=str(generated.get("cta", ""))[:180],
        poster_copy=str(generated.get("poster_copy", "")),
        generation_mode=generated["generation_mode"],
        is_demo=generated["is_demo"],
        data_source_note=generated["data_source_note"],
    )
    db.add(campaign)
    db.commit()
    db.refresh(campaign)
    return campaign


@router.patch("/marketing/{campaign_id}", response_model=MarketingStudioResponse)
def update_campaign(
    campaign_id: int,
    payload: MarketingCampaignPatchRequest,
    db: Session = Depends(get_db),
):
    campaign = db.query(MarketingCampaign).filter(MarketingCampaign.id == campaign_id).first()
    if not campaign:
        raise HTTPException(status_code=404, detail="Marketing campaign not found")
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(campaign, field, value)
    db.commit()
    db.refresh(campaign)
    return campaign


@router.delete("/marketing/{campaign_id}")
def delete_campaign(campaign_id: int, db: Session = Depends(get_db)):
    campaign = db.query(MarketingCampaign).filter(MarketingCampaign.id == campaign_id).first()
    if not campaign:
        raise HTTPException(status_code=404, detail="Marketing campaign not found")
    db.delete(campaign)
    db.commit()
    return {"deleted": True, "id": campaign_id}


# ---------- AI Mentor (Contextual, Multilingual & Privacy-Conscious) ----------
def _build_mentor_context(db: Session) -> dict:
    profile = _get_latest_profile(db)
    latest_plan = db.query(LaunchPlan).order_by(LaunchPlan.id.desc()).first()
    active_biz = (
        (profile.active_business_title if profile and profile.active_business_title else None)
        or (latest_plan.business_name if latest_plan else None)
    )
    if not active_biz:
        saved_opp = (
            db.query(OpportunityRecord)
            .filter(OpportunityRecord.is_saved.is_(True))
            .order_by(OpportunityRecord.id.desc())
            .first()
        )
        if saved_opp:
            active_biz = saved_opp.business_name
    active_biz = active_biz or "Your Small Business"

    roadmap_pct = 0
    pending_mkt = 0
    if latest_plan and latest_plan.plan_tasks:
        total = len(latest_plan.plan_tasks)
        done = sum(1 for t in latest_plan.plan_tasks if t.status == "done")
        roadmap_pct = round((done / total) * 100) if total else 0
        pending_mkt = sum(
            1
            for t in latest_plan.plan_tasks
            if t.status != "done"
            and any(k in (t.phase + " " + t.task_title).lower() for k in ["market", "outreach", "brand", "whatsapp", "campaign"])
        )

    orders = db.query(BusinessOrder).filter(BusinessOrder.order_status != "cancelled").all()

    latest_fin = None
    fin_scenario = (
        db.query(FinancialScenario)
        .filter(FinancialScenario.scenario_type == "simulation")
        .order_by(FinancialScenario.id.desc())
        .first()
    )
    if fin_scenario and isinstance(fin_scenario.results, dict):
        res_d = fin_scenario.results
        rev = res_d.get("monthly_revenue")
        net = res_d.get("net_profit")
        be = (res_d.get("break_even") or {}).get("monthly_break_even_units")
        if rev is not None and net is not None:
            latest_fin = (
                f"Simulated est.: ₹{float(rev):,.0f}/mo revenue, ₹{float(net):,.0f}/mo net"
                + (f", break-even {be} units/mo" if be is not None else "")
            )
    if not latest_fin:
        sim_rec = db.query(SimulationRecord).order_by(SimulationRecord.id.desc()).first()
        if sim_rec:
            latest_fin = (
                f"Simulated est.: ₹{sim_rec.monthly_revenue:,.0f}/mo revenue, "
                f"₹{sim_rec.monthly_profit:,.0f}/mo net ({sim_rec.profit_margin_pct:.1f}% margin), "
                f"break-even {sim_rec.break_even_units} units/mo"
            )

    return {
        "active_business": active_biz,
        "skills": (profile.skills if profile else [])[:6],
        "budget": float(profile.budget) if profile else None,
        "roadmap_progress_pct": roadmap_pct,
        "pending_marketing_tasks": pending_mkt,
        "actual_orders_count": len(orders),
        "actual_revenue": round(sum(o.total_amount for o in orders), 2),
        "latest_financial_summary": latest_fin,
    }


@router.get("/mentor/context", response_model=MentorContextResponse)
def get_mentor_context(
    language: str = Query(default="en"),
    db: Session = Depends(get_db),
):
    ctx = _build_mentor_context(db)
    return MentorContextResponse(
        **ctx,
        suggested_questions=build_suggested_questions(ctx, language),
    )


@router.get("/mentor/history", response_model=list[MentorMessageResponse])
def get_mentor_history(db: Session = Depends(get_db)):
    profile = _get_latest_profile(db)
    _ensure_seed_data(db, profile.id if profile else None)
    return db.query(MentorMessage).order_by(MentorMessage.id.asc()).all()


@router.post("/mentor/chat", response_model=MentorMessageResponse)
def mentor_chat(payload: MentorChatRequest, db: Session = Depends(get_db)):
    profile = _get_latest_profile(db)
    user_msg = MentorMessage(
        user_id=profile.id if profile else None,
        role="user",
        content=payload.message.strip(),
        language=payload.language,
        topic=payload.topic,
        source="user",
    )
    db.add(user_msg)
    db.commit()

    context = _build_mentor_context(db)
    reply_text, source = generate_contextual_mentor_reply(
        user_message=payload.message,
        language=payload.language,
        topic=payload.topic,
        context=context,
    )

    ai_msg = MentorMessage(
        user_id=profile.id if profile else None,
        role="assistant",
        content=reply_text,
        language=payload.language,
        topic=payload.topic,
        source=source,
    )
    db.add(ai_msg)
    db.commit()
    db.refresh(ai_msg)
    return ai_msg


@router.delete("/mentor/history")
def clear_mentor_history(db: Session = Depends(get_db)):
    db.query(MentorMessage).delete()
    db.commit()
    _ensure_seed_data(db)
    return {"cleared": True}


# ---------- Growth Tracker (Orders, Expenses, Milestones & Analytics) ----------
@router.get("/growth", response_model=list[GrowthEntryResponse])
def get_growth(db: Session = Depends(get_db)):
    _ensure_seed_data(db)
    return db.query(GrowthEntry).order_by(GrowthEntry.id.asc()).all()


@router.post("/growth", response_model=GrowthEntryResponse)
def add_growth_entry(payload: GrowthEntryCreate, db: Session = Depends(get_db)):
    entry = GrowthEntry(**payload.model_dump())
    db.add(entry)
    db.commit()
    db.refresh(entry)
    return entry


@router.get("/growth/orders", response_model=list[BusinessOrderResponse])
def list_orders(
    status: str | None = Query(default=None),
    db: Session = Depends(get_db),
):
    q = db.query(BusinessOrder)
    if status and status != "all":
        q = q.filter(BusinessOrder.order_status == status)
    return q.order_by(BusinessOrder.id.desc()).all()


@router.post("/growth/orders", response_model=BusinessOrderResponse)
def create_order(payload: BusinessOrderCreate, db: Session = Depends(get_db)):
    profile = _get_latest_profile(db)
    total = round(payload.quantity * payload.unit_price, 2)
    order = BusinessOrder(
        user_id=profile.id if profile else None,
        customer_name=payload.customer_name.strip(),
        customer_contact=payload.customer_contact.strip(),
        product_name=payload.product_name.strip(),
        quantity=payload.quantity,
        unit_price=payload.unit_price,
        total_amount=total,
        order_status=payload.order_status,
        payment_status=payload.payment_status,
        notes=payload.notes.strip(),
        order_date=payload.order_date or date.today().isoformat(),
    )
    db.add(order)
    db.commit()
    db.refresh(order)
    return order


@router.patch("/growth/orders/{order_id}", response_model=BusinessOrderResponse)
def update_order(
    order_id: int,
    payload: BusinessOrderPatch,
    db: Session = Depends(get_db),
):
    order = db.query(BusinessOrder).filter(BusinessOrder.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(order, field, value)
    db.commit()
    db.refresh(order)
    return order


@router.delete("/growth/orders/{order_id}")
def delete_order(order_id: int, db: Session = Depends(get_db)):
    order = db.query(BusinessOrder).filter(BusinessOrder.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    db.delete(order)
    db.commit()
    return {"deleted": True, "id": order_id}


@router.get("/growth/expenses", response_model=list[BusinessExpenseResponse])
def list_expenses(db: Session = Depends(get_db)):
    return db.query(BusinessExpense).order_by(BusinessExpense.id.desc()).all()


@router.post("/growth/expenses", response_model=BusinessExpenseResponse)
def create_expense(payload: BusinessExpenseCreate, db: Session = Depends(get_db)):
    profile = _get_latest_profile(db)
    expense = BusinessExpense(
        user_id=profile.id if profile else None,
        category=payload.category.strip(),
        description=payload.description.strip(),
        amount=payload.amount,
        expense_date=payload.expense_date or date.today().isoformat(),
        notes=payload.notes.strip(),
    )
    db.add(expense)
    db.commit()
    db.refresh(expense)
    return expense


@router.delete("/growth/expenses/{expense_id}")
def delete_expense(expense_id: int, db: Session = Depends(get_db)):
    exp = db.query(BusinessExpense).filter(BusinessExpense.id == expense_id).first()
    if not exp:
        raise HTTPException(status_code=404, detail="Expense not found")
    db.delete(exp)
    db.commit()
    return {"deleted": True, "id": expense_id}


@router.get("/growth/milestones", response_model=list[BusinessMilestoneResponse])
def list_milestones(db: Session = Depends(get_db)):
    return db.query(BusinessMilestone).order_by(BusinessMilestone.id.desc()).all()


@router.post("/growth/milestones", response_model=BusinessMilestoneResponse)
def create_milestone(payload: BusinessMilestoneCreate, db: Session = Depends(get_db)):
    profile = _get_latest_profile(db)
    ms = BusinessMilestone(
        user_id=profile.id if profile else None,
        title=payload.title.strip(),
        category=payload.category.strip(),
        milestone_date=payload.milestone_date or date.today().isoformat(),
        notes=payload.notes.strip(),
    )
    db.add(ms)
    db.commit()
    db.refresh(ms)
    return ms


@router.get("/growth/summary", response_model=GrowthSummaryResponse)
def get_growth_summary(db: Session = Depends(get_db)):
    orders = db.query(BusinessOrder).all()
    active_orders = [o for o in orders if o.order_status != "cancelled"]
    expenses = db.query(BusinessExpense).all()
    milestones_count = db.query(BusinessMilestone).count()

    total_rev = round(sum(o.total_amount for o in active_orders), 2)
    collected_rev = round(sum(o.total_amount for o in active_orders if o.payment_status == "paid"), 2)
    total_exp = round(sum(e.amount for e in expenses), 2)
    net_profit = round(total_rev - total_exp, 2)
    order_count = len(active_orders)
    delivered = sum(1 for o in active_orders if o.order_status == "delivered")
    pending = sum(1 for o in active_orders if o.order_status in ("pending", "in_progress"))
    paid = sum(1 for o in active_orders if o.payment_status == "paid")
    aov = round(total_rev / order_count, 2) if order_count else 0.0

    return GrowthSummaryResponse(
        total_revenue=total_rev,
        collected_revenue=collected_rev,
        total_expenses=total_exp,
        estimated_net_profit=net_profit,
        order_count=order_count,
        delivered_orders=delivered,
        pending_orders=pending,
        paid_orders=paid,
        average_order_value=aov,
        milestones_count=milestones_count,
        data_classification="actual-recorded",
        data_note="Computed strictly from user-recorded orders and expenses (separate from simulated estimates).",
    )


@router.get("/growth/analytics", response_model=GrowthAnalyticsResponse)
def get_growth_analytics(db: Session = Depends(get_db)):
    orders = db.query(BusinessOrder).filter(BusinessOrder.order_status != "cancelled").all()
    expenses = db.query(BusinessExpense).all()

    monthly: dict[str, dict[str, float]] = defaultdict(lambda: {"revenue": 0.0, "expenses": 0.0, "orders": 0})
    product_map: dict[str, dict[str, float]] = defaultdict(lambda: {"revenue": 0.0, "units": 0})
    exp_cat_map: dict[str, float] = defaultdict(float)
    status_map: dict[str, int] = defaultdict(int)

    for o in orders:
        ym = (o.order_date or "2026-12")[:7]
        monthly[ym]["revenue"] += o.total_amount
        monthly[ym]["orders"] += 1
        product_map[o.product_name]["revenue"] += o.total_amount
        product_map[o.product_name]["units"] += o.quantity
        status_map[o.order_status] += 1

    for e in expenses:
        ym = (e.expense_date or "2026-12")[:7]
        monthly[ym]["expenses"] += e.amount
        exp_cat_map[e.category] += e.amount

    monthly_series = [
        {
            "period": k,
            "revenue": round(v["revenue"], 2),
            "expenses": round(v["expenses"], 2),
            "profit": round(v["revenue"] - v["expenses"], 2),
            "orders": int(v["orders"]),
        }
        for k, v in sorted(monthly.items())
    ]

    product_sales = sorted(
        [{"product": k, "revenue": round(v["revenue"], 2), "units": int(v["units"])} for k, v in product_map.items()],
        key=lambda x: x["revenue"],
        reverse=True,
    )[:8]

    expense_breakdown = sorted(
        [{"category": k, "amount": round(v, 2)} for k, v in exp_cat_map.items()],
        key=lambda x: x["amount"],
        reverse=True,
    )

    order_status_breakdown = [{"status": k, "count": v} for k, v in status_map.items()]

    return GrowthAnalyticsResponse(
        monthly_performance=monthly_series,
        product_sales=product_sales,
        expense_breakdown=expense_breakdown,
        order_status_breakdown=order_status_breakdown,
        simulated_reference_note=(
            "Charts show actual user-recorded orders and expenses only. "
            "For hypothetical projections, visit Business Simulator."
        ),
        data_classification="actual-recorded",
    )


# ---------- Government Schemes ----------
@router.get("/schemes", response_model=list[SchemeItem])
def list_schemes(
    category: str | None = Query(default=None),
    stage: str | None = Query(default=None),
    q: str | None = Query(default=None),
):
    results = GOVERNMENT_SCHEMES
    if category and category.lower() != "all":
        results = [s for s in results if s["category"].lower() == category.lower()]
    if stage and stage.lower() != "all":
        results = [s for s in results if stage.lower() in s["stage"].lower()]
    if q:
        needle = q.lower().strip()
        results = [
            s
            for s in results
            if needle in s["name"].lower()
            or needle in s["agency"].lower()
            or needle in s["best_for"].lower()
            or needle in s["category"].lower()
        ]
    return results


# ---------- AI Skill-to-Business Opportunity Discovery Engine ----------
@router.post("/opportunities/generate", response_model=OpportunityGenerateResponse)
def generate_business_opportunities(
    payload: OpportunityProfileInput,
    db: Session = Depends(get_db),
):
    profile = _get_latest_profile(db)
    batch_id = f"opp-{uuid4().hex[:12]}"

    result = generate_opportunities(
        skills=payload.skills,
        experience_level=payload.experience_level,
        interests=payload.interests,
        budget=payload.budget,
        location=payload.location,
        preferred_language=payload.preferred_language,
        working_hours=payload.working_hours,
        business_preference=payload.business_preference,
    )

    records: list[OpportunityRecord] = []
    for item in result["opportunities"]:
        rec = OpportunityRecord(
            user_id=profile.id if profile else None,
            batch_id=batch_id,
            **item,
        )
        db.add(rec)
        records.append(rec)

    db.commit()
    for rec in records:
        db.refresh(rec)

    return OpportunityGenerateResponse(
        batch_id=batch_id,
        generation_mode=result["generation_mode"],
        is_demo=result["is_demo"],
        data_source_note=result["data_source_note"],
        disclaimer=result["disclaimer"],
        profile_analysis=result["profile_analysis"],
        opportunities=[OpportunityItemResponse.model_validate(r) for r in records],
    )


@router.get("/opportunities", response_model=list[OpportunityItemResponse])
def list_opportunities(
    saved_only: bool = Query(default=False),
    db: Session = Depends(get_db),
):
    query = db.query(OpportunityRecord)
    if saved_only:
        query = query.filter(OpportunityRecord.is_saved.is_(True))
    return query.order_by(OpportunityRecord.id.desc()).limit(40).all()


@router.get("/opportunities/{opportunity_id}", response_model=OpportunityItemResponse)
def get_opportunity_detail(opportunity_id: int, db: Session = Depends(get_db)):
    rec = db.query(OpportunityRecord).filter(OpportunityRecord.id == opportunity_id).first()
    if not rec:
        raise HTTPException(status_code=404, detail="Opportunity not found")
    return rec


@router.patch("/opportunities/{opportunity_id}/save", response_model=OpportunityItemResponse)
def toggle_save_opportunity(
    opportunity_id: int,
    payload: OpportunitySaveUpdate,
    db: Session = Depends(get_db),
):
    rec = db.query(OpportunityRecord).filter(OpportunityRecord.id == opportunity_id).first()
    if not rec:
        raise HTTPException(status_code=404, detail="Opportunity not found")
    rec.is_saved = payload.is_saved
    db.commit()
    db.refresh(rec)
    return rec


@router.delete("/opportunities/{opportunity_id}")
def delete_opportunity(opportunity_id: int, db: Session = Depends(get_db)):
    rec = db.query(OpportunityRecord).filter(OpportunityRecord.id == opportunity_id).first()
    if not rec:
        raise HTTPException(status_code=404, detail="Opportunity not found")
    db.delete(rec)
    db.commit()
    return {"deleted": True, "id": opportunity_id}


@router.post("/opportunities/compare", response_model=OpportunityCompareResponse)
def compare_opportunities(
    payload: OpportunityCompareRequest,
    db: Session = Depends(get_db),
):
    unique_ids = list(dict.fromkeys(payload.opportunity_ids))
    if len(unique_ids) < 2:
        raise HTTPException(status_code=400, detail="Select at least 2 distinct opportunities to compare.")

    records = (
        db.query(OpportunityRecord)
        .filter(OpportunityRecord.id.in_(unique_ids))
        .all()
    )
    if len(records) < 2:
        raise HTTPException(status_code=404, detail="At least 2 requested opportunities were not found.")

    by_id = {r.id: r for r in records}
    ordered = [by_id[oid] for oid in unique_ids if oid in by_id]

    rows = [
        OpportunityComparisonRow(
            id=r.id,
            business_name=r.business_name,
            skill_cluster=r.skill_cluster,
            investment_label=r.investment_label,
            min_investment=r.min_investment,
            max_investment=r.max_investment,
            required_skills=r.required_skills,
            difficulty_level=r.difficulty_level,
            suggested_starting_prices=r.suggested_starting_prices,
            equipment_requirements=r.equipment_requirements,
            raw_material_requirements=r.raw_material_requirements,
            advantages=r.advantages,
            main_challenges=r.main_challenges,
            feasibility_score=int(r.feasibility.get("overall_score", 0)),
            feasibility_rating=str(r.feasibility.get("rating", "Moderate Feasibility")),
            budget_compatibility_score=int(r.budget_compatibility.get("score", 0)),
            skill_compatibility_score=int(r.skill_compatibility.get("score", 0)),
            why_this_suits_you=r.why_this_suits_you,
        )
        for r in ordered
    ]

    lowest_inv = min(rows, key=lambda x: x.min_investment)
    highest_feasibility = max(rows, key=lambda x: x.feasibility_score)
    best_skill_fit = max(rows, key=lambda x: x.skill_compatibility_score)

    return OpportunityCompareResponse(
        opportunities=rows,
        highlights={
            "lowest_investment": lowest_inv.business_name,
            "highest_feasibility": highest_feasibility.business_name,
            "strongest_skill_fit": best_skill_fit.business_name,
        },
        summary_note=(
            f"Lowest starter investment: {lowest_inv.business_name} ({lowest_inv.investment_label}). "
            f"Highest indicative feasibility: {highest_feasibility.business_name} ({highest_feasibility.feasibility_score}/100). "
            f"Strongest skill match: {best_skill_fit.business_name} ({best_skill_fit.skill_compatibility_score}/100)."
        ),
        disclaimer=INDICATIVE_DISCLAIMER,
    )


# ---------- Business Simulator & Financial Intelligence ----------
def _save_financial_scenario(
    db: Session,
    *,
    scenario_type: str,
    business_name: str,
    inputs: dict,
    results: dict,
) -> int:
    profile = _get_latest_profile(db)
    rec = FinancialScenario(
        user_id=profile.id if profile else None,
        scenario_type=scenario_type,
        business_name=business_name,
        inputs=inputs,
        results=results,
    )
    db.add(rec)
    db.commit()
    db.refresh(rec)
    return rec.id


@router.post("/finance/startup-cost", response_model=StartupCostResponse)
def finance_startup_cost(payload: StartupCostRequest, db: Session = Depends(get_db)):
    result = calculate_startup_cost(
        business_name=payload.business_name,
        items=[item.model_dump() for item in payload.items],
    )
    scenario_id = None
    if payload.save_scenario:
        scenario_id = _save_financial_scenario(
            db,
            scenario_type="startup-cost",
            business_name=payload.business_name,
            inputs=payload.model_dump(),
            results=result,
        )
    return StartupCostResponse(scenario_id=scenario_id, **result)


@router.post("/finance/pricing", response_model=PricingResponse)
def finance_pricing(payload: PricingRequest, db: Session = Depends(get_db)):
    result = calculate_pricing(
        business_name=payload.business_name,
        raw_material_cost=payload.raw_material_cost,
        labour_cost=payload.labour_cost,
        packaging_cost=payload.packaging_cost,
        transportation_cost=payload.transportation_cost,
        other_expenses=payload.other_expenses,
        batch_size=payload.batch_size,
        desired_margin_pct=payload.desired_margin_pct,
    )
    scenario_id = None
    if payload.save_scenario:
        scenario_id = _save_financial_scenario(
            db,
            scenario_type="pricing",
            business_name=payload.business_name,
            inputs=payload.model_dump(),
            results=result,
        )
    return PricingResponse(scenario_id=scenario_id, **result)


@router.post("/finance/break-even", response_model=BreakEvenResponse)
def finance_break_even(payload: BreakEvenRequest, db: Session = Depends(get_db)):
    result = calculate_break_even(
        business_name=payload.business_name,
        startup_investment=payload.startup_investment,
        monthly_fixed_costs=payload.monthly_fixed_costs,
        selling_price=payload.selling_price,
        variable_cost_per_unit=payload.variable_cost_per_unit,
        expected_monthly_units=payload.expected_monthly_units,
    )
    scenario_id = None
    if payload.save_scenario:
        scenario_id = _save_financial_scenario(
            db,
            scenario_type="break-even",
            business_name=payload.business_name,
            inputs=payload.model_dump(),
            results=result,
        )
    return BreakEvenResponse(scenario_id=scenario_id, **result)


@router.post("/finance/simulate", response_model=FinanceSimulateResponse)
def finance_simulate(payload: FinanceSimulateRequest, db: Session = Depends(get_db)):
    result = simulate_business_finance(
        business_name=payload.business_name,
        startup_investment=payload.startup_investment,
        expected_orders=payload.expected_orders,
        selling_price=payload.selling_price,
        production_cost_per_unit=payload.production_cost_per_unit,
        monthly_operating_expenses=payload.monthly_operating_expenses,
    )
    scenario_id = None
    if payload.save_scenario:
        scenario_id = _save_financial_scenario(
            db,
            scenario_type="simulation",
            business_name=payload.business_name,
            inputs=payload.model_dump(),
            results=result,
        )
    return FinanceSimulateResponse(scenario_id=scenario_id, **result)


@router.get("/finance/scenarios", response_model=list[SavedFinancialScenarioResponse])
def list_financial_scenarios(
    scenario_type: str | None = Query(default=None),
    db: Session = Depends(get_db),
):
    q = db.query(FinancialScenario)
    if scenario_type:
        q = q.filter(FinancialScenario.scenario_type == scenario_type)
    return q.order_by(FinancialScenario.id.desc()).limit(25).all()


@router.delete("/finance/scenarios/{scenario_id}")
def delete_financial_scenario(scenario_id: int, db: Session = Depends(get_db)):
    rec = db.query(FinancialScenario).filter(FinancialScenario.id == scenario_id).first()
    if not rec:
        raise HTTPException(status_code=404, detail="Financial scenario not found")
    db.delete(rec)
    db.commit()
    return {"deleted": True, "id": scenario_id}
