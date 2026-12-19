from datetime import datetime
from typing import Any, Literal, Optional
from pydantic import BaseModel, ConfigDict, Field


LanguageCode = Literal["en", "hi", "mr"]


class UserProfileBase(BaseModel):
    name: str = Field(..., min_length=2, max_length=120)
    skills: list[str] = Field(default_factory=list)
    interests: list[str] = Field(default_factory=list)
    budget: float = Field(default=25000, ge=0, le=50000000)
    location: str = Field(default="Pune, Maharashtra", min_length=2, max_length=160)
    preferred_language: LanguageCode = "en"
    business_preferences: dict[str, Any] = Field(default_factory=dict)
    active_business_title: Optional[str] = None


class UserProfileCreate(UserProfileBase):
    pass


class UserProfileResponse(UserProfileBase):
    id: int
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class DiscoverIdeasRequest(BaseModel):
    skills: list[str] = Field(default_factory=list)
    interests: list[str] = Field(default_factory=list)
    budget: float = Field(default=25000, ge=0)
    location: str = "Pune, Maharashtra"
    language: LanguageCode = "en"
    work_mode: str = "home-based"


class BusinessIdeaResponse(BaseModel):
    id: int
    title: str
    category: str
    summary: str
    min_investment: float
    max_investment: float
    estimated_monthly_profit: float
    break_even_months: int
    demand_score: int
    skill_match: int
    difficulty: str
    first_steps: list[str]
    revenue_channels: list[str]
    language: str
    is_selected: bool
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class SimulationRequest(BaseModel):
    business_name: str = Field(..., min_length=2, max_length=180)
    initial_investment: float = Field(..., gt=0)
    monthly_fixed_cost: float = Field(..., ge=0)
    unit_cost: float = Field(..., ge=0)
    selling_price: float = Field(..., gt=0)
    expected_monthly_units: int = Field(..., gt=0)
    language: LanguageCode = "en"


class ProjectionPoint(BaseModel):
    month: str
    revenue: float
    expenses: float
    profit: float
    cumulative: float


class SimulationResponse(BaseModel):
    id: int
    business_name: str
    initial_investment: float
    monthly_fixed_cost: float
    unit_cost: float
    selling_price: float
    expected_monthly_units: int
    monthly_revenue: float
    monthly_expenses: float
    monthly_profit: float
    profit_margin_pct: float
    break_even_units: int
    break_even_months: float
    annual_roi_pct: float
    feasibility_rating: str
    recommendation: str
    projection: list[dict[str, Any]]
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class RoadmapTaskCreate(BaseModel):
    phase: str = "Phase 1: Foundation"
    week_label: str = "Week 1"
    title: str = Field(..., min_length=2, max_length=200)
    description: str = ""
    priority: Literal["low", "medium", "high"] = "medium"
    status: Literal["todo", "in_progress", "done"] = "todo"


class RoadmapTaskUpdate(BaseModel):
    status: Optional[Literal["todo", "in_progress", "done"]] = None
    title: Optional[str] = None
    description: Optional[str] = None
    priority: Optional[Literal["low", "medium", "high"]] = None


class RoadmapTaskResponse(BaseModel):
    id: int
    phase: str
    week_label: str
    title: str
    description: str
    priority: str
    status: str
    sort_order: int
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class BrandGenerateRequest(BaseModel):
    business_concept: str = Field(..., min_length=2, max_length=180)
    target_audience: str = "Local families and working professionals"
    tone: str = "Warm & Trustworthy"
    language: LanguageCode = "en"


class BrandAssetResponse(BaseModel):
    id: int
    business_concept: str
    tone: str
    language: str
    names: list[dict[str, Any]]
    taglines: list[str]
    mission: str
    color_palette: list[dict[str, Any]]
    packaging_ideas: list[str]
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class MarketingGenerateRequest(BaseModel):
    brand_name: str = Field(..., min_length=2, max_length=180)
    product_service: str = Field(..., min_length=2, max_length=220)
    audience: str = "Working women and neighborhood families"
    channel: str = "WhatsApp & Instagram"
    goal: str = "First 50 local orders"
    language: LanguageCode = "en"


class MarketingCampaignResponse(BaseModel):
    id: int
    brand_name: str
    product_service: str
    audience: str
    channel: str
    goal: str
    language: str
    headline: str
    caption: str
    hashtags: list[str]
    cta: str
    poster_copy: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class MentorChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=2000)
    language: LanguageCode = "en"
    topic: str = "general"


