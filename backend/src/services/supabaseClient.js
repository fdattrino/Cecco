const { createClient } = require("@supabase/supabase-js");

const env = require("../config/env");

if (!env.supabaseUrl) {
  throw new Error("Missing SUPABASE_URL environment variable.");
}

if (!env.supabaseServiceRoleKey) {
  throw new Error("Missing SUPABASE_SERVICE_ROLE_KEY environment variable.");
}

const supabase = createClient(
  env.supabaseUrl,
  env.supabaseServiceRoleKey,
  {
    auth: {
      persistSession: false,
      autoRefreshToken: false
    }
  }
);

module.exports = supabase;
