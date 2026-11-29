import { getSupabaseAdmin, sendResendEmail } from './_supabaseAdmin.js'

export interface FulfillmentResult {
  orderId: string
  batch: 'batch_1' | 'batch_2_24h'
  total: number
  subtotal: number
  shippingCost: number
  alreadyRecorded: boolean
  makerEmailResult?: { ok: boolean; error?: string }
}

/**
 * Idempotently records a paid Stripe Checkout Session in Supabase `print_orders`
 * and sends customer + maker Resend emails once.
 * Shared by both `/api/stripe-webhook` and `/api/confirm-order`.
 */
export async function fulfillPaidCheckoutSession(
  session: any,
  stripeSecret: string
): Promise<FulfillmentResult> {
  const supabaseAdmin = getSupabaseAdmin()
  const orderId = `STRIPE-${String(session.id).slice(-6).toUpperCase()}`
  const total = Number(((session.amount_total || 0) / 100).toFixed(2))
  const shippingCost = Number(((session.total_details?.amount_shipping || 0) / 100).toFixed(2))
  const subtotal = Number((total - shippingCost).toFixed(2))

  let assignedBatch: 'batch_1' | 'batch_2_24h' =
    session.metadata?.batch === 'batch_2_24h' ? 'batch_2_24h' : 'batch_1'

  // Idempotency check: if already recorded by webhook or return URL, don't duplicate emails
  if (supabaseAdmin) {
    const { data: existing } = await supabaseAdmin
      .from('print_orders')
      .select('id, batch')
      .eq('id', orderId)
      .maybeSingle()

    if (existing) {
      return {
        orderId,
        batch: existing.batch === 'batch_2_24h' ? 'batch_2_24h' : 'batch_1',
        total,
        subtotal,
        shippingCost,
        alreadyRecorded: true,
      }
    }
  }

  // Parse structured item specs if passed in session metadata
  let parsedItems: any[] = []
  if (session.metadata?.items_json) {
    try {
      parsedItems = JSON.parse(session.metadata.items_json)
    } catch {
      parsedItems = []
    }
  }

  // Fallback: fetch Stripe line_items if metadata wasn't attached or truncated
  if (parsedItems.length === 0) {
    const lineItemsRes = await fetch(
      `https://api.stripe.com/v1/checkout/sessions/${session.id}/line_items?limit=50`,
      { headers: { Authorization: `Bearer ${stripeSecret}` } }
    )
    const lineItemsData = await lineItemsRes.json()
    parsedItems = (lineItemsData.data || []).map((li: any) => ({
      productId: li.price?.product || 'custom',
      productName: li.description || 'Forma 3D Print',
      materialName: 'Indoor +',
      colorName: 'Iron Grey',
      colorHex: '#374151',
      infillName: 'Strong',
      selectedModel: 'Universal',
      quantity: li.quantity || 1,
      unitPrice: (li.amount_total || 0) / 100 / (li.quantity || 1),
      printTimeMinutes: 150,
    }))
  }

  const shipping = session.shipping_details || session.customer_details
  const formattedAddress = shipping?.address
    ? [
        shipping.address.line1,
        shipping.address.line2,
        `${shipping.address.city || ''}, ${shipping.address.state || ''} ${shipping.address.postal_code || ''}`,
        shipping.address.country,
      ]
        .filter(Boolean)
        .join(', ')
    : 'No shipping address provided'

  if (supabaseAdmin) {
    const [{ data: settings }, { data: activeOrders }] = await Promise.all([
      supabaseAdmin.from('workshop_settings').select('*').eq('id', 1).single(),
      supabaseAdmin.from('print_orders').select('id, batch').neq('status', 'shipped'),
    ])

    const batch1Cap = settings?.batch_1_cap ?? 5
    const batch1Count = (activeOrders || []).filter((o: any) => o.batch === 'batch_1').length
    if (batch1Count >= batch1Cap) {
      assignedBatch = 'batch_2_24h'
    }

    const { error: upsertErr } = await supabaseAdmin.from('print_orders').upsert(
      {
        id: orderId,
        stripe_session_id: session.id,
        customer_name: shipping?.name || session.customer_details?.name || 'Customer',
        customer_email: session.customer_details?.email || '',
        shipping_address: formattedAddress,
        batch: assignedBatch,
        status: 'queued',
        subtotal,
        shipping_cost: shippingCost,
        total,
        items: parsedItems,
      },
      { onConflict: 'id' }
    )

    if (upsertErr) {
      console.error('[Forma Fulfillment] Supabase insert error:', upsertErr)
      throw new Error(upsertErr.message)
    }
  }

  // Optional Resend Email Notifications (Customer + Maker)
  const customerEmail = session.customer_details?.email
  const makerEmail = process.env.MAKER_NOTIFICATION_EMAIL
  const siteUrl = (process.env.SITE_URL || 'https://prototype-chi-tawny.vercel.app').replace(/\/+$/, '')
  const trackingUrl = `${siteUrl}/?track=${encodeURIComponent(orderId)}`
  const slaText =
    assignedBatch === 'batch_2_24h'
      ? "Tomorrow's Batch (+24h dispatch)"
      : 'Today’s Batch (48h dispatch)'

  if (customerEmail) {
    await sendResendEmail({
      to: customerEmail,
      subject: `Forma Order Confirmed (Queued): ${orderId}`,
      html: `<p>Hi ${shipping?.name || 'there'},</p><p>Thanks for supporting Forma! Your custom 3D-printed order <strong>${orderId}</strong> ($${total.toFixed(2)}) is now <strong>Queued</strong> in <strong>${slaText}</strong>.</p><p>You'll receive automatic email updates as your parts move through Printing, Fit-Checked, and Shipped.</p><p><a href="${trackingUrl}" style="display:inline-block;padding:10px 18px;background:#06b6d4;color:#09090b;font-weight:700;text-decoration:none;border-radius:8px;">Track Live Order Status →</a></p><p style="font-size:12px;color:#71717a;">Or open: ${trackingUrl}</p><p>— Luca, Forma Additive Workshop</p>`,
    })
  }

  let makerEmailResult: { ok: boolean; error?: string } | undefined
  if (makerEmail) {
    makerEmailResult = await sendResendEmail({
      to: makerEmail,
      subject: `[New Forma Order] ${orderId} ($${total.toFixed(2)}) — ${assignedBatch}`,
      html: `<p><strong>New Paid Order:</strong> ${orderId}</p><p><strong>Customer:</strong> ${shipping?.name || 'Customer'} (${customerEmail || 'no email'})</p><p><strong>Ship To:</strong> ${formattedAddress}</p><p><strong>Batch:</strong> ${slaText}</p>`,
    })
  }

  return {
    orderId,
    batch: assignedBatch,
    total,
    subtotal,
    shippingCost,
    alreadyRecorded: false,
    makerEmailResult,
  }
}
