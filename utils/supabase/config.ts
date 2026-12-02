export function getSupabaseConfig() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseKey =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY

  if (!supabaseUrl || !supabaseKey) {
    throw new Error(
      'Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY / NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY environment variables.'
    )
  }

  return { supabaseUrl, supabaseKey }
}

class UnsupportedServerWebSocket {
  static CONNECTING = 0
  static OPEN = 1
  static CLOSING = 2
  static CLOSED = 3

  readyState = UnsupportedServerWebSocket.CLOSED
  onopen = null
  onerror = null
  onclose = null
  onmessage = null

  constructor() {
    throw new Error('Supabase Realtime WebSockets are unavailable on Node < 22 without ws.')
  }

  send() {}
  close() {}
  addEventListener() {}
  removeEventListener() {}
}

export function getServerRealtimeOptions() {
  if (typeof globalThis.WebSocket !== 'undefined') {
    return undefined
  }
  return {
    transport: UnsupportedServerWebSocket as unknown as typeof WebSocket,
  }
}
