export type LanguageCode = 'en' | 'hi' | 'mr';

export interface UserProfile {
  id: number;
  name: string;
  skills: string[];
  interests: string[];
  budget: number;
  location: string;
  preferred_language: LanguageCode;
  business_preferences: Record<string, string | boolean | number>;
  active_business_title?: string | null;
  created_at: string;
  updated_at: string;
}

export interface BusinessIdea {
  id: number;
  title: string;
  category: string;
  summary: string;
  min_investment: number;
  max_investment: number;
  estimated_monthly_profit: number;
  break_even_months: number;
  demand_score: number;
  skill_match: number;
  difficulty: string;
  first_steps: string[];
  revenue_channels: string[];
  language: string;
  is_selected: boolean;
  created_at: string;
}

export interface ProjectionPoint {
  month: string;
  revenue: number;
  expenses: number;
  profit: number;
  cumulative: number;
}

export interface SimulationRecord {
  id: number;
  business_name: string;
  initial_investment: number;
  monthly_fixed_cost: number;
  unit_cost: number;
  selling_price: number;
  expected_monthly_units: number;
  monthly_revenue: number;
  monthly_expenses: number;
  monthly_profit: number;
  profit_margin_pct: number;
  break_even_units: number;
  break_even_months: number;
  annual_roi_pct: number;
  feasibility_rating: string;
  recommendation: string;
  projection: ProjectionPoint[];
  created_at: string;
}

export interface RoadmapTask {
  id: number;
  phase: string;
  week_label: string;
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high';
  status: 'todo' | 'in_progress' | 'done';
  sort_order: number;
  created_at: string;
}

export interface BrandAsset {
  id: number;
  business_category?: string;
  business_concept: string;
  business_description?: string;
  brand_personality?: string;
  tone: string;
  language: string;
  names: { name: string; meaning: string; vibe: string }[];
  taglines: string[];
  brand_descriptions?: string[];
  mission: string;
  color_palette: { name: string; hex: string; usage: string }[];
  logo_concepts?: {
    title: string;
    symbol_motif: string;
    layout: string;
    typography: string;
    color_usage: string;
    description: string;
  }[];
  brand_introduction?: string;
  packaging_ideas: string[];
  generation_mode?: string;
  is_demo?: boolean;
  data_source_note?: string;
  created_at: string;
}

export interface MarketingCampaign {
  id: number;
  brand_name: string;
  product_service: string;
  audience: string;
  channel: string;
  content_type?: string;
  platform?: string;
  tone?: string;
  content_length?: string;
  goal: string;
  language: string;
  headline: string;
  caption: string;
  hashtags: string[];
  cta: string;
  poster_copy: string;
  generation_mode?: string;
  is_demo?: boolean;
  data_source_note?: string;
  created_at: string;
}

export interface LaunchTask {
  id: number;
  plan_id: number;
  phase: string;
  phase_index: number;
  task_title: string;
  description: string;
  deadline: string;
  priority: 'low' | 'medium' | 'high';
  status: 'todo' | 'in_progress' | 'done';
  practical_instructions: string;
  sort_order: number;
}

export interface LaunchPlan {
  id: number;
  business_name: string;
  business_category: string;
  target_audience: string;
  language: string;
  generation_mode: string;
  is_demo: boolean;
  data_source_note: string;
  total_tasks: number;
  completed_tasks: number;
  pending_tasks: number;
  completion_pct: number;
  tasks: LaunchTask[];
  created_at: string;
}

export interface MentorMessage {
  id: number;
  role: 'user' | 'assistant';
  content: string;
  language: string;
  topic: string;
  source: string;
  created_at: string;
}

export interface GrowthEntry {
  id: number;
  month_label: string;
  revenue: number;
  expenses: number;
  orders: number;
  customers: number;
  notes: string;
  created_at: string;
}

export interface SchemeItem {
  id: string;
  name: string;
  agency: string;
  category: string;
  description?: string;
  max_support: string;
  interest_or_subsidy: string;
  eligibility: string;
  benefits?: string[];
  required_documents?: string[];
  application_procedure?: string[];
  highlights: string[];
  official_url: string;
  best_for: string;
  stage: string;
  last_verified_date?: string;
  verification_status?: string;
}

