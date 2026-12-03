import { createClient } from '@supabase/supabase-js';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Ensure .env is loaded from server/.env as well as root
dotenv.config({ path: path.resolve(__dirname, '../.env') });
dotenv.config();

const isProduction = process.env.NODE_ENV === 'production';
const requiredVars = ['SUPABASE_URL', 'SUPABASE_KEY', 'JWT_SECRET', 'GROQ_API_KEY'];
const missingVars = requiredVars.filter((key) => !process.env[key]);

if (missingVars.length > 0) {
  const msg = `[RankRise Server] Missing required environment variable(s): ${missingVars.join(', ')}`;
  if (isProduction) {
    console.error(`❌ ${msg}`);
    process.exit(1);
  } else {
    console.warn(`⚠️ ${msg}`);
  }
}

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;

export const supabase =
  supabaseUrl && supabaseKey
    ? createClient(supabaseUrl, supabaseKey, {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
        },
      })
    : null;
