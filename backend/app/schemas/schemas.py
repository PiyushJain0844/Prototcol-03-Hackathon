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
    description: str = ""
    max_support: str
    interest_or_subsidy: str
    eligibility: str
    benefits: list[str] = Field(default_factory=list)
    required_documents: list[str] = Field(default_factory=list)
    application_procedure: list[str] = Field(default_factory=list)
    highlights: list[str]
    official_url: str
    best_for: str
    stage: str
    last_verified_date: str = "Not live-verified (reference summary)"
    verification_status: str = "Reference summary — verify on official portal"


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


# ---------- Business Simulator & Financial Intelligence ----------
class StartupCostItemInput(BaseModel):
    key: str = Field(..., min_length=1, max_length=60)
    label: str = Field(..., min_length=1, max_length=120)
    amount: float = Field(default=0, ge=0, le=50000000)
    note: str = Field(default="", max_length=200)


class StartupCostRequest(BaseModel):
    business_name: str = Field(default="My Small Business", min_length=1, max_length=180)
    items: list[StartupCostItemInput] = Field(..., min_length=1)
    save_scenario: bool = False


class StartupCostBreakdownItem(BaseModel):
    key: str
    label: str
    amount: float
    share_pct: float
    note: str


class StartupCostResponse(BaseModel):
    scenario_id: Optional[int] = None
    business_name: str
    total_startup_investment: float
    largest_cost_category: str
    breakdown: list[StartupCostBreakdownItem]
    assumptions: list[str]
    disclaimer: str


class PricingRequest(BaseModel):
    business_name: str = Field(default="My Product", min_length=1, max_length=180)
    raw_material_cost: float = Field(default=0, ge=0)
    labour_cost: float = Field(default=0, ge=0)
    packaging_cost: float = Field(default=0, ge=0)
    transportation_cost: float = Field(default=0, ge=0)
    other_expenses: float = Field(default=0, ge=0)
    batch_size: int = Field(default=1, ge=1, le=100000)
    desired_margin_pct: float = Field(default=30, ge=0, le=90)
    save_scenario: bool = False


class PricingCostComponent(BaseModel):
    name: str
    amount: float
    share_pct: float


class PricingResponse(BaseModel):
    scenario_id: Optional[int] = None
    business_name: str
    batch_size: int
    total_production_cost: float
    cost_per_product: float
    desired_margin_pct: float
    suggested_selling_price: float
    profit_per_sale: float
    achieved_margin_pct: float
    markup_pct: float
    cost_breakdown: list[PricingCostComponent]
    plain_explanation: list[str]
    assumptions: list[str]
    disclaimer: str


class BreakEvenRequest(BaseModel):
    business_name: str = Field(default="My Small Business", min_length=1, max_length=180)
    startup_investment: float = Field(default=0, ge=0)
    monthly_fixed_costs: float = Field(default=0, ge=0)
    selling_price: float = Field(default=0, ge=0)
    variable_cost_per_unit: float = Field(default=0, ge=0)
    expected_monthly_units: int = Field(default=0, ge=0)
    save_scenario: bool = False


class BreakEvenCurvePoint(BaseModel):
    units: int
    revenue: float
    total_cost: float
    profit: float


class BreakEvenResponse(BaseModel):
    scenario_id: Optional[int] = None
    business_name: str
    startup_investment: float
    monthly_fixed_costs: float
    selling_price: float
    variable_cost_per_unit: float
    contribution_per_unit: float
    contribution_margin_pct: float
    achievable: bool
    monthly_break_even_units: Optional[int] = None
    monthly_break_even_revenue: Optional[float] = None
    investment_recovery_months: Optional[float] = None
    investment_recovery_units: Optional[int] = None
    monthly_net_profit_at_expected: float
    status_label: str
    explanation: str
    curve: list[BreakEvenCurvePoint]
    assumptions: list[str]
    disclaimer: str


class FinanceSimulateRequest(BaseModel):
    business_name: str = Field(default="My Small Business", min_length=1, max_length=180)
    startup_investment: float = Field(default=0, ge=0)
    expected_orders: int = Field(default=0, ge=0, le=1000000)
    selling_price: float = Field(default=0, ge=0)
    production_cost_per_unit: float = Field(default=0, ge=0)
    monthly_operating_expenses: float = Field(default=0, ge=0)
    save_scenario: bool = False


