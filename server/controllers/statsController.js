import { supabase } from '../config/supabase.js';
import { normalizeExamId } from '../config/examConfig.js';

const isProduction = () => process.env.NODE_ENV === 'production';

// Non-production / demo fallback store
const demoStats = {
  id: 'demo-stats-id',
  user_id: 'demo-user-id',
  xp: 1450,
  level: 3,
  current_streak: 5,
  best_streak: 7,
  total_tests: 8,
  average_score: 82,
  selected_exam: 'jee',
  rank: 12,
  last_active_date: new Date().toISOString().split('T')[0],
};

const demoLeaderboard = [
  { user_id: '1', name: 'Aarav Sharma', xp: 4850, level: 10, current_streak: 18, rank: 1 },
  { user_id: '2', name: 'Priya Patel', xp: 4120, level: 9, current_streak: 14, rank: 2 },
  { user_id: '3', name: 'Rohan Gupta', xp: 3790, level: 8, current_streak: 12, rank: 3 },
  { user_id: '4', name: 'Ananya Verma', xp: 3200, level: 7, current_streak: 9, rank: 4 },
  { user_id: 'demo-user-id', name: 'Guest User (You)', xp: 1450, level: 3, current_streak: 5, rank: 12 },
];

const demoHistory = [
  {
    id: 't1',
    exam: 'JEE Main',
    subject: 'Physics',
    score: 18,
    total: 20,
    accuracy: 90,
    time_taken: '14m 20s',
    created_at: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    id: 't2',
    exam: 'JEE Main',
    subject: 'Mathematics',
    score: 16,
    total: 20,
    accuracy: 80,
    time_taken: '18m 45s',
    created_at: new Date(Date.now() - 172800000).toISOString(),
  },
  {
    id: 't3',
    exam: 'JEE Main',
    subject: 'Chemistry',
    score: 15,
    total: 20,
    accuracy: 75,
    time_taken: '12m 10s',
    created_at: new Date(Date.now() - 259200000).toISOString(),
  },
];

const demoActivities = [
  {
    id: 'a1',
    activity_type: 'test',
    description: 'Completed Physics Mock Test with 90% accuracy',
    xp_earned: 180,
    created_at: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    id: 'a2',
    activity_type: 'streak',
    description: 'Maintained 5-day study streak!',
    xp_earned: 50,
    created_at: new Date(Date.now() - 172800000).toISOString(),
  },
  {
    id: 'a3',
    activity_type: 'chat',
    description: 'Consulted AI Mentor on Thermodynamics',
    xp_earned: 25,
    created_at: new Date(Date.now() - 259200000).toISOString(),
  },
];

const userStatsStore = new Map();

export const getOrCreateStats = (userId) => {
  if (!userId || userId === 'demo-user-id') return demoStats;
  if (!userStatsStore.has(userId)) {
    userStatsStore.set(userId, {
      id: `stats_${userId}`,
      user_id: userId,
      xp: 0,
      level: 1,
      current_streak: 1,
      best_streak: 1,
      total_tests: 0,
      average_score: 0,
      selected_exam: null,
      rank: 0,
      last_active_date: new Date().toISOString().split('T')[0],
    });
  }
  return userStatsStore.get(userId);
};

export const getDemoStats = () => demoStats;

// Strict timeout wrapper in non-production to keep dev responsive when DB is offline
const safeDbCall = async (queryPromise, timeoutMs = 600) => {
  try {
    const timeout = new Promise((_, reject) =>
      setTimeout(() => reject(new Error('Supabase request timeout')), timeoutMs)
    );
    return await Promise.race([queryPromise, timeout]);
  } catch (err) {
    return { data: null, error: err };
  }
};

export const getUserStats = async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    if (!isProduction() && userId === 'demo-user-id') {
      return res.json(demoStats);
    }

    if (isProduction()) {
      if (!supabase) {
        return res.status(503).json({ message: 'Database service unavailable' });
      }

      let { data: stats, error } = await supabase
        .from('user_stats')
        .select('*')
        .eq('user_id', userId)
        .maybeSingle();

      if (error) {
        return res.status(500).json({ message: 'Failed to load user stats' });
      }

      if (!stats) {
        const { data: created, error: insertError } = await supabase
          .from('user_stats')
          .insert([
            {
              user_id: userId,
              xp: 0,
              level: 1,
              current_streak: 1,
              best_streak: 1,
              total_tests: 0,
              average_score: 0,
              selected_exam: null,
              last_active_date: new Date().toISOString().split('T')[0],
            },
          ])
          .select()
          .single();

        if (insertError) {
          return res.status(500).json({ message: 'Failed to initialize user stats' });
        }
        stats = created;
      }

      let rank = 0;
      try {
        const { data: rankData } = await supabase
          .from('leaderboard')
          .select('rank')
          .eq('user_id', userId)
          .maybeSingle();
        if (rankData?.rank) rank = rankData.rank;
      } catch {
        // Non-blocking rank lookup
      }

      return res.json({ ...stats, rank });
    }

    // Non-production path
    const fallbackStats = getOrCreateStats(userId);
    if (supabase) {
      const { data: stats } = await safeDbCall(
        supabase.from('user_stats').select('*').eq('user_id', userId).maybeSingle(),
        600
      );
      if (stats) {
        return res.json({ ...fallbackStats, ...stats, rank: stats.rank || fallbackStats.rank || 0 });
      }
    }

    return res.json(fallbackStats);
  } catch (error) {
    console.error('getUserStats error:', error.message);
    if (isProduction()) {
      return res.status(500).json({ message: 'Failed to retrieve stats' });
    }
    return res.json(getOrCreateStats(req.user?.id));
  }
};

