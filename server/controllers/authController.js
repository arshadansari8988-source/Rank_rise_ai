import { supabase } from '../config/supabase.js';
import { sendWelcomeEmail } from '../utils/emailService.js';
import { getOrCreateStats } from './statsController.js';

const isProduction = () => process.env.NODE_ENV === 'production';

const isNetworkError = (err) => {
  const msg = (err?.message || '').toLowerCase();
  return (
    msg.includes('fetch') ||
    msg.includes('network') ||
    msg.includes('enotfound') ||
    msg.includes('econnrefused') ||
    msg.includes('timeout')
  );
};

export const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required' });
    }

    if (!supabase) {
      return res.status(503).json({ message: 'Authentication service is not configured.' });
    }

    let data;
    let error;
    try {
      const result = await supabase.auth.signUp({
        email,
        password,
        options: { data: { name } },
      });
      data = result.data;
      error = result.error;
    } catch (err) {
      console.error('Supabase registration request failed:', err.message);
      return res.status(503).json({
        message: 'Authentication service is temporarily unavailable. Please try again later.',
      });
    }

    if (error) {
      if (isNetworkError(error)) {
        return res.status(503).json({
          message: 'Authentication service is temporarily unavailable. Please try again later.',
        });
      }
      return res.status(400).json({ message: error.message });
    }

    if (!data?.user) {
      return res.status(400).json({ message: 'Registration failed. Please try again.' });
    }

    // Attempt admin auto-confirm in case email confirmations are enabled
    try {
      await supabase.auth.admin.updateUserById(data.user.id, { email_confirm: true });
    } catch {
      // Non-blocking; relies on service_role key
    }

    // Initialize user_stats row
    try {
      await supabase.from('user_stats').upsert(
        {
          user_id: data.user.id,
          xp: 0,
          level: 1,
          current_streak: 1,
          best_streak: 1,
          total_tests: 0,
          average_score: 0,
          selected_exam: null,
          last_active_date: new Date().toISOString().split('T')[0],
        },
        { onConflict: 'user_id' }
      );
    } catch {
      // Non-blocking
    }

    let token = data.session?.access_token;
    if (!token) {
      try {
        const { data: signInData } = await supabase.auth.signInWithPassword({ email, password });
        token = signInData?.session?.access_token;
      } catch {
        // Fall through to confirmation notice
      }
    }

    if (!token) {
      return res.status(201).json({
        needsConfirmation: true,
        message: 'Account created! Please check your email to confirm your account, then log in.',
      });
    }

    res.status(201).json({
      _id: data.user.id,
      name: data.user.user_metadata?.name || name,
      email: data.user.email,
      token,
      selectedExam: null,
      isNewUser: true,
    });

    try {
      sendWelcomeEmail(data.user.email, data.user.user_metadata?.name || name);
    } catch {
      // Non-blocking
    }
  } catch (error) {
    console.error('Registration error:', error.message);
    res.status(500).json({ message: 'Server error during registration' });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    // Demo logins are strictly disabled in production
    if (
      !isProduction() &&
      (email === 'guest@rankrise.ai' || email === 'demo@rankrise.ai' || email === 'scholar@gmail.com')
    ) {
      return res.json({
        _id: 'demo-user-id',
        name: 'Guest User',
        email,
        token: 'demo-token',
        selectedExam: 'jee',
        isNewUser: false,
      });
    }

    if (!supabase) {
      return res.status(503).json({ message: 'Authentication service is not configured.' });
    }

    let data;
    let error;
    try {
      const result = await supabase.auth.signInWithPassword({ email, password });
      data = result.data;
      error = result.error;

      // Auto-confirm unconfirmed accounts if service_role admin API is available
      if (error && error.message?.toLowerCase().includes('email not confirmed')) {
        try {
          const { data: listData } = await supabase.auth.admin.listUsers();
          const userToConfirm = listData?.users?.find(
            (u) => u.email?.toLowerCase() === email.toLowerCase()
          );
          if (userToConfirm) {
            await supabase.auth.admin.updateUserById(userToConfirm.id, { email_confirm: true });
            const retry = await supabase.auth.signInWithPassword({ email, password });
            data = retry.data;
            error = retry.error;
          }
        } catch {
          // Ignore admin auto-confirm failures
        }
      }
    } catch (err) {
      console.error('Supabase login request failed:', err.message);
      return res.status(503).json({
        message: 'Authentication service is temporarily unavailable. Please try again later.',
      });
    }

    if (error) {
      if (isNetworkError(error)) {
        return res.status(503).json({
          message: 'Authentication service is temporarily unavailable. Please try again later.',
        });
      }
      return res.status(401).json({ message: error.message });
    }

    if (!data?.user || !data?.session?.access_token) {
      return res.status(401).json({ message: 'Invalid login credentials.' });
    }

    let selectedExam = null;
    try {
      const { data: stats } = await supabase
        .from('user_stats')
        .select('selected_exam')
        .eq('user_id', data.user.id)
        .maybeSingle();
      selectedExam = stats?.selected_exam || null;
    } catch {
      // Non-blocking
    }

    res.json({
      _id: data.user.id,
      name: data.user.user_metadata?.name || data.user.email?.split('@')[0],
      email: data.user.email,
      token: data.session.access_token,
      selectedExam,
      isNewUser: !selectedExam,
    });
  } catch (error) {
    console.error('Login error:', error.message);
    res.status(500).json({ message: 'Server error during login' });
  }
};

