from datetime import datetime, timezone
from sqlalchemy import (
    Boolean,
    Column,
    DateTime,
    Float,
    ForeignKey,
    Integer,
    String,
    Text,
    JSON,
)
from sqlalchemy.orm import relationship

from backend.app.database.session import Base


def utcnow() -> datetime:
    return datetime.now(timezone.utc)


class UserProfile(Base):
    __tablename__ = "user_profiles"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(120), nullable=False)
    skills = Column(JSON, default=list, nullable=False)
    interests = Column(JSON, default=list, nullable=False)
    budget = Column(Float, default=25000.0, nullable=False)
    location = Column(String(160), default="Pune, Maharashtra", nullable=False)
    preferred_language = Column(String(10), default="en", nullable=False)  # en | hi | mr
    business_preferences = Column(JSON, default=dict, nullable=False)
    active_business_title = Column(String(160), nullable=True)
    created_at = Column(DateTime(timezone=True), default=utcnow)
    updated_at = Column(DateTime(timezone=True), default=utcnow, onupdate=utcnow)

    ideas = relationship("BusinessIdea", back_populates="user", cascade="all, delete-orphan")
    simulations = relationship("SimulationRecord", back_populates="user", cascade="all, delete-orphan")
    tasks = relationship("RoadmapTask", back_populates="user", cascade="all, delete-orphan")
    messages = relationship("MentorMessage", back_populates="user", cascade="all, delete-orphan")


class BusinessIdea(Base):
    __tablename__ = "business_ideas"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("user_profiles.id"), nullable=True)
    title = Column(String(180), nullable=False)
    category = Column(String(80), nullable=False)
    summary = Column(Text, nullable=False)
    min_investment = Column(Float, nullable=False)
    max_investment = Column(Float, nullable=False)
    estimated_monthly_profit = Column(Float, nullable=False)
    break_even_months = Column(Integer, nullable=False)
    demand_score = Column(Integer, default=85)
    skill_match = Column(Integer, default=90)
    difficulty = Column(String(40), default="Beginner Friendly")
    first_steps = Column(JSON, default=list)
    revenue_channels = Column(JSON, default=list)
    language = Column(String(10), default="en")
    is_selected = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), default=utcnow)

    user = relationship("UserProfile", back_populates="ideas")


class SimulationRecord(Base):
    __tablename__ = "simulation_records"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("user_profiles.id"), nullable=True)
    business_name = Column(String(180), nullable=False)
    initial_investment = Column(Float, nullable=False)
    monthly_fixed_cost = Column(Float, nullable=False)
    unit_cost = Column(Float, nullable=False)
    selling_price = Column(Float, nullable=False)
    expected_monthly_units = Column(Integer, nullable=False)
    monthly_revenue = Column(Float, nullable=False)
    monthly_expenses = Column(Float, nullable=False)
    monthly_profit = Column(Float, nullable=False)
    profit_margin_pct = Column(Float, nullable=False)
    break_even_units = Column(Integer, nullable=False)
    break_even_months = Column(Float, nullable=False)
    annual_roi_pct = Column(Float, nullable=False)
    feasibility_rating = Column(String(40), nullable=False)
    recommendation = Column(Text, nullable=False)
    projection = Column(JSON, default=list)
    created_at = Column(DateTime(timezone=True), default=utcnow)

    user = relationship("UserProfile", back_populates="simulations")


class RoadmapTask(Base):
    __tablename__ = "roadmap_tasks"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("user_profiles.id"), nullable=True)
    phase = Column(String(60), nullable=False)  # Phase 1: Foundation | Phase 2: Launch | Phase 3: Growth
    week_label = Column(String(40), nullable=False)
    title = Column(String(200), nullable=False)
    description = Column(Text, nullable=False)
    priority = Column(String(20), default="medium")
    status = Column(String(20), default="todo")  # todo | in_progress | done
    sort_order = Column(Integer, default=0)
    created_at = Column(DateTime(timezone=True), default=utcnow)

    user = relationship("UserProfile", back_populates="tasks")


