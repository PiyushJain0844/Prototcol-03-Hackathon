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
  business_concept: string;
  tone: string;
  language: string;
  names: { name: string; meaning: string; vibe: string }[];
  taglines: string[];
  mission: string;
  color_palette: { name: string; hex: string; usage: string }[];
  packaging_ideas: string[];
  created_at: string;
}

export interface MarketingCampaign {
  id: number;
  brand_name: string;
  product_service: string;
  audience: string;
  channel: string;
  goal: string;
  language: string;
  headline: string;
  caption: string;
  hashtags: string[];
  cta: string;
  poster_copy: string;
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
  max_support: string;
  interest_or_subsidy: string;
  eligibility: string;
  highlights: string[];
  official_url: string;
  best_for: string;
  stage: string;
}

export interface DashboardData {
  profile: UserProfile | null;
  selected_idea: BusinessIdea | null;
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
    total_revenue: number;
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
