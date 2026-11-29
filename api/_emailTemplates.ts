export type OrderEmailStage = 'queued' | 'printing' | 'fit_checked' | 'shipped'

interface StageEmailParams {
  stage: OrderEmailStage
  orderId: string
  customerName?: string
  total?: number
  batch?: string
  bambuRemainingMinutes?: number
  trackingNumber?: string
  siteUrl?: string
}

const STAGES: { id: OrderEmailStage; label: string }[] = [
  { id: 'queued', label: 'Queued' },
  { id: 'printing', label: 'Printing' },
  { id: 'fit_checked', label: 'Fit-Checked' },
  { id: 'shipped', label: 'Shipped' },
]

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function getCarrierInfo(trackingNumber?: string): { name: 'UPS' | 'USPS'; url: string } | null {
  const clean = String(trackingNumber || '').trim().toUpperCase()
  if (!clean) return null
  if (clean.startsWith('1Z')) {
    return {
      name: 'UPS',
      url: `https://www.ups.com/track?tracknum=${encodeURIComponent(clean)}`,
    }
  }
  return {
    name: 'USPS',
    url: `https://tools.usps.com/go/TrackConfirmAction?tLabels=${encodeURIComponent(clean)}`,
  }
}

export function buildOrderStatusEmail(params: StageEmailParams): {
  subject: string
  html: string
} {
  const baseUrl = (params.siteUrl || process.env.SITE_URL || 'https://prototype-chi-tawny.vercel.app').replace(
    /\/+$/,
    ''
  )
  const trackingPageUrl = `${baseUrl}/?track=${encodeURIComponent(params.orderId)}`
  const firstName = escapeHtml(String(params.customerName || 'there').trim().split(' ')[0] || 'there')
  const orderId = escapeHtml(params.orderId)
  const activeIdx = STAGES.findIndex((s) => s.id === params.stage)
  const carrier = getCarrierInfo(params.trackingNumber)

  const slaText =
    params.batch === 'batch_2_24h' ? "Tomorrow's Batch (+24h dispatch)" : "Today's Batch (48h dispatch)"

  let subject = `Forma Order ${params.orderId} Update`
  let badge = 'ORDER UPDATE'
  let headline = `Order ${orderId}`
  let message = ''
  let detailRows: { label: string; value: string }[] = []

  if (params.stage === 'queued') {
    subject = `Forma Order Confirmed (${params.orderId}) — Queued`
    badge = '01 · QUEUED'
    headline = 'Your order is in the print queue.'
    message = `Hi ${firstName}, thanks for your order. Your custom parts are scheduled for slicing and printing in <strong>${slaText}</strong>.`
    detailRows = [
      { label: 'Order ID', value: orderId },
      ...(typeof params.total === 'number'
        ? [{ label: 'Total Paid', value: `$${params.total.toFixed(2)}` }]
        : []),
      { label: 'Batch Window', value: slaText },
    ]
  } else if (params.stage === 'printing') {
    subject = `Forma Order ${params.orderId} — Now Printing`
    badge = '02 · PRINTING'
    headline = 'Your parts are on the build plate.'
    const etaStr =
      typeof params.bambuRemainingMinutes === 'number' && params.bambuRemainingMinutes > 0
        ? `~${Math.floor(params.bambuRemainingMinutes / 60)}h ${params.bambuRemainingMinutes % 60}m remaining`
        : 'In progress'
    message = `Hi ${firstName}, your custom 3D-printed hardware is actively printing on our Bambu Lab printer.`
    detailRows = [
      { label: 'Order ID', value: orderId },
      { label: 'Printer Status', value: 'Printing (0.18mm layer height)' },
      { label: 'Est. Remaining', value: etaStr },
    ]
  } else if (params.stage === 'fit_checked') {
    subject = `Forma Order ${params.orderId} — Passed Fit-Check`
    badge = '03 · FIT-CHECKED'
    headline = 'Inspected to ±0.15mm and ready to pack.'
    message = `Hi ${firstName}, your parts finished printing and passed our hands-on hardware fit-check. We're boxing them up for shipment next.`
    detailRows = [
      { label: 'Order ID', value: orderId },
      { label: 'Inspection', value: 'Passed (±0.15mm gauge & fit check)' },
      { label: 'Next Step', value: 'Packing & carrier handoff' },
    ]
  } else {
    const cleanTracking = escapeHtml(String(params.trackingNumber || '').trim().toUpperCase())
    subject = `Forma Order ${params.orderId} Has Shipped!`
    badge = '04 · SHIPPED'
    headline = `Your order is on its way${carrier ? ` via ${carrier.name}` : ''}.`
    message = `Hi ${firstName}, your Forma parts have shipped. Use your live order page${
      carrier ? ` or the ${carrier.name} link` : ''
    } below to follow delivery.`
    detailRows = [
      { label: 'Order ID', value: orderId },
      { label: 'Carrier', value: carrier ? carrier.name : 'USPS / UPS' },
      ...(cleanTracking ? [{ label: 'Tracking #', value: cleanTracking }] : []),
    ]
  }

  const stepperHtml = STAGES.map((step, idx) => {
    const isActive = idx === activeIdx
    const isDone = idx < activeIdx
    const bg = isActive ? '#06b6d4' : isDone ? '#10b981' : '#27272a'
    const textCol = isActive || isDone ? '#ffffff' : '#71717a'
    return `<td style="width:25%;padding:0 3px;vertical-align:top;">
      <div style="height:4px;border-radius:99px;background:${bg};margin-bottom:6px;"></div>
      <div style="font-size:11px;font-weight:${isActive ? '700' : '500'};color:${textCol};text-align:center;">${step.label}</div>
    </td>`
  }).join('')

  const detailsHtml = detailRows
    .map(
      (row) => `<tr>
        <td style="padding:7px 0;font-size:12px;color:#a1a1aa;border-bottom:1px solid #27272a;">${row.label}</td>
        <td style="padding:7px 0;font-size:12px;color:#f4f4f5;font-weight:600;text-align:right;border-bottom:1px solid #27272a;">${row.value}</td>
      </tr>`
    )
    .join('')

  const carrierButtonHtml =
    params.stage === 'shipped' && carrier
      ? `<a href="${carrier.url}" style="display:inline-block;margin-left:8px;margin-top:8px;padding:11px 18px;background:#18181b;color:#ffffff;border:1px solid #3f3f46;font-size:13px;font-weight:600;text-decoration:none;border-radius:999px;">Track on ${carrier.name} →</a>`
      : ''

  const html = `<!DOCTYPE html>
<html>
  <body style="margin:0;padding:0;background-color:#050507;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#f4f4f5;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#050507;padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background-color:#0c0c10;border:1px solid #27272a;border-radius:20px;overflow:hidden;">
            <!-- Top Accent Bar -->
            <tr>
              <td style="height:3px;background:linear-gradient(90deg,#06b6d4 0%,#3b82f6 55%,#ec4899 100%);"></td>
            </tr>

            <!-- Header -->
            <tr>
              <td style="padding:26px 28px 18px 28px;border-bottom:1px solid #18181b;">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                  <tr>
                    <td style="font-size:18px;font-weight:800;letter-spacing:0.14em;color:#ffffff;">
                      FORM<span style="color:#06b6d4;">A</span>
                    </td>
                    <td align="right">
                      <span style="display:inline-block;padding:4px 10px;border-radius:999px;background:#18181b;border:1px solid #27272a;font-size:10px;font-weight:700;letter-spacing:0.08em;color:#22d3ee;">
                        ${badge}
                      </span>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>

            <!-- Main Body -->
            <tr>
              <td style="padding:28px;">
                <h1 style="margin:0 0 10px 0;font-size:22px;line-height:1.25;font-weight:800;color:#ffffff;">
                  ${headline}
                </h1>
                <p style="margin:0 0 22px 0;font-size:14px;line-height:1.6;color:#a1a1aa;">
                  ${message}
                </p>

                <!-- 4-Stage Progress Bar -->
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-bottom:22px;">
                  <tr>${stepperHtml}</tr>
                </table>

                <!-- Order Details -->
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#111116;border:1px solid #27272a;border-radius:14px;padding:12px 16px;margin-bottom:24px;">
                  ${detailsHtml}
                </table>

                <!-- CTAs -->
                <div>
                  <a href="${trackingPageUrl}" style="display:inline-block;padding:12px 20px;background:#ffffff;color:#09090b;font-size:13px;font-weight:700;text-decoration:none;border-radius:999px;">
                    View Live Order Status →
                  </a>
                  ${carrierButtonHtml}
                </div>
              </td>
            </tr>

            <!-- Footer -->
            <tr>
              <td style="padding:18px 28px;background:#09090d;border-top:1px solid #18181b;font-size:11px;line-height:1.6;color:#71717a;">
                <strong style="color:#d4d4d8;">Forma Additive Workshop</strong> · Precision parts, built to solve.<br/>
                Hand-printed &amp; fit-checked to ±0.15mm. Questions? Reply directly to this email.
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`

  return { subject, html }
}
