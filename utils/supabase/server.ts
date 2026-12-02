import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { getServerRealtimeOptions, getSupabaseConfig } from './config'

export async function createClient() {
  const { supabaseUrl, supabaseKey } = getSupabaseConfig()
  const cookieStore = await cookies()
  const realtime = getServerRealtimeOptions()

  return createServerClient(supabaseUrl, supabaseKey, {
    ...(realtime ? { realtime } : {}),
    cookies: {
      getAll() {
        return cookieStore.getAll()
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          )
        } catch {
          // Called from a Server Component; session refresh is handled by proxy middleware.
        }
      },
    },
  })
}