export const updateXP = async (userId, xpToAdd, activityType, description) => {
  try {
    if (!userId) return { success: false, error: 'Missing userId' };

    if (!isProduction() && userId === 'demo-user-id') {
      demoStats.xp = (demoStats.xp || 0) + xpToAdd;
      const oldLevel = demoStats.level || 1;
      demoStats.level = Math.floor(demoStats.xp / 500) + 1;
      demoActivities.unshift({
        id: `act_${Date.now()}`,
        activity_type: activityType,
        description,
        xp_earned: xpToAdd,
        created_at: new Date().toISOString(),
      });
      return { success: true, levelUp: demoStats.level > oldLevel };
    }

    if (isProduction()) {
      if (!supabase) return { success: false, error: 'Supabase not configured' };

      const { data: stats, error: readErr } = await supabase
        .from('user_stats')
        .select('*')
        .eq('user_id', userId)
        .maybeSingle();

      if (readErr) throw readErr;

      const currentXP = stats?.xp || 0;
      const currentLevel = stats?.level || 1;
      const newXP = currentXP + xpToAdd;
      const newLevel = Math.floor(newXP / 500) + 1;
      const today = new Date().toISOString().split('T')[0];

      let newStreak = stats?.current_streak || 1;
      if (stats?.last_active_date) {
        const lastDate = new Date(stats.last_active_date);
        const todayDate = new Date(today);
        const diffDays = Math.round((todayDate - lastDate) / (1000 * 60 * 60 * 24));
        if (diffDays === 1) newStreak += 1;
        else if (diffDays > 1) newStreak = 1;
      }
      const bestStreak = Math.max(newStreak, stats?.best_streak || 1);

      const { error: upsertErr } = await supabase.from('user_stats').upsert(
        {
          user_id: userId,
          xp: newXP,
          level: newLevel,
          current_streak: newStreak,
          best_streak: bestStreak,
          last_active_date: today,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'user_id' }
      );
      if (upsertErr) throw upsertErr;

      const { error: actErr } = await supabase.from('activity_log').insert([
        {
          user_id: userId,
          activity_type: activityType,
          description,
          xp_earned: xpToAdd,
        },
      ]);
      if (actErr) throw actErr;

      return { success: true, levelUp: newLevel > currentLevel };
    }

    // Non-production real-user fallback
    const stats = getOrCreateStats(userId);
    stats.xp = (stats.xp || 0) + xpToAdd;
    const oldLevel = stats.level || 1;
    stats.level = Math.floor(stats.xp / 500) + 1;

    if (supabase) {
      safeDbCall(
        supabase.from('user_stats').upsert(
          {
            user_id: userId,
            xp: stats.xp,
            level: stats.level,
            last_active_date: new Date().toISOString().split('T')[0],
          },
          { onConflict: 'user_id' }
        ),
        800
      ).catch(() => {});
    }

    return { success: true, levelUp: stats.level > oldLevel };
  } catch (error) {
    console.warn('Error updating XP:', error.message);
    return { success: false, error: error.message };
  }
};