export const updateExamPreference = async (req, res) => {
  try {
    const userId = req.user?.id;
    const { selectedExam } = req.body;

    if (!userId) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    if (!selectedExam) {
      return res.status(400).json({ message: 'selectedExam is required' });
    }

    if (!isProduction() && userId === 'demo-user-id') {
      const stats = getOrCreateStats(userId);
      stats.selected_exam = selectedExam;
      return res.json({ success: true, selectedExam });
    }

    if (!supabase) {
      return res.status(503).json({ message: 'Database service is not configured.' });
    }

    const { error: statsError } = await supabase
      .from('user_stats')
      .upsert({ user_id: userId, selected_exam: selectedExam }, { onConflict: 'user_id' });

    if (statsError) {
      return res.status(500).json({ message: statsError.message || 'Failed to update exam preference' });
    }

    res.json({ success: true, selectedExam });
  } catch (error) {
    console.error('updateExamPreference error:', error.message);
    res.status(500).json({ message: 'Failed to update exam preference' });
  }
};

export const googleAuth = async (req, res) => {
  try {
    const { idToken, accessToken } = req.body;

    if (!idToken && !accessToken) {
      return res.status(400).json({ message: 'accessToken or idToken is required' });
    }

    if (!supabase) {
      return res.status(503).json({ message: 'Authentication service is not configured.' });
    }

    let user = null;
    let token = null;

    try {
      if (idToken) {
        const authResponse = await supabase.auth.signInWithIdToken({
          provider: 'google',
          token: idToken,
        });
        if (authResponse?.error) {
          return res.status(401).json({ message: authResponse.error.message });
        }
        user = authResponse.data?.user;
        token = authResponse.data?.session?.access_token;
      } else if (accessToken) {
        const authResponse = await supabase.auth.getUser(accessToken);
        if (authResponse?.error) {
          return res.status(401).json({ message: authResponse.error.message });
        }
        user = authResponse.data?.user;
        token = accessToken;
      }
    } catch (err) {
      console.error('Supabase Google auth request failed:', err.message);
      return res.status(503).json({
        message: 'Authentication service is temporarily unavailable. Please try again later.',
      });
    }

    if (!user || !token) {
      return res.status(401).json({ message: 'Unable to authenticate user with Google credentials.' });
    }

    let stats = null;
    try {
      const { data } = await supabase
        .from('user_stats')
        .select('selected_exam')
        .eq('user_id', user.id)
        .maybeSingle();
      stats = data;
    } catch {
      // Non-blocking
    }

    const isNewUser = !stats?.selected_exam;
    const userName =
      user.user_metadata?.full_name ||
      user.user_metadata?.name ||
      user.email?.split('@')[0] ||
      'Student';

    res.json({
      _id: user.id,
      name: userName,
      email: user.email,
      token,
      selectedExam: stats?.selected_exam || null,
      isNewUser,
    });

    if (isNewUser && user.email) {
      try {
        sendWelcomeEmail(user.email, userName);
      } catch {
        // Non-blocking
      }
    }
  } catch (error) {
    console.error('googleAuth error:', error.message);
    res.status(500).json({ message: 'Internal server error during Google authentication' });
  }
};
