import { getSupabaseAdmin } from './_supabaseAdmin.js'

/**
 * Public Customer Order Tracking Endpoint (Vercel Serverless).
 * GET /api/order?id=STRIPE-XXXXXX
 * Returns safe order status, 4-stage progress, items, tracking number, and live Bambu ETA
 * without exposing customer email or street address PII.
 */
export default async function handler(req: any, res: any) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET')
    return res.status(405).json({ error: 'Method Not Allowed' })
  }

  const orderId = String(req.query?.id || '').trim().toUpperCase()
  if (!orderId) {
    return res.status(400).json({ error: 'Order ID is required (?id=STRIPE-...)' })
  }

  const supabaseAdmin = getSupabaseAdmin()
  if (!supabaseAdmin) {
    return res.status(503).json({ error: 'Database not configured' })
  }

  const { data: row, error } = await supabaseAdmin
    .from('print_orders')
    .select(
      'id, created_at, customer_name, batch, status, tracking_number, subtotal, shipping_cost, total, items, print_eta_at, bambu_remaining_minutes, bambu_progress, bambu_updated_at'
    )
    .eq('id', orderId)
    .maybeSingle()

  // Fallback if 002_order_tracking_bambu.sql hasn't been applied yet
  let orderRow: any = row
  if (error && error.code === '42703') {
    const fallback = await supabaseAdmin
      .from('print_orders')
      .select('id, created_at, customer_name, batch, status, tracking_number, subtotal, shipping_cost, total, items')
      .eq('id', orderId)
      .maybeSingle()
    if (fallback.error) return res.status(500).json({ error: fallback.error.message })
    orderRow = fallback.data
  } else if (error) {
    return res.status(500).json({ error: error.message })
  }

  if (!orderRow) {
    return res.status(404).json({ error: `Order "${orderId}" was not found.` })
  }

  const firstName = String(orderRow.customer_name || 'Maker').split(' ')[0]

  return res.status(200).json({
    ok: true,
    order: {
      id: orderRow.id,
      createdAt: orderRow.created_at,
      customerFirstName: firstName,
      batch: orderRow.batch,
      status: orderRow.status,
      trackingNumber: orderRow.tracking_number || undefined,
      subtotal: Number(orderRow.subtotal || 0),
      shippingCost: Number(orderRow.shipping_cost || 0),
      total: Number(orderRow.total || 0),
      items: Array.isArray(orderRow.items) ? orderRow.items : [],
      printEtaAt: orderRow.print_eta_at || undefined,
      bambuRemainingMinutes:
        typeof orderRow.bambu_remaining_minutes === 'number'
          ? orderRow.bambu_remaining_minutes
          : undefined,
      bambuProgress:
        typeof orderRow.bambu_progress === 'number' ? orderRow.bambu_progress : undefined,
      bambuUpdatedAt: orderRow.bambu_updated_at || undefined,
    },
  })
}