class ScenarioSummary(BaseModel):
    name: Literal["Conservative", "Moderate", "Optimistic"]
    label: str
    orders: int
    selling_price: float
    unit_cost: float
    monthly_revenue: float
    variable_expenses: float
    operating_expenses: float
    total_expenses: float
    gross_profit: float
    net_profit: float
    net_margin_pct: float
    break_even_units: Optional[int] = None


class MonthlyProjectionRow(BaseModel):
    month: str
    orders: int
    revenue: float
    total_expenses: float
    gross_profit: float
    net_profit: float
    cumulative_cashflow: float


class FinanceSimulateResponse(BaseModel):
    scenario_id: Optional[int] = None
    business_name: str
    startup_investment: float
    operating_expenses: float
    variable_expenses: float
    total_monthly_expenses: float
    monthly_revenue: float
    gross_profit: float
    net_profit: float
    gross_margin_pct: float
    net_margin_pct: float
    is_profitable: bool
    scenarios: list[ScenarioSummary]
    monthly_projection: list[MonthlyProjectionRow]
    break_even: BreakEvenResponse
    assumptions: list[str]
    disclaimer: str


class SavedFinancialScenarioResponse(BaseModel):
    id: int
    scenario_type: str
    business_name: str
    inputs: dict[str, Any]
    results: dict[str, Any]
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


# ---------- Interconnected 30-Day Roadmap, Brand Studio & Marketing Studio ----------
class LaunchPlanGenerateRequest(BaseModel):
    business_name: str = Field(..., min_length=2, max_length=200)
    business_category: str = Field(default="Small Business", max_length=100)
    business_description: str = Field(default="", max_length=600)
    target_audience: str = Field(default="Local families & working professionals", max_length=260)
    budget: float = Field(default=25000, ge=0)
    language: LanguageCode = "en"


class LaunchTaskResponse(BaseModel):
    id: int
    plan_id: int
    phase: str
    phase_index: int
    task_title: str
    description: str
    deadline: str
    priority: str
    status: str
    practical_instructions: str
    sort_order: int

    model_config = ConfigDict(from_attributes=True)


class LaunchTaskPatchRequest(BaseModel):
    status: Optional[Literal["todo", "in_progress", "done"]] = None
    priority: Optional[Literal["low", "medium", "high"]] = None
    task_title: Optional[str] = None
    description: Optional[str] = None
    practical_instructions: Optional[str] = None


class LaunchPlanResponse(BaseModel):
    id: int
    business_name: str
    business_category: str
    target_audience: str
    language: str
    generation_mode: str
    is_demo: bool
    data_source_note: str
    total_tasks: int
    completed_tasks: int
    pending_tasks: int
    completion_pct: int
    tasks: list[LaunchTaskResponse]
    created_at: datetime


class BrandStudioGenerateRequest(BaseModel):
    business_category: str = Field(default="Fashion & Tailoring", max_length=120)
    business_description: str = Field(default="", max_length=600)
    business_concept: str = Field(default="", max_length=200)
    target_audience: str = Field(default="Local families and working professionals", max_length=240)
    brand_personality: str = Field(default="Warm & Trustworthy", max_length=120)
    tone: str = Field(default="", max_length=120)
    preferred_language: Optional[LanguageCode] = None
    language: LanguageCode = "en"


class LogoConcept(BaseModel):
    title: str
    symbol_motif: str
    layout: str
    typography: str
    color_usage: str
    description: str


class BrandStudioResponse(BaseModel):
    id: int
    business_category: str
    business_concept: str
    business_description: str
    brand_personality: str
    tone: str
    language: str
    names: list[dict[str, Any]]
    taglines: list[str]
    brand_descriptions: list[str]
    mission: str
    color_palette: list[dict[str, Any]]
    logo_concepts: list[LogoConcept]
    brand_introduction: str
    packaging_ideas: list[str]
    generation_mode: str
    is_demo: bool
    data_source_note: str
    created_at: datetime


