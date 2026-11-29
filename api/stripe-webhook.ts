import crypto from 'node:crypto'
import { fulfillPaidCheckoutSession } from './_orderFulfillment.js'

/**
 * Production Serverless Stripe Webhook Handler (Vercel / Node.js).
 * Verifies `stripe-signature` using `STRIPE_WEBHOOK_SECRET` and handles
 * `checkout.session.completed` to persist paid orders to Supabase `print_orders`
 * with automatic Batch 1 (48h) / Batch 2 (+24h) assignment.
 */

function verifyStripeSignature(payload: string, sigHeader: string, secret: string): boolean {
  const parts = sigHeader.split(',').reduce<Record<string, string>>((acc, item) => {
    const [k, v] = item.split('=')
    if (k && v) acc[k.trim()] = v.trim()
    return acc
  }, {})

  const timestamp = parts['t']
  const signature = parts['v1']
  if (!timestamp || !signature) return false

  const signedPayload = `${timestamp}.${payload}`
  const expected = crypto.createHmac('sha256', secret).update(signedPayload).digest('hex')

  try {
    return crypto.timingSafeEqual(Buffer.from(signature, 'hex'), Buffer.from(expected, 'hex'))
  } catch {
    return false
  }
}

export const config = {
  api: {
    bodyParser: false,
  },
}

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ error: 'Method Not Allowed' })
  }

  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET
  const stripeSecret = process.env.STRIPE_SECRET_KEY || process.env.VITE_STRIPE_SECRET_KEY
  if (!webhookSecret) {
    return res.status(500).json({ error: 'Missing STRIPE_WEBHOOK_SECRET' })
  }
  if (!stripeSecret) {
    return res.status(500).json({ error: 'Missing STRIPE_SECRET_KEY' })
  }

  const chunks: Buffer[] = []
  for await (const chunk of req) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk)
  }
  const rawBody = Buffer.concat(chunks).toString('utf8')
  const sigHeader = req.headers['stripe-signature'] as string | undefined

  if (!sigHeader || !verifyStripeSignature(rawBody, sigHeader, webhookSecret)) {
    return res.status(400).json({ error: 'Invalid Stripe webhook signature' })
  }

  const event = JSON.parse(rawBody)

  if (event.type === 'checkout.session.completed') {
    try {
      const result = await fulfillPaidCheckoutSession(event.data.object, stripeSecret)
      return res.status(200).json({
        received: true,
        orderId: result.orderId,
        batch: result.batch,
        alreadyRecorded: result.alreadyRecorded,
      })
    } catch (err: any) {
      console.error('[Forma Webhook] Fulfillment error:', err)
      return res.status(500).json({ error: err?.message || 'Fulfillment failed' })
    }
  }

  return res.status(200).json({ received: true, ignored: event.type })
}
