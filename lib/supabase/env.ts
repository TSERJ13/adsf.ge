// Public Supabase settings (4andone Music project, ADSF tables are prefixed adsf_).
// Both values are meant to be public: they ship to the browser and access is
// enforced by row-level security. Env vars override them if set.
export const SUPABASE_URL =
  process.env.NEXT_PUBLIC_SUPABASE_URL || "https://qnelhtjjrvmcjvbkzcmx.supabase.co";
export const SUPABASE_ANON_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "sb_publishable_TadUnPuLzSEL8c_r4xF3ew_jTgsLor-";
