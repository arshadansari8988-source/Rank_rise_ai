import { supabase } from '../config/supabase.js';
import jwt from 'jsonwebtoken';

const isProduction = () => process.env.NODE_ENV === 'production';

const getJwtSecret = () => {
  if (process.env.JWT_SECRET) return process.env.JWT_SECRET;
  if (!isProduction()) return 'rankrise_dev_jwt_secret_key_2025';
  return null;
};

export const DEMO_USER = {
  id: 'demo-user-id',
  email: 'guest@rankrise.ai',
  user_metadata: { name: 'Guest User', full_name: 'Guest User' },
};

export const protect = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Not authorized, no token provided' });
  }

  const token = authHeader.split(' ')[1];
  if (!token) {
    return res.status(401).json({ message: 'Not authorized, no token provided' });
  }

  // 1. Demo bypass is strictly limited to non-production environments
  if (!isProduction() && (token === 'demo-token' || token.startsWith('demo-'))) {
    req.user = DEMO_USER;
    return next();
  }

  // 2. Verify with Supabase Auth
  if (supabase) {
    try {
      const { data, error } = await supabase.auth.getUser(token);
      if (!error && data?.user) {
        req.user = data.user;
        return next();
      }
    } catch {
      // Fall through to signed JWT verification
    }
  }

  // 3. Verify locally signed JWT with JWT_SECRET (no unverified decode fallback)
  const secret = getJwtSecret();
  if (secret) {
    try {
      const decoded = jwt.verify(token, secret);
      if (decoded?.id) {
        req.user = {
          id: decoded.id,
          email: decoded.email,
          user_metadata: { name: decoded.name, full_name: decoded.name },
        };
        return next();
      }
    } catch {
      // Token invalid or expired
    }
  }

  return res.status(401).json({ message: 'Not authorized, token failed' });
};