class BrandAsset(Base):
    __tablename__ = "brand_assets"

    id = Column(Integer, primary_key=True, index=True)
    business_concept = Column(String(180), nullable=False)
    business_category = Column(String(120), default="Small Business")
    business_description = Column(Text, default="")
    tone = Column(String(60), nullable=False)
    language = Column(String(10), default="en")
    names = Column(JSON, default=list)
    taglines = Column(JSON, default=list)
    brand_descriptions = Column(JSON, default=list)
    mission = Column(Text, nullable=False)
    color_palette = Column(JSON, default=list)
    logo_concepts = Column(JSON, default=list)
    brand_introduction = Column(Text, default="")
    packaging_ideas = Column(JSON, default=list)
    generation_mode = Column(String(30), default="demo-fallback")
    is_demo = Column(Boolean, default=True)
    data_source_note = Column(String(260), default="")
    created_at = Column(DateTime(timezone=True), default=utcnow)


class MarketingCampaign(Base):
    __tablename__ = "marketing_campaigns"

    id = Column(Integer, primary_key=True, index=True)
    brand_name = Column(String(180), nullable=False)
    product_service = Column(String(220), nullable=False)
    audience = Column(String(180), nullable=False)
    channel = Column(String(60), nullable=False)
    content_type = Column(String(100), default="WhatsApp promotional message")
    platform = Column(String(60), default="WhatsApp")
    tone = Column(String(40), default="Friendly")
    content_length = Column(String(30), default="Medium")
    goal = Column(String(80), nullable=False)
    language = Column(String(10), default="en")
    headline = Column(String(220), nullable=False)
    caption = Column(Text, nullable=False)
    hashtags = Column(JSON, default=list)
    cta = Column(String(180), nullable=False)
    poster_copy = Column(Text, nullable=False)
    generation_mode = Column(String(30), default="demo-fallback")
    is_demo = Column(Boolean, default=True)
    data_source_note = Column(String(260), default="")
    created_at = Column(DateTime(timezone=True), default=utcnow)


class MentorMessage(Base):
    __tablename__ = "mentor_messages"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("user_profiles.id"), nullable=True)
    role = Column(String(20), nullable=False)  # user | assistant
    content = Column(Text, nullable=False)
    language = Column(String(10), default="en")
    topic = Column(String(80), default="general")
    source = Column(String(30), default="curated")
    created_at = Column(DateTime(timezone=True), default=utcnow)

    user = relationship("UserProfile", back_populates="messages")


class GrowthEntry(Base):
    __tablename__ = "growth_entries"

    id = Column(Integer, primary_key=True, index=True)
    month_label = Column(String(30), nullable=False)
    revenue = Column(Float, nullable=False)
    expenses = Column(Float, nullable=False)
    orders = Column(Integer, default=0)
    customers = Column(Integer, default=0)
    notes = Column(String(240), default="")
    created_at = Column(DateTime(timezone=True), default=utcnow)


class OpportunityRecord(Base):
    __tablename__ = "opportunities"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("user_profiles.id"), nullable=True)
    batch_id = Column(String(64), index=True, nullable=False)

    # Core 14 opportunity attributes
    business_name = Column(String(200), nullable=False)
    business_description = Column(Text, nullable=False)
    target_customers = Column(String(320), nullable=False)
    required_skills = Column(JSON, default=list, nullable=False)
    min_investment = Column(Float, nullable=False)
    max_investment = Column(Float, nullable=False)
    investment_label = Column(String(120), nullable=False)
    equipment_requirements = Column(JSON, default=list, nullable=False)
    raw_material_requirements = Column(JSON, default=list, nullable=False)
    suggested_starting_prices = Column(JSON, default=list, nullable=False)
    potential_customer_acquisition_channels = Column(JSON, default=list, nullable=False)
    main_challenges = Column(JSON, default=list, nullable=False)
    advantages = Column(JSON, default=list, nullable=False)
    difficulty_level = Column(String(40), nullable=False)
    budget_compatibility = Column(JSON, default=dict, nullable=False)
    skill_compatibility = Column(JSON, default=dict, nullable=False)

    # Intelligence, feasibility & transparency metadata
    feasibility = Column(JSON, default=dict, nullable=False)
    why_this_suits_you = Column(Text, nullable=False)
    skill_cluster = Column(String(120), default="General Micro-Enterprise")
    matched_skills = Column(JSON, default=list, nullable=False)
    related_synergies = Column(JSON, default=list, nullable=False)
    estimated_monthly_profit = Column(Float, default=0.0)
    language = Column(String(10), default="en")
    generation_mode = Column(String(30), default="demo-fallback")  # live-ai | demo-fallback
    is_demo = Column(Boolean, default=True, nullable=False)
    data_source_note = Column(String(260), nullable=False)
    is_saved = Column(Boolean, default=False, nullable=False)
    input_snapshot = Column(JSON, default=dict, nullable=False)
    created_at = Column(DateTime(timezone=True), default=utcnow)