class MarketingStudioGenerateRequest(BaseModel):
    brand_name: str = Field(..., min_length=2, max_length=180)
    business_category: str = Field(default="Small Business", max_length=120)
    product_service: str = Field(..., min_length=2, max_length=260)
    audience: str = Field(default="Neighborhood families & working women", max_length=240)
    content_type: str = Field(default="WhatsApp promotional message", max_length=100)
    platform: str = Field(default="WhatsApp", max_length=60)
    channel: str = Field(default="", max_length=80)
    tone: Literal["Friendly", "Professional", "Promotional"] = "Friendly"
    content_length: Literal["Short", "Medium", "Detailed"] = "Medium"
    goal: str = Field(default="Drive first 25 orders", max_length=160)
    language: LanguageCode = "en"


class MarketingCampaignPatchRequest(BaseModel):
    headline: Optional[str] = None
    caption: Optional[str] = None
    cta: Optional[str] = None
    poster_copy: Optional[str] = None
    hashtags: Optional[list[str]] = None


class MarketingStudioResponse(BaseModel):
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
    content_type: str = "WhatsApp promotional message"
    platform: str = "WhatsApp"
    tone: str = "Friendly"
    content_length: str = "Medium"
    generation_mode: str = "demo-fallback"
    is_demo: bool = True
    data_source_note: str = ""
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


# ---------- Growth Orders, Expenses, Milestones & Analytics ----------
OrderStatus = Literal["pending", "in_progress", "delivered", "cancelled"]
PaymentStatus = Literal["unpaid", "partial", "paid"]


class BusinessOrderCreate(BaseModel):
    customer_name: str = Field(..., min_length=1, max_length=140)
    customer_contact: str = Field(default="", max_length=80)
    product_name: str = Field(..., min_length=1, max_length=180)
    quantity: int = Field(default=1, ge=1, le=100000)
    unit_price: float = Field(..., gt=0)
    order_status: OrderStatus = "pending"
    payment_status: PaymentStatus = "unpaid"
    notes: str = Field(default="", max_length=260)
    order_date: Optional[str] = None


class BusinessOrderPatch(BaseModel):
    order_status: Optional[OrderStatus] = None
    payment_status: Optional[PaymentStatus] = None
    notes: Optional[str] = None


class BusinessOrderResponse(BaseModel):
    id: int
    customer_name: str
    customer_contact: str
    product_name: str
    quantity: int
    unit_price: float
    total_amount: float
    order_status: str
    payment_status: str
    notes: str
    order_date: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class BusinessExpenseCreate(BaseModel):
    category: str = Field(..., min_length=1, max_length=80)
    description: str = Field(..., min_length=1, max_length=220)
    amount: float = Field(..., gt=0)
    expense_date: Optional[str] = None
    notes: str = Field(default="", max_length=260)


class BusinessExpenseResponse(BaseModel):
    id: int
    category: str
    description: str
    amount: float
    expense_date: str
    notes: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class BusinessMilestoneCreate(BaseModel):
    title: str = Field(..., min_length=2, max_length=200)
    category: str = Field(default="Growth", max_length=60)
    milestone_date: Optional[str] = None
    notes: str = Field(default="", max_length=260)


class BusinessMilestoneResponse(BaseModel):
    id: int
    title: str
    category: str
    milestone_date: str
    notes: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class GrowthSummaryResponse(BaseModel):
    total_revenue: float
    collected_revenue: float
    total_expenses: float
    estimated_net_profit: float
    order_count: int
    delivered_orders: int
    pending_orders: int
    paid_orders: int
    average_order_value: float
    milestones_count: int
    data_classification: str
    data_note: str


class GrowthAnalyticsResponse(BaseModel):
    monthly_performance: list[dict[str, Any]]
    product_sales: list[dict[str, Any]]
    expense_breakdown: list[dict[str, Any]]
    order_status_breakdown: list[dict[str, Any]]
    simulated_reference_note: str
    data_classification: str


class MentorContextResponse(BaseModel):
    active_business: str
    skills: list[str]
    budget: Optional[float]
    roadmap_progress_pct: int
    pending_marketing_tasks: int
    actual_orders_count: int
    actual_revenue: float
    latest_financial_summary: Optional[str] = None
    suggested_questions: list[str]

