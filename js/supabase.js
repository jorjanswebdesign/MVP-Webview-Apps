import { createClient } from '@supabase/supabase-js'
// Keys come from .env locally and from Vercel env vars in production.
// Use the anon (or publishable) key only. NEVER the service_role / secret key.
const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_ANON_KEY
export const supabase = url && key ? createClient(url, key) : null
