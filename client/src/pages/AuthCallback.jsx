import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { supabase } from '../config/supabaseClient';
import { loginSuccess } from '../redux/authSlice';
import { Loader2, AlertCircle } from 'lucide-react';
import api from '../utils/api';

const AuthCallback = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [statusMessage, setStatusMessage] = useState('Authenticating with Google...');
  const [errorMessage, setErrorMessage] = useState('');
  const processedRef = useRef(false);

  useEffect(() => {
    let isMounted = true;

    // 1. Check for errors returned in query params or hash
    const searchParams = new URLSearchParams(window.location.search);
    const hashParams = new URLSearchParams(window.location.hash.replace('#', '?'));
    const oauthError = searchParams.get('error_description') || 
                       hashParams.get('error_description') || 
                       searchParams.get('error') || 
                       hashParams.get('error');

    if (oauthError) {
      console.error('Google OAuth error from redirect:', oauthError);
      setErrorMessage(oauthError);
      setTimeout(() => {
        navigate(`/login?error=${encodeURIComponent(oauthError)}`, { replace: true });
      }, 2500);
      return;
    }

    const processSession = async (session) => {
      if (processedRef.current || !session) return;
      processedRef.current = true;
      setStatusMessage('Setting up your profile...');

      try {
        // Sync user with backend API
        const { data } = await api.post('/api/auth/google', { 
          accessToken: session.access_token 
        });

        const userData = {
          id: data._id || session.user.id,
          name: data.name || session.user.user_metadata?.full_name || session.user.user_metadata?.name || session.user.email?.split('@')[0],
          email: data.email || session.user.email,
          selectedExam: data.selectedExam || null,
          isNewUser: data.isNewUser
        };

        dispatch(loginSuccess({ user: userData, token: data.token || session.access_token }));

        if (userData.isNewUser || !userData.selectedExam) {
          navigate('/exam-catalog', { replace: true });
        } else {
          navigate('/dashboard', { replace: true });
        }
      } catch (backendErr) {
        const msg =
          backendErr.response?.data?.message ||
          backendErr.message ||
          'Failed to verify Google session with server.';
        console.error('Backend Google sync failed:', msg);
        if (isMounted) {
          setErrorMessage(msg);
          setTimeout(() => {
            navigate(`/login?error=${encodeURIComponent(msg)}`, { replace: true });
          }, 2000);
        }
      }
    };

    const initAuth = async () => {
      try {
        if (!supabase) {
          throw new Error('Authentication client is not configured.');
        }
        // 2. Check for PKCE authorization code in URL query string
        const code = searchParams.get('code');
        if (code) {
          setStatusMessage('Verifying credentials...');
          const { data: exchangeData, error: exchangeErr } = await supabase.auth.exchangeCodeForSession(code);
          if (exchangeErr) {
            console.warn('PKCE exchange error:', exchangeErr.message);
          } else if (exchangeData?.session) {
            await processSession(exchangeData.session);
            return;
          }
        }

        // 3. Check existing active session
        const { data: { session }, error } = await supabase.auth.getSession();
        if (error) throw error;

        if (session) {
          await processSession(session);
          return;
        }

        // 4. Fallback timeout if session takes a moment
        setTimeout(async () => {
          if (!processedRef.current && isMounted) {
            const { data: { session: retrySession } } = await supabase.auth.getSession();
            if (retrySession) {
              await processSession(retrySession);
            } else {
              setErrorMessage('Authentication timed out. Redirecting to login...');
              setTimeout(() => navigate('/login?error=Authentication+timeout', { replace: true }), 1500);
            }
          }
        }, 3000);
      } catch (err) {
        console.error('Error during auth callback:', err);
        setErrorMessage(err.message || 'Authentication failed');
        setTimeout(() => {
          navigate(`/login?error=${encodeURIComponent(err.message || 'Authentication failed')}`, { replace: true });
        }, 2000);
      }
    };

    if (!supabase) {
      setErrorMessage('Authentication client is not configured.');
      setTimeout(() => navigate('/login?error=Authentication+not+configured', { replace: true }), 1500);
      return;
    }

    // 5. Listen for auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if ((event === 'SIGNED_IN' || event === 'INITIAL_SESSION') && session && isMounted) {
        await processSession(session);
      }
    });

    initAuth();

    return () => {
      isMounted = false;
      subscription?.unsubscribe();
    };
  }, [dispatch, navigate]);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center p-6 text-center">
      {errorMessage ? (
        <div className="flex flex-col items-center max-w-sm">
          <div className="w-12 h-12 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center mb-4 text-red-600 dark:text-red-400">
            <AlertCircle className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-bold text-slate-800 dark:text-white mb-2">Authentication Failed</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">{errorMessage}</p>
        </div>
      ) : (
        <div className="flex flex-col items-center">
          <Loader2 className="w-10 h-10 text-primary animate-spin mb-4" />
          <h2 className="text-lg font-semibold text-slate-800 dark:text-white mb-1">RankRise AI</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">{statusMessage}</p>
        </div>
      )}
    </div>
  );
};

export default AuthCallback;