export const recordTestResult = async (userId, testRecord) => {
  try {
    if (!userId) return;

    if (!isProduction() && userId === 'demo-user-id') {
      demoStats.total_tests = (demoStats.total_tests || 0) + 1;
      demoStats.average_score = Math.round(
        ((demoStats.average_score || 0) * (demoStats.total_tests - 1) + testRecord.accuracy) /
          demoStats.total_tests
      );
      demoHistory.unshift(testRecord);
      return;
    }

    if (isProduction()) {
      if (!supabase) throw new Error('Supabase not configured');

      const { error: insertErr } = await supabase.from('test_results').insert([
        {
          user_id: userId,
          exam: normalizeExamId(testRecord.exam || testRecord.examId) || 'general',
          subject: testRecord.subject || 'Mixed',
          test_type: testRecord.test_type || testRecord.testType || 'practice',
          score: testRecord.score,
          total: testRecord.total,
          correct: testRecord.correct ?? 0,
          wrong: testRecord.wrong ?? 0,
          skipped: testRecord.skipped ?? 0,
          accuracy: testRecord.accuracy,
          time_taken: String(testRecord.time_taken ?? ''),
          topic_breakdown: testRecord.topic_breakdown || testRecord.topicBreakdown || [],
        },
      ]);
      if (insertErr) throw insertErr;

      const { data: stats } = await supabase
        .from('user_stats')
        .select('total_tests, average_score')
        .eq('user_id', userId)
        .maybeSingle();

      const newTotal = (stats?.total_tests || 0) + 1;
      const newAvg = stats?.average_score
        ? Math.round(((stats.average_score * (newTotal - 1)) + testRecord.accuracy) / newTotal)
        : testRecord.accuracy;

      await supabase
        .from('user_stats')
        .update({ total_tests: newTotal, average_score: newAvg })
        .eq('user_id', userId);
      return;
    }

    // Non-production
    const stats = getOrCreateStats(userId);
    const newTotal = (stats.total_tests || 0) + 1;
    stats.total_tests = newTotal;
    stats.average_score = Math.round(
      ((stats.average_score || 0) * (newTotal - 1) + testRecord.accuracy) / newTotal
    );

    if (supabase) {
      safeDbCall(
        supabase.from('test_results').insert([
          {
            user_id: userId,
            exam: testRecord.exam || 'General',
            subject: testRecord.subject || 'General',
            score: testRecord.score,
            total: testRecord.total,
            accuracy: testRecord.accuracy,
            time_taken: String(testRecord.time_taken ?? ''),
          },
        ]),
        800
      ).catch(() => {});
    }
  } catch (error) {
    console.warn('recordTestResult error:', error.message);
  }
};

export const getLeaderboard = async (req, res) => {
  try {
    if (isProduction()) {
      if (!supabase) return res.status(503).json({ message: 'Database service unavailable' });

      const { data, error } = await supabase.from('leaderboard_details').select('*').limit(10);
      if (error) {
        return res.status(500).json({ message: 'Failed to fetch leaderboard' });
      }
      return res.json(data || []);
    }

    if (supabase) {
      const { data, error } = await safeDbCall(
        supabase.from('leaderboard_details').select('*').limit(10),
        600
      );
      if (!error && Array.isArray(data) && data.length > 0) {
        return res.json(data);
      }
    }
    return res.json(demoLeaderboard);
  } catch (error) {
    if (isProduction()) {
      return res.status(500).json({ message: 'Failed to fetch leaderboard' });
    }
    return res.json(demoLeaderboard);
  }
};

export const getTestHistory = async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ message: 'Not authorized' });
    const examFilter = normalizeExamId(req.query.exam);

    if (!isProduction() && userId === 'demo-user-id') {
      const list = examFilter
        ? demoHistory.filter((h) => normalizeExamId(h.exam) === examFilter)
        : demoHistory;
      return res.json(list);
    }

    if (isProduction()) {
      if (!supabase) return res.status(503).json({ message: 'Database service unavailable' });

      let query = supabase
        .from('test_results')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(50);

      if (examFilter) query = query.eq('exam', examFilter);

      const { data, error } = await query;

      if (error) {
        return res.status(500).json({ message: 'Failed to fetch test history' });
      }
      return res.json(data || []);
    }

    if (supabase) {
      let query = supabase
        .from('test_results')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(50);

      if (examFilter) query = query.eq('exam', examFilter);

      const { data, error } = await safeDbCall(query, 600);
      if (!error && Array.isArray(data) && data.length > 0) {
        return res.json(data);
      }
    }
    const list = examFilter
      ? demoHistory.filter((h) => normalizeExamId(h.exam) === examFilter)
      : demoHistory;
    return res.json(list);
  } catch (error) {
    if (isProduction()) {
      return res.status(500).json({ message: 'Failed to fetch test history' });
    }
    return res.json(demoHistory);
  }
};

export const getActivityLog = async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ message: 'Not authorized' });

    if (!isProduction() && userId === 'demo-user-id') {
      return res.json(demoActivities);
    }

    if (isProduction()) {
      if (!supabase) return res.status(503).json({ message: 'Database service unavailable' });

      const { data, error } = await supabase
        .from('activity_log')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(10);

      if (error) {
        return res.status(500).json({ message: 'Failed to fetch activity log' });
      }
      return res.json(data || []);
    }

    if (supabase) {
      const { data, error } = await safeDbCall(
        supabase
          .from('activity_log')
          .select('*')
          .eq('user_id', userId)
          .order('created_at', { ascending: false })
          .limit(10),
        600
      );
      if (!error && Array.isArray(data) && data.length > 0) {
        return res.json(data);
      }
    }
    return res.json(demoActivities);
  } catch (error) {
    if (isProduction()) {
      return res.status(500).json({ message: 'Failed to fetch activity log' });
    }
    return res.json(demoActivities);
  }
};