export interface DashboardData {
  profile: UserProfile | null;
  selected_idea: BusinessIdea | null;
  active_business_title?: string | null;
  ideas_count: number;
  simulations_count: number;
  brands_count: number;
  campaigns_count: number;
  roadmap_summary: {
    total: number;
    done: number;
    in_progress: number;
    progress_pct: number;
  };
  financial_summary: {
    has_actual_records: boolean;
    total_revenue: number;
    total_expenses: number;
    total_profit: number;
    total_orders: number;
    latest_month_revenue: number;
  };
  growth_series: GrowthEntry[];
  recent_simulations: SimulationRecord[];
  next_tasks: RoadmapTask[];
}

export interface HealthStatus {
  status: string;
  app_name: string;
  database: string;
  ai_mode: string;
  gemini_model: string;
}

export type ExperienceLevel = 'beginner' | 'intermediate' | 'experienced';
export type BusinessPreference = 'home-based' | 'physical' | 'hybrid' | 'online';

export interface CompatibilityDetail {
  score: number;
  label: string;
  explanation: string;
}

export interface FeasibilityFactor {
  factor: string;
  score: number;
  weight_pct: number;
  note: string;
}

export interface FeasibilityAssessment {
  overall_score: number;
  rating: string;
  breakdown: FeasibilityFactor[];
  disclaimer: string;
}

export interface SkillClusterInsight {
  cluster_name: string;
  matched_skills: string[];
  related_opportunities: string[];
  synergy_explanation: string;
}

export interface SkillAnalysisSummary {
  normalized_skills: string[];
  experience_level: string;
  budget_tier: string;
  business_preference: string;
  working_hours: string;
  location: string;
  detected_clusters: SkillClusterInsight[];
  warnings: string[];
}

export interface OpportunityItem {
  id: number;
  batch_id: string;
  business_name: string;
  business_description: string;
  target_customers: string;
  required_skills: string[];
  min_investment: number;
  max_investment: number;
  investment_label: string;
  equipment_requirements: string[];
  raw_material_requirements: string[];
  suggested_starting_prices: string[];
  potential_customer_acquisition_channels: string[];
  main_challenges: string[];
  advantages: string[];
  difficulty_level: string;
  budget_compatibility: CompatibilityDetail;
  skill_compatibility: CompatibilityDetail;
  feasibility: FeasibilityAssessment;
  why_this_suits_you: string;
  skill_cluster: string;
  matched_skills: string[];
  related_synergies: string[];
  estimated_monthly_profit: number;
  language: string;
  generation_mode: 'live-ai' | 'demo-fallback';
  is_demo: boolean;
  data_source_note: string;
  is_saved: boolean;
  input_snapshot: Record<string, unknown>;
  created_at: string;
}

export interface OpportunityGenerateResponse {
  batch_id: string;
  generation_mode: 'live-ai' | 'demo-fallback';
  is_demo: boolean;
  data_source_note: string;
  disclaimer: string;
  profile_analysis: SkillAnalysisSummary;
  opportunities: OpportunityItem[];
}

export interface OpportunityComparisonRow {
  id: number;
  business_name: string;
  skill_cluster: string;
  investment_label: string;
  min_investment: number;
  max_investment: number;
  required_skills: string[];
  difficulty_level: string;
  suggested_starting_prices: string[];
  equipment_requirements: string[];
  raw_material_requirements: string[];
  advantages: string[];
  main_challenges: string[];
  feasibility_score: number;
  feasibility_rating: string;
  budget_compatibility_score: number;
  skill_compatibility_score: number;
  why_this_suits_you: string;
}

export interface OpportunityCompareResponse {
  opportunities: OpportunityComparisonRow[];
  highlights: {
    lowest_investment: string;
    highest_feasibility: string;
    strongest_skill_fit: string;
  };
  summary_note: string;
  disclaimer: string;
}

// ---------- Business Simulator & Financial Intelligence ----------
export interface StartupCostItem {
  key: string;
  label: string;
  amount: number;
  note: string;
}

export interface StartupCostResponse {
  scenario_id?: number | null;
  business_name: string;
  total_startup_investment: number;
  largest_cost_category: string;
  breakdown: (StartupCostItem & { share_pct: number })[];
  assumptions: string[];
  disclaimer: string;
}

