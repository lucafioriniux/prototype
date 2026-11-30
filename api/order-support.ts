import { getSupabaseAdmin, sendResendEmail } from './_supabaseAdmin.js'

/**
 * Order-Specific Support & Refund Request Endpoint (Vercel Serverless).
 * POST /api/order-support
 * Routes "Report Issue" to SUPPORT_EMAIL and "Request Refund" to REFUND_EMAIL
 * (falling back to MAKER_NOTIFICATION_EMAIL until custom domain mailboxes are set),
 * and logs the request into Supabase `maker_feedback` for the Maker Inbox.
 */
export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ error: 'Method Not Allowed' })
  }

  const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {}
  const type = body.type === 'refund' ? 'refund' : 'issue'
  const orderId = String(body.orderId || '').trim().toUpperCase()
  const customerEmail = String(body.customerEmail || '').trim()
  const reason = String(body.reason || '').trim()
  const itemName = String(body.itemName || '').trim()
  const details = String(body.details || '').trim()

  if (!orderId || !customerEmail || !details) {
    return res.status(400).json({ error: 'Order ID, email, and details are required.' })
  }

  const supportRecipient = process.env.SUPPORT_EMAIL || process.env.MAKER_NOTIFICATION_EMAIL || ''
  const refundRecipient =
    process.env.REFUND_EMAIL || process.env.SUPPORT_EMAIL || process.env.MAKER_NOTIFICATION_EMAIL || ''
  const targetEmail = type === 'refund' ? refundRecipient : supportRecipient

  const supabaseAdmin = getSupabaseAdmin()
  let orderContext: any = null

  if (supabaseAdmin) {
    const { data: orderRow } = await supabaseAdmin
      .from('print_orders')
      .select('id, customer_name, customer_email, status, total, batch')
      .eq('id', orderId)
      .maybeSingle()

    orderContext = orderRow

    const ticketId = `${type === 'refund' ? 'REF' : 'SUP'}-${Date.now().toString(36).toUpperCase()}`
    await supabaseAdmin.from('maker_feedback').insert({
      id: ticketId,
      category: type === 'refund' ? 'Order / General Question' : 'Fit & Tolerance Feedback',
      name: `${orderRow?.customer_name || 'Customer'} (${orderId})`,
      email: customerEmail,
      product_name: itemName || `Order ${orderId}`,
      message: `[${type === 'refund' ? 'REFUND REQUEST' : 'ORDER ISSUE'}${reason ? ` — ${reason}` : ''}]\nOrder: ${orderId}\n\n${details}`,
      status: 'unread',
    })
  }

  const badgeLabel = type === 'refund' ? 'REFUND REQUEST' : 'ORDER ISSUE'
  const accentColor = type === 'refund' ? '#f43f5e' : '#f59e0b'
  const subject = `[Forma ${badgeLabel}] ${orderId}${reason ? ` — ${reason}` : ''}`

  if (targetEmail) {
    await sendResendEmail({
      to: targetEmail,
      subject,
      html: `<!DOCTYPE html>
<html>
  <body style="margin:0;padding:24px;background:#050507;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#f4f4f5;">
    <div style="max-width:560px;margin:0 auto;background:#0c0c10;border:1px solid #27272a;border-radius:16px;overflow:hidden;">
      <div style="height:3px;background:${accentColor};"></div>
      <div style="padding:24px;">
        <span style="display:inline-block;padding:4px 10px;border-radius:999px;background:#18181b;border:1px solid #27272a;font-size:11px;font-weight:700;color:${accentColor};">
          ${badgeLabel} · ${orderId}
        </span>
        <h2 style="margin:14px 0 8px 0;font-size:20px;color:#ffffff;">${subject}</h2>
        <p style="margin:0 0 16px 0;font-size:13px;color:#a1a1aa;">
          <strong>Customer Email:</strong> ${customerEmail}<br/>
          ${orderContext ? `<strong>Order Status:</strong> ${orderContext.status} · <strong>Total:</strong> $${Number(orderContext.total || 0).toFixed(2)}<br/>` : ''}
          ${itemName ? `<strong>Item:</strong> ${itemName}<br/>` : ''}
          ${reason ? `<strong>Reason:</strong> ${reason}<br/>` : ''}
        </p>
        <div style="padding:14px;border-radius:12px;background:#111116;border:1px solid #27272a;font-size:14px;line-height:1.6;color:#e4e4e7;white-space:pre-wrap;">${details}</div>
      </div>
    </div>
  </body>
</html>`,
    })
  }

  return res.status(200).json({ ok: true, routedTo: type })
}