class MentorMessageResponse(BaseModel):
    id: int
    role: str
    content: str
    language: str
    topic: str
    source: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class GrowthEntryCreate(BaseModel):
    month_label: str = Field(..., min_length=2, max_length=30)
    revenue: float = Field(..., ge=0)
    expenses: float = Field(..., ge=0)
    orders: int = Field(default=0, ge=0)
    customers: int = Field(default=0, ge=0)
    notes: str = ""


class GrowthEntryResponse(BaseModel):
    id: int
    month_label: str
    revenue: float
    expenses: float
    orders: int
    customers: int
    notes: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class SchemeItem(BaseModel):
    id: str
    name: str
    agency: str
    category: str
    max_support: str
    interest_or_subsidy: str
    eligibility: str
    highlights: list[str]
    official_url: str
    best_for: str
    stage: str


class HealthResponse(BaseModel):
    status: str
    app_name: str
    database: str
    ai_mode: str
    gemini_model: str


# ---------- Skill-to-Business Opportunity Discovery Engine ----------
ExperienceLevel = Literal["beginner", "intermediate", "experienced"]
BusinessPreference = Literal["home-based", "physical", "hybrid", "online"]


class OpportunityProfileInput(BaseModel):
    skills: list[str] = Field(default_factory=list)
    experience_level: ExperienceLevel = "beginner"
    interests: list[str] = Field(default_factory=list)
    budget: float = Field(default=20000, ge=0, le=50000000)
    location: str = Field(default="Pune, Maharashtra", min_length=0, max_length=160)
    preferred_language: LanguageCode = "en"
    working_hours: str = Field(default="15–25 hrs/week", max_length=60)
    business_preference: BusinessPreference = "home-based"


class CompatibilityDetail(BaseModel):
    score: int = Field(..., ge=0, le=100)
    label: str
    explanation: str


class FeasibilityFactor(BaseModel):
    factor: str
    score: int = Field(..., ge=0, le=100)
    weight_pct: int
    note: str


class FeasibilityAssessment(BaseModel):
    overall_score: int = Field(..., ge=0, le=100)
    rating: str
    breakdown: list[FeasibilityFactor]
    disclaimer: str


class SkillClusterInsight(BaseModel):
    cluster_name: str
    matched_skills: list[str]
    related_opportunities: list[str]
    synergy_explanation: str


class SkillAnalysisSummary(BaseModel):
    normalized_skills: list[str]
    experience_level: str
    budget_tier: str
    business_preference: str
    working_hours: str
    location: str
    detected_clusters: list[SkillClusterInsight]
    warnings: list[str] = Field(default_factory=list)


class OpportunityItemResponse(BaseModel):
    id: int
    batch_id: str
    business_name: str
    business_description: str
    target_customers: str
    required_skills: list[str]
    min_investment: float
    max_investment: float
    investment_label: str
    equipment_requirements: list[str]
    raw_material_requirements: list[str]
    suggested_starting_prices: list[str]
    potential_customer_acquisition_channels: list[str]
    main_challenges: list[str]
    advantages: list[str]
    difficulty_level: str
    budget_compatibility: CompatibilityDetail
    skill_compatibility: CompatibilityDetail
    feasibility: FeasibilityAssessment
    why_this_suits_you: str
    skill_cluster: str
    matched_skills: list[str]
    related_synergies: list[str]
    estimated_monthly_profit: float
    language: str
    generation_mode: Literal["live-ai", "demo-fallback"]
    is_demo: bool
    data_source_note: str
    is_saved: bool
    input_snapshot: dict[str, Any] = Field(default_factory=dict)
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class OpportunityGenerateResponse(BaseModel):
    batch_id: str
    generation_mode: Literal["live-ai", "demo-fallback"]
    is_demo: bool
    data_source_note: str
    disclaimer: str
    profile_analysis: SkillAnalysisSummary
    opportunities: list[OpportunityItemResponse]


class OpportunityCompareRequest(BaseModel):
    opportunity_ids: list[int] = Field(..., min_length=2, max_length=4)
    language: LanguageCode = "en"


class OpportunityComparisonRow(BaseModel):
    id: int
    business_name: str
    skill_cluster: str
    investment_label: str
    min_investment: float
    max_investment: float
    required_skills: list[str]
    difficulty_level: str
    suggested_starting_prices: list[str]
    equipment_requirements: list[str]
    raw_material_requirements: list[str]
    advantages: list[str]
    main_challenges: list[str]
    feasibility_score: int
    feasibility_rating: str
    budget_compatibility_score: int
    skill_compatibility_score: int
    why_this_suits_you: str


class OpportunityCompareResponse(BaseModel):
    opportunities: list[OpportunityComparisonRow]
    highlights: dict[str, Any]
    summary_note: str
    disclaimer: str


class OpportunitySaveUpdate(BaseModel):
    is_saved: bool