class FinancialScenario(Base):
    __tablename__ = "financial_scenarios"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("user_profiles.id"), nullable=True)
    scenario_type = Column(String(40), nullable=False, index=True)  # startup-cost | pricing | simulation | break-even
    business_name = Column(String(180), nullable=False)
    inputs = Column(JSON, default=dict, nullable=False)
    results = Column(JSON, default=dict, nullable=False)
    created_at = Column(DateTime(timezone=True), default=utcnow)


class LaunchPlan(Base):
    __tablename__ = "launch_plans"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("user_profiles.id"), nullable=True)
    business_name = Column(String(200), nullable=False)
    business_category = Column(String(100), default="Small Business")
    target_audience = Column(String(260), default="Local community customers")
    language = Column(String(10), default="en")
    generation_mode = Column(String(30), default="demo-fallback")
    is_demo = Column(Boolean, default=True, nullable=False)
    data_source_note = Column(String(260), default="")
    created_at = Column(DateTime(timezone=True), default=utcnow)

    plan_tasks = relationship("LaunchTask", back_populates="plan", cascade="all, delete-orphan")


class LaunchTask(Base):
    __tablename__ = "launch_tasks"

    id = Column(Integer, primary_key=True, index=True)
    plan_id = Column(Integer, ForeignKey("launch_plans.id"), nullable=False, index=True)
    phase = Column(String(80), nullable=False)
    phase_index = Column(Integer, default=1)
    task_title = Column(String(220), nullable=False)
    description = Column(Text, nullable=False)
    deadline = Column(String(40), nullable=False)  # e.g., Day 2
    priority = Column(String(20), default="medium")
    status = Column(String(20), default="todo")  # todo | in_progress | done
    practical_instructions = Column(Text, default="")
    sort_order = Column(Integer, default=0)
    created_at = Column(DateTime(timezone=True), default=utcnow)

    plan = relationship("LaunchPlan", back_populates="plan_tasks")


class BusinessOrder(Base):
    __tablename__ = "business_orders"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("user_profiles.id"), nullable=True)
    customer_name = Column(String(140), nullable=False)
    customer_contact = Column(String(80), default="")
    product_name = Column(String(180), nullable=False)
    quantity = Column(Integer, default=1, nullable=False)
    unit_price = Column(Float, nullable=False)
    total_amount = Column(Float, nullable=False)
    order_status = Column(String(30), default="pending", nullable=False)  # pending | in_progress | delivered | cancelled
    payment_status = Column(String(30), default="unpaid", nullable=False)  # unpaid | partial | paid
    notes = Column(String(260), default="")
    order_date = Column(String(20), nullable=False)  # YYYY-MM-DD
    created_at = Column(DateTime(timezone=True), default=utcnow)


class BusinessExpense(Base):
    __tablename__ = "business_expenses"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("user_profiles.id"), nullable=True)
    category = Column(String(80), nullable=False)
    description = Column(String(220), nullable=False)
    amount = Column(Float, nullable=False)
    expense_date = Column(String(20), nullable=False)  # YYYY-MM-DD
    notes = Column(String(260), default="")
    created_at = Column(DateTime(timezone=True), default=utcnow)


class BusinessMilestone(Base):
    __tablename__ = "business_milestones"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("user_profiles.id"), nullable=True)
    title = Column(String(200), nullable=False)
    category = Column(String(60), default="Growth")
    milestone_date = Column(String(20), nullable=False)  # YYYY-MM-DD
    notes = Column(String(260), default="")
    created_at = Column(DateTime(timezone=True), default=utcnow)

