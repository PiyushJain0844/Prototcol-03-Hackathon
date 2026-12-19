import axios from 'axios';
import type {
  BrandAsset,
  BreakEvenResponse,
  BusinessExpense,
  BusinessIdea,
  BusinessMilestone,
  BusinessOrder,
  BusinessPreference,
  DashboardData,
  ExperienceLevel,
  FinanceSimulateResponse,
  GrowthAnalytics,
  GrowthEntry,
  GrowthSummary,
  HealthStatus,
  LanguageCode,
  LaunchPlan,
  LaunchTask,
  MarketingCampaign,
  MentorContext,
  MentorMessage,
  OpportunityCompareResponse,
  OpportunityGenerateResponse,
  OpportunityItem,
  OrderStatus,
  PaymentStatus,
  PricingResponse,
  RoadmapTask,
  SavedFinancialScenario,
  SchemeItem,
  SimulationRecord,
  StartupCostItem,
  StartupCostResponse,
  UserProfile,
} from '@/types';

export function resolveApiBaseUrl(rawEnvUrl?: string, isProd = true): string {
  const trimmed = (rawEnvUrl || '').trim().replace(/\/+$/, '');
  if (trimmed) {
    return trimmed.endsWith('/api') ? trimmed : `${trimmed}/api`;
  }
  if (isProd) {
    console.warn(
      'VITE_API_BASE_URL is not configured for production. Falling back to relative /api path.'
    );
    return '/api';
  }
  return 'http://127.0.0.1:8000/api';
}

const configuredApiUrl = (import.meta.env.VITE_API_BASE_URL as string | undefined) || '';
const baseURL = import.meta.env.PROD
  ? configuredApiUrl.trim()
    ? configuredApiUrl.trim().replace(/\/+$/, '').endsWith('/api')
      ? configuredApiUrl.trim().replace(/\/+$/, '')
      : `${configuredApiUrl.trim().replace(/\/+$/, '')}/api`
    : '/api'
  : resolveApiBaseUrl(configuredApiUrl, false);

