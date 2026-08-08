const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  console.warn(
    '[Supabase] Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env — the server will start but database calls will fail until you configure them.'
  );
}

// Server-side client uses the SERVICE ROLE key so the backend can bypass
// row level security safely (RLS is enforced instead at the API layer via
// the admin-auth middleware). NEVER expose the service role key to the frontend.
const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false },
});

const STORAGE_BUCKET = process.env.SUPABASE_STORAGE_BUCKET || 'product-images';

module.exports = { supabase, STORAGE_BUCKET };