export interface PricingResponse {
  scenario_id?: number | null;
  business_name: string;
  batch_size: number;
  total_production_cost: number;
  cost_per_product: number;
  desired_margin_pct: number;
  suggested_selling_price: number;
  profit_per_sale: number;
  achieved_margin_pct: number;
  markup_pct: number;
  cost_breakdown: { name: string; amount: number; share_pct: number }[];
  plain_explanation: string[];
  assumptions: string[];
  disclaimer: string;
}

export interface BreakEvenCurvePoint {
  units: number;
  revenue: number;
  total_cost: number;
  profit: number;
}

export interface BreakEvenResponse {
  scenario_id?: number | null;
  business_name: string;
  startup_investment: number;
  monthly_fixed_costs: number;
  selling_price: number;
  variable_cost_per_unit: number;
  contribution_per_unit: number;
  contribution_margin_pct: number;
  achievable: boolean;
  monthly_break_even_units: number | null;
  monthly_break_even_revenue: number | null;
  investment_recovery_months: number | null;
  investment_recovery_units: number | null;
  monthly_net_profit_at_expected: number;
  status_label: string;
  explanation: string;
  curve: BreakEvenCurvePoint[];
  assumptions: string[];
  disclaimer: string;
}

export interface ScenarioSummary {
  name: 'Conservative' | 'Moderate' | 'Optimistic';
  label: string;
  orders: number;
  selling_price: number;
  unit_cost: number;
  monthly_revenue: number;
  variable_expenses: number;
  operating_expenses: number;
  total_expenses: number;
  gross_profit: number;
  net_profit: number;
  net_margin_pct: number;
  break_even_units: number | null;
}

export interface MonthlyProjectionRow {
  month: string;
  orders: number;
  revenue: number;
  total_expenses: number;
  gross_profit: number;
  net_profit: number;
  cumulative_cashflow: number;
}

export interface FinanceSimulateResponse {
  scenario_id?: number | null;
  business_name: string;
  startup_investment: number;
  operating_expenses: number;
  variable_expenses: number;
  total_monthly_expenses: number;
  monthly_revenue: number;
  gross_profit: number;
  net_profit: number;
  gross_margin_pct: number;
  net_margin_pct: number;
  is_profitable: boolean;
  scenarios: ScenarioSummary[];
  monthly_projection: MonthlyProjectionRow[];
  break_even: BreakEvenResponse;
  assumptions: string[];
  disclaimer: string;
}

export interface SavedFinancialScenario {
  id: number;
  scenario_type: string;
  business_name: string;
  inputs: Record<string, unknown>;
  results: Record<string, unknown>;
  created_at: string;
}

// ---------- Growth Orders, Expenses, Milestones & Mentor Context ----------
export type OrderStatus = 'pending' | 'in_progress' | 'delivered' | 'cancelled';
export type PaymentStatus = 'unpaid' | 'partial' | 'paid';

export interface BusinessOrder {
  id: number;
  customer_name: string;
  customer_contact: string;
  product_name: string;
  quantity: number;
  unit_price: number;
  total_amount: number;
  order_status: OrderStatus;
  payment_status: PaymentStatus;
  notes: string;
  order_date: string;
  created_at: string;
}

export interface BusinessExpense {
  id: number;
  category: string;
  description: string;
  amount: number;
  expense_date: string;
  notes: string;
  created_at: string;
}

export interface BusinessMilestone {
  id: number;
  title: string;
  category: string;
  milestone_date: string;
  notes: string;
  created_at: string;
}

export interface GrowthSummary {
  total_revenue: number;
  collected_revenue: number;
  total_expenses: number;
  estimated_net_profit: number;
  order_count: number;
  delivered_orders: number;
  pending_orders: number;
  paid_orders: number;
  average_order_value: number;
  milestones_count: number;
  data_classification: string;
  data_note: string;
}

export interface GrowthAnalytics {
  monthly_performance: { period: string; revenue: number; expenses: number; profit: number; orders: number }[];
  product_sales: { product: string; revenue: number; units: number }[];
  expense_breakdown: { category: string; amount: number }[];
  order_status_breakdown: { status: string; count: number }[];
  simulated_reference_note: string;
  data_classification: string;
}

export interface MentorContext {
  active_business: string;
  skills: string[];
  budget: number | null;
  roadmap_progress_pct: number;
  pending_marketing_tasks: number;
  actual_orders_count: number;
  actual_revenue: number;
  latest_financial_summary?: string | null;
  suggested_questions: string[];
}
