// Created: 2026-07-02 15:49:27
// Design Ref: docs/02-design/features/bulyungdaeeung.design.md #3.1 Entity Definition
export interface Household {
  id: string;
  age_group: string;
  housing_type: string;
  member_count: number;
  floor: number;
  region_type: string;
  visit_day: string;
  visit_time_slot: string;
  prior_contact_history: number;
  actual_result_label?: string;
}

export interface FeatureImportance {
  feature: string;
  importance: number;
}

export interface PredictionResult {
  household_id: string;
  prob_response: number;
  prob_refuse: number;
  prob_absent: number;
  prob_unreachable: number;
  top3_features: FeatureImportance[];
  recommended_script_key?: string;
  recommended_script?: string;
  // merged household features (list endpoint)
  age_group?: string;
  housing_type?: string;
  member_count?: number;
  floor?: number;
  region_type?: string;
  visit_day?: string;
  visit_time_slot?: string;
  prior_contact_history?: number;
}

export interface PredictionDetail extends PredictionResult {
  household: Household | null;
}

export interface MarginalUtilityPoint {
  visit_sequence: number;
  response_rate: number;
  cumulative_response_rate: number;
  marginal_response_rate: number;
  avg_cost: number;
  marginal_utility_ratio: number;
  sample_count: number;
}

export interface HeatmapCell {
  interval_days: number;
  time_slot: string;
  response_rate: number;
  sample_count: number;
}

export interface BudgetScenario {
  budget_per_household: number;
  recommended_visit_count: number;
  expected_response_rate: number;
  total_expected_cost: number;
}

export interface EarlyStopItem {
  household_id: string;
  prob_response: number;
  prior_contact_history: number;
  age_group: string;
  housing_type: string;
  region_type: string;
  reason: string;
}

export interface ApiErrorBody {
  error: {
    code: string;
    message: string;
    details?: Record<string, unknown>;
  };
}
