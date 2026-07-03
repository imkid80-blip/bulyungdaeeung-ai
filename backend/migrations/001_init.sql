-- Design Ref: docs/02-design/features/bulyungdaeeung.design.md #3.3 Database Schema
-- Run this in the Supabase SQL Editor (dashboard > SQL) to provision the 4 tables.
-- Note: visit_history.interval_days was added on top of the original design to
-- support the interval x time-slot heatmap (Design #4.1 GET /api/optimization/heatmap).

CREATE TABLE IF NOT EXISTS households (
  id TEXT PRIMARY KEY,
  age_group TEXT NOT NULL,
  housing_type TEXT NOT NULL,
  member_count INTEGER NOT NULL,
  floor INTEGER NOT NULL,
  region_type TEXT NOT NULL,
  visit_day TEXT NOT NULL,
  visit_time_slot TEXT NOT NULL,
  prior_contact_history INTEGER NOT NULL DEFAULT 0,
  actual_result_label TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS predictions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  household_id TEXT NOT NULL REFERENCES households(id) ON DELETE CASCADE,
  predicted_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  prob_response NUMERIC(5,4) NOT NULL,
  prob_refuse NUMERIC(5,4) NOT NULL,
  prob_absent NUMERIC(5,4) NOT NULL,
  prob_unreachable NUMERIC(5,4) NOT NULL,
  top3_features JSONB NOT NULL,
  recommended_script TEXT
);

CREATE TABLE IF NOT EXISTS visit_history (
  id TEXT PRIMARY KEY,
  household_id TEXT NOT NULL REFERENCES households(id) ON DELETE CASCADE,
  visit_sequence INTEGER NOT NULL CHECK (visit_sequence BETWEEN 1 AND 7),
  visit_datetime TIMESTAMP WITH TIME ZONE NOT NULL,
  time_slot TEXT NOT NULL,
  interval_days INTEGER NOT NULL DEFAULT 7,
  result TEXT NOT NULL,
  duration_minutes INTEGER NOT NULL,
  cost NUMERIC(10,2) NOT NULL
);

CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'admin',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_predictions_household_id ON predictions(household_id);
CREATE INDEX IF NOT EXISTS idx_visit_history_household_id ON visit_history(household_id);
