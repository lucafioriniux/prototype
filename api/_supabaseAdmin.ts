import { createClient, type SupabaseClient } from '@supabase/supabase-js'

export function getSupabaseAdmin(): SupabaseClient | null {
  const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !serviceKey) return null
  return createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
}

export async function sendResendEmail(params: {
  to: string
  subject: string
  html: string
}): Promise<{ ok: boolean; error?: string }> {
  const apiKey = process.env.RESEND_API_KEY
  if (!apiKey || !params.to) {
    return { ok: false, error: !apiKey ? 'Missing RESEND_API_KEY' : 'Missing recipient' }
  }

  const from = process.env.RESEND_FROM_EMAIL || 'Forma Workshop <orders@resend.dev>'
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: [params.to],
        subject: params.subject,
        html: params.html,
      }),
    })
    if (!res.ok) {
      const errText = await res.text()
      console.error('[Forma Email] Resend API error:', res.status, errText)
      return { ok: false, error: `Resend ${res.status}: ${errText}` }
    }
    return { ok: true }
  } catch (err: any) {
    console.error('[Forma Email] Resend send error:', err)
    return { ok: false, error: err?.message || 'Network error' }
  }
}
