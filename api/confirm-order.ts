import { fulfillPaidCheckoutSession } from './_orderFulfillment.js'

/**
 * Fallback/Direct Order Confirmation Endpoint (Vercel Serverless).
 * Called by the frontend when returning from Stripe Checkout (`?order=success&session_id=...`).
 * Verifies payment directly with Stripe API and idempotently persists to Supabase + sends email,
 * ensuring orders always land in the Print Queue even if Stripe webhooks are delayed or unconfigured.
 */
export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ error: 'Method Not Allowed' })
  }

  const stripeSecret = process.env.STRIPE_SECRET_KEY || process.env.VITE_STRIPE_SECRET_KEY
  if (!stripeSecret) {
    return res.status(500).json({ error: 'Missing STRIPE_SECRET_KEY' })
  }

  const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {}
  const sessionId = String(body.sessionId || '').trim()
  if (!sessionId || !sessionId.startsWith('cs_')) {
    return res.status(400).json({ error: 'Valid Stripe checkout sessionId is required' })
  }

  try {
    const stripeRes = await fetch(
      `https://api.stripe.com/v1/checkout/sessions/${encodeURIComponent(sessionId)}`,
      {
        headers: { Authorization: `Bearer ${stripeSecret}` },
      }
    )
    const session = await stripeRes.json()

    if (!stripeRes.ok || !session?.id) {
      return res.status(400).json({ error: session?.error?.message || 'Unable to verify Stripe session' })
    }

    if (session.payment_status !== 'paid') {
      return res.status(402).json({
        error: `Checkout session payment status is "${session.payment_status}", not paid`,
      })
    }

    const result = await fulfillPaidCheckoutSession(session, stripeSecret)
    return res.status(200).json({ ok: true, ...result })
  } catch (err: any) {
    console.error('[Forma Confirm Order] Error:', err)
    return res.status(500).json({ error: err?.message || 'Failed to confirm order' })
  }
}
