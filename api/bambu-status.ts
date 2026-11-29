import { getSupabaseAdmin } from './_supabaseAdmin.js'

/**
 * Bambu Lab 3D Printer Live Sync Webhook (Vercel Serverless).
 * POST /api/bambu-status
 * Accepts { orderId, remainingMinutes, progressPercent } from a local Bambu LAN MQTT bridge,
 * Home Assistant automation, or OctoEverywhere webhook so customer order pages show
 * live remaining print time directly from the Bambu printer.
 */
export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ error: 'Method Not Allowed' })
  }

  const secret = process.env.BAMBU_SYNC_SECRET || process.env.ADMIN_PASSCODE
  if (secret) {
    const provided = req.headers['x-bambu-secret'] || req.headers['x-admin-passcode']
    if (provided !== secret) {
      return res.status(401).json({ error: 'Unauthorized' })
    }
  }

  const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {}
  const orderId = String(body.orderId || '').trim().toUpperCase()
  const remainingMinutes = Number(body.remainingMinutes)
  const progressPercent =
    body.progressPercent !== undefined ? Number(body.progressPercent) : undefined

  if (!orderId || Number.isNaN(remainingMinutes) || remainingMinutes < 0) {
    return res.status(400).json({ error: 'Valid orderId and remainingMinutes are required' })
  }

  const supabaseAdmin = getSupabaseAdmin()
  if (!supabaseAdmin) {
    return res.status(503).json({ error: 'Database not configured' })
  }

  const mins = Math.round(remainingMinutes)
  const updatePayload: any = {
    bambu_remaining_minutes: mins,
    print_eta_at: mins > 0 ? new Date(Date.now() + mins * 60_000).toISOString() : null,
    bambu_updated_at: new Date().toISOString(),
  }
  if (progressPercent !== undefined && !Number.isNaN(progressPercent)) {
    updatePayload.bambu_progress = Math.max(0, Math.min(100, Math.round(progressPercent)))
  }

  const { data, error } = await supabaseAdmin
    .from('print_orders')
    .update(updatePayload)
    .eq('id', orderId)
    .select('id, status, print_eta_at, bambu_remaining_minutes, bambu_progress, bambu_updated_at')
    .single()

  if (error) return res.status(500).json({ error: error.message })
  return res.status(200).json({ ok: true, order: data })
}