export const apiClient = axios.create({
  baseURL,
  timeout: 22000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const api = {
  health: async (): Promise<HealthStatus> => {
    const { data } = await apiClient.get<HealthStatus>('/health');
    return data;
  },

  getProfile: async (): Promise<UserProfile | null> => {
    const { data } = await apiClient.get<UserProfile | null>('/profile');
    return data;
  },

  saveProfile: async (payload: {
    name: string;
    skills: string[];
    interests: string[];
    budget: number;
    location: string;
    preferred_language: LanguageCode;
    business_preferences: Record<string, string | boolean | number>;
    active_business_title?: string | null;
  }): Promise<UserProfile> => {
    const { data } = await apiClient.post<UserProfile>('/profile', payload);
    return data;
  },

  getDashboard: async (): Promise<DashboardData> => {
    const { data } = await apiClient.get<DashboardData>('/dashboard');
    return data;
  },

  listIdeas: async (): Promise<BusinessIdea[]> => {
    const { data } = await apiClient.get<BusinessIdea[]>('/ideas');
    return data;
  },

  discoverIdeas: async (payload: {
    skills: string[];
    interests: string[];
    budget: number;
    location: string;
    language: LanguageCode;
    work_mode: string;
  }): Promise<BusinessIdea[]> => {
    const { data } = await apiClient.post<BusinessIdea[]>('/ideas/discover', payload);
    return data;
  },

  selectIdea: async (ideaId: number): Promise<BusinessIdea> => {
    const { data } = await apiClient.post<BusinessIdea>(`/ideas/${ideaId}/select`);
    return data;
  },

  getSimulations: async (): Promise<SimulationRecord[]> => {
    const { data } = await apiClient.get<SimulationRecord[]>('/simulator/history');
    return data;
  },

  evaluateSimulation: async (payload: {
    business_name: string;
    initial_investment: number;
    monthly_fixed_cost: number;
    unit_cost: number;
    selling_price: number;
    expected_monthly_units: number;
    language: LanguageCode;
  }): Promise<SimulationRecord> => {
    const { data } = await apiClient.post<SimulationRecord>('/simulator/evaluate', payload);
    return data;
  },

  getRoadmap: async (): Promise<RoadmapTask[]> => {
    const { data } = await apiClient.get<RoadmapTask[]>('/roadmap');
    return data;
  },

  createTask: async (payload: {
    phase: string;
    week_label: string;
    title: string;
    description: string;
    priority: 'low' | 'medium' | 'high';
    status?: 'todo' | 'in_progress' | 'done';
  }): Promise<RoadmapTask> => {
    const { data } = await apiClient.post<RoadmapTask>('/roadmap', payload);
    return data;
  },

  updateTask: async (
    taskId: number,
    payload: Partial<Pick<RoadmapTask, 'status' | 'title' | 'description' | 'priority'>>
  ): Promise<RoadmapTask> => {
    const { data } = await apiClient.patch<RoadmapTask>(`/roadmap/${taskId}`, payload);
    return data;
  },

  deleteTask: async (taskId: number): Promise<void> => {
    await apiClient.delete(`/roadmap/${taskId}`);
  },

  listBrands: async (): Promise<BrandAsset[]> => {
    const { data } = await apiClient.get<BrandAsset[]>('/brand');
    return data;
  },

  generateBrand: async (payload: {
    business_category?: string;
    business_description?: string;
    business_concept?: string;
    target_audience: string;
    brand_personality?: string;
    tone?: string;
    preferred_language?: LanguageCode;
    language?: LanguageCode;
  }): Promise<BrandAsset> => {
    const { data } = await apiClient.post<BrandAsset>('/brand/generate', payload);
    return data;
  },

  listCampaigns: async (): Promise<MarketingCampaign[]> => {
    const { data } = await apiClient.get<MarketingCampaign[]>('/marketing/history');
    return data;
  },

  generateCampaign: async (payload: {
    brand_name: string;
    business_category?: string;
    product_service: string;
    audience: string;
    content_type?: string;
    platform?: string;
    channel?: string;
    tone?: 'Friendly' | 'Professional' | 'Promotional';
    content_length?: 'Short' | 'Medium' | 'Detailed';
    goal: string;
    language: LanguageCode;
  }): Promise<MarketingCampaign> => {
    const { data } = await apiClient.post<MarketingCampaign>('/marketing/generate', payload);
    return data;
  },

  updateCampaign: async (
    id: number,
    payload: Partial<Pick<MarketingCampaign, 'headline' | 'caption' | 'cta' | 'poster_copy' | 'hashtags'>>
  ): Promise<MarketingCampaign> => {
    const { data } = await apiClient.patch<MarketingCampaign>(`/marketing/${id}`, payload);
    return data;
  },

  deleteCampaign: async (id: number): Promise<void> => {
    await apiClient.delete(`/marketing/${id}`);
  },

  generateLaunchPlan: async (payload: {
    business_name: string;
    business_category: string;
    business_description?: string;
    target_audience: string;
    budget: number;
    language: LanguageCode;
  }): Promise<LaunchPlan> => {
    const { data } = await apiClient.post<LaunchPlan>('/roadmap/generate', payload);
    return data;
  },

  listLaunchPlans: async (): Promise<LaunchPlan[]> => {
    const { data } = await apiClient.get<LaunchPlan[]>('/roadmap/plans');
    return data;
  },

  getLaunchPlan: async (id: number): Promise<LaunchPlan> => {
    const { data } = await apiClient.get<LaunchPlan>(`/roadmap/${id}`);
    return data;
  },

  updateLaunchTask: async (
    taskId: number,
    payload: Partial<Pick<LaunchTask, 'status' | 'priority' | 'task_title' | 'description' | 'practical_instructions'>>
  ): Promise<LaunchTask> => {
    const { data } = await apiClient.patch<LaunchTask>(`/roadmap/tasks/${taskId}`, payload);
    return data;
  },

  getMentorHistory: async (): Promise<MentorMessage[]> => {
    const { data } = await apiClient.get<MentorMessage[]>('/mentor/history');
    return data;
  },

  sendMentorMessage: async (payload: {
    message: string;
    language: LanguageCode;
    topic?: string;
  }): Promise<MentorMessage> => {
    const { data } = await apiClient.post<MentorMessage>('/mentor/chat', payload);
    return data;
  },

  clearMentorHistory: async (): Promise<void> => {
    await apiClient.delete('/mentor/history');
  },

  getGrowth: async (): Promise<GrowthEntry[]> => {
    const { data } = await apiClient.get<GrowthEntry[]>('/growth');
    return data;
  },

  addGrowthEntry: async (payload: {
    month_label: string;
    revenue: number;
    expenses: number;
    orders: number;
    customers: number;
    notes: string;
  }): Promise<GrowthEntry> => {
    const { data } = await apiClient.post<GrowthEntry>('/growth', payload);
    return data;
  },

  getSchemes: async (params?: {
    category?: string;
    stage?: string;
    q?: string;
  }): Promise<SchemeItem[]> => {
    const { data } = await apiClient.get<SchemeItem[]>('/schemes', { params });
    return data;
  },

  generateOpportunities: async (payload: {
    skills: string[];
    experience_level: ExperienceLevel;
    interests: string[];
    budget: number;
    location: string;
    preferred_language: LanguageCode;
    working_hours: string;
    business_preference: BusinessPreference;
  }): Promise<OpportunityGenerateResponse> => {
    const { data } = await apiClient.post<OpportunityGenerateResponse>(
      '/opportunities/generate',
      payload
    );
    return data;
  },

  listOpportunities: async (savedOnly = false): Promise<OpportunityItem[]> => {
    const { data } = await apiClient.get<OpportunityItem[]>('/opportunities', {
      params: savedOnly ? { saved_only: true } : undefined,
    });
    return data;
  },

  getOpportunity: async (id: number): Promise<OpportunityItem> => {
    const { data } = await apiClient.get<OpportunityItem>(`/opportunities/${id}`);
    return data;
  },

  toggleSaveOpportunity: async (id: number, is_saved: boolean): Promise<OpportunityItem> => {
    const { data } = await apiClient.patch<OpportunityItem>(`/opportunities/${id}/save`, {
      is_saved,
    });
    return data;
  },

  deleteOpportunity: async (id: number): Promise<void> => {
    await apiClient.delete(`/opportunities/${id}`);
  },

  compareOpportunities: async (
    opportunity_ids: number[],
    language: LanguageCode
  ): Promise<OpportunityCompareResponse> => {
    const { data } = await apiClient.post<OpportunityCompareResponse>(
      '/opportunities/compare',
      { opportunity_ids, language }
    );
    return data;
  },

  calculateStartupCost: async (payload: {
    business_name: string;
    items: StartupCostItem[];
    save_scenario?: boolean;
  }): Promise<StartupCostResponse> => {
    const { data } = await apiClient.post<StartupCostResponse>(
      '/finance/startup-cost',
      payload
    );
    return data;
  },

  calculatePricing: async (payload: {
    business_name: string;
    raw_material_cost: number;
    labour_cost: number;
    packaging_cost: number;
    transportation_cost: number;
    other_expenses: number;
    batch_size: number;
    desired_margin_pct: number;
    save_scenario?: boolean;
  }): Promise<PricingResponse> => {
    const { data } = await apiClient.post<PricingResponse>('/finance/pricing', payload);
    return data;
  },

  calculateBreakEven: async (payload: {
    business_name: string;
    startup_investment: number;
    monthly_fixed_costs: number;
    selling_price: number;
    variable_cost_per_unit: number;
    expected_monthly_units: number;
    save_scenario?: boolean;
  }): Promise<BreakEvenResponse> => {
    const { data } = await apiClient.post<BreakEvenResponse>(
      '/finance/break-even',
      payload
    );
    return data;
  },

  simulateFinance: async (payload: {
    business_name: string;
    startup_investment: number;
    expected_orders: number;
    selling_price: number;
    production_cost_per_unit: number;
    monthly_operating_expenses: number;
    save_scenario?: boolean;
  }): Promise<FinanceSimulateResponse> => {
    const { data } = await apiClient.post<FinanceSimulateResponse>(
      '/finance/simulate',
      payload
    );
    return data;
  },

  listFinancialScenarios: async (
    scenarioType?: string
  ): Promise<SavedFinancialScenario[]> => {
    const { data } = await apiClient.get<SavedFinancialScenario[]>('/finance/scenarios', {
      params: scenarioType ? { scenario_type: scenarioType } : undefined,
    });
    return data;
  },

  deleteFinancialScenario: async (id: number): Promise<void> => {
    await apiClient.delete(`/finance/scenarios/${id}`);
  },

  getMentorContext: async (language: LanguageCode): Promise<MentorContext> => {
    const { data } = await apiClient.get<MentorContext>('/mentor/context', {
      params: { language },
    });
    return data;
  },

  listOrders: async (status?: string): Promise<BusinessOrder[]> => {
    const { data } = await apiClient.get<BusinessOrder[]>('/growth/orders', {
      params: status && status !== 'all' ? { status } : undefined,
    });
    return data;
  },

  createOrder: async (payload: {
    customer_name: string;
    customer_contact?: string;
    product_name: string;
    quantity: number;
    unit_price: number;
    order_status?: OrderStatus;
    payment_status?: PaymentStatus;
    notes?: string;
    order_date?: string;
  }): Promise<BusinessOrder> => {
    const { data } = await apiClient.post<BusinessOrder>('/growth/orders', payload);
    return data;
  },

  updateOrder: async (
    orderId: number,
    payload: { order_status?: OrderStatus; payment_status?: PaymentStatus; notes?: string }
  ): Promise<BusinessOrder> => {
    const { data } = await apiClient.patch<BusinessOrder>(`/growth/orders/${orderId}`, payload);
    return data;
  },

  deleteOrder: async (orderId: number): Promise<void> => {
    await apiClient.delete(`/growth/orders/${orderId}`);
  },

  listExpenses: async (): Promise<BusinessExpense[]> => {
    const { data } = await apiClient.get<BusinessExpense[]>('/growth/expenses');
    return data;
  },

  createExpense: async (payload: {
    category: string;
    description: string;
    amount: number;
    expense_date?: string;
    notes?: string;
  }): Promise<BusinessExpense> => {
    const { data } = await apiClient.post<BusinessExpense>('/growth/expenses', payload);
    return data;
  },

  deleteExpense: async (expenseId: number): Promise<void> => {
    await apiClient.delete(`/growth/expenses/${expenseId}`);
  },

  listMilestones: async (): Promise<BusinessMilestone[]> => {
    const { data } = await apiClient.get<BusinessMilestone[]>('/growth/milestones');
    return data;
  },

  createMilestone: async (payload: {
    title: string;
    category?: string;
    milestone_date?: string;
    notes?: string;
  }): Promise<BusinessMilestone> => {
    const { data } = await apiClient.post<BusinessMilestone>('/growth/milestones', payload);
    return data;
  },

  getGrowthSummary: async (): Promise<GrowthSummary> => {
    const { data } = await apiClient.get<GrowthSummary>('/growth/summary');
    return data;
  },

  getGrowthAnalytics: async (): Promise<GrowthAnalytics> => {
    const { data } = await apiClient.get<GrowthAnalytics>('/growth/analytics');
    return data;
  },
};
