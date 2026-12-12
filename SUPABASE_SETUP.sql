-- ============================================================
-- RankRise AI - Supabase Database Schema
-- Run this script in Supabase SQL Editor:
-- Supabase Dashboard -> SQL Editor -> New Query -> Paste -> Run
-- ============================================================

-- 1. USER STATS TABLE
CREATE TABLE IF NOT EXISTS public.user_stats (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE NOT NULL,
  xp INTEGER DEFAULT 0,
  level INTEGER DEFAULT 1,
  current_streak INTEGER DEFAULT 0,
  best_streak INTEGER DEFAULT 0,
  total_tests INTEGER DEFAULT 0,
  average_score INTEGER DEFAULT 0,
  last_active_date DATE,
  selected_exam TEXT DEFAULT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. TEST RESULTS TABLE
CREATE TABLE IF NOT EXISTS public.test_results (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  exam TEXT NOT NULL,
  subject TEXT NOT NULL,
  test_type TEXT DEFAULT 'practice',
  score INTEGER NOT NULL,
  total INTEGER NOT NULL,
  correct INTEGER DEFAULT 0,
  wrong INTEGER DEFAULT 0,
  skipped INTEGER DEFAULT 0,
  accuracy INTEGER NOT NULL,
  time_taken TEXT,
  topic_breakdown JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_test_results_user_created
  ON public.test_results (user_id, created_at DESC);

-- 3. ACTIVITY LOG TABLE
CREATE TABLE IF NOT EXISTS public.activity_log (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  activity_type TEXT NOT NULL,
  description TEXT,
  xp_earned INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_activity_log_user_created
  ON public.activity_log (user_id, created_at DESC);

-- 4. LEADERBOARD VIEW (omits email PII)
CREATE OR REPLACE VIEW public.leaderboard AS
SELECT 
  us.user_id,
  COALESCE(au.raw_user_meta_data->>'name', au.raw_user_meta_data->>'full_name', split_part(au.email, '@', 1)) AS name,
  us.xp,
  us.level,
  us.current_streak,
  RANK() OVER (ORDER BY us.xp DESC) AS rank
FROM public.user_stats us
JOIN auth.users au ON us.user_id = au.id
ORDER BY us.xp DESC;

-- 5. LEADERBOARD DETAILS VIEW (omits email PII)
CREATE OR REPLACE VIEW public.leaderboard_details AS
SELECT 
  us.user_id,
  COALESCE(au.raw_user_meta_data->>'name', au.raw_user_meta_data->>'full_name', split_part(au.email, '@', 1)) AS name,
  us.xp,
  us.level,
  us.current_streak,
  us.selected_exam,
  RANK() OVER (ORDER BY us.xp DESC) AS rank
FROM public.user_stats us
JOIN auth.users au ON us.user_id = au.id
ORDER BY us.xp DESC;

-- 6. ROW LEVEL SECURITY (RLS) POLICIES (idempotent)
ALTER TABLE public.user_stats ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.test_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_log ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow users full access to their own stats" ON public.user_stats;
CREATE POLICY "Allow users full access to their own stats" ON public.user_stats
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Allow users full access to their own test results" ON public.test_results;
CREATE POLICY "Allow users full access to their own test results" ON public.test_results
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Allow users full access to their own activity log" ON public.activity_log;
CREATE POLICY "Allow users full access to their own activity log" ON public.activity_log
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Explicit grants for service_role (server) and leaderboard read access
GRANT ALL ON public.user_stats TO service_role;
GRANT ALL ON public.test_results TO service_role;
GRANT ALL ON public.activity_log TO service_role;
GRANT SELECT ON public.leaderboard TO anon, authenticated, service_role;
GRANT SELECT ON public.leaderboard_details TO anon, authenticated, service_role;
