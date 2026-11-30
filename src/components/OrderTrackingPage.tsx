import { useEffect, useState } from 'react'
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Copy,
  Check,
  ExternalLink,
  Package,
  Printer,
  RefreshCw,
  RotateCcw,
  Search,
  Send,
  ShieldCheck,
  Truck,
  X,
} from 'lucide-react'
import type { PrintJobStatus, PrintQueueItem, QueueBatch } from '../types'
import { PRODUCTS } from '../data/products'

interface TrackedOrder {
  id: string
  createdAt: string
  customerFirstName: string
  batch: QueueBatch
  status: PrintJobStatus
  trackingNumber?: string
  subtotal: number
  shippingCost: number
  total: number
  items: PrintQueueItem[]
  printEtaAt?: string
  bambuRemainingMinutes?: number
  bambuProgress?: number
  bambuUpdatedAt?: string
}

interface OrderTrackingPageProps {
  initialOrderId: string
  onBackToStore: () => void
  onSelectProduct?: (productId: string) => void
}

function getCarrierInfo(trackingNumber: string): { name: 'UPS' | 'USPS'; url: string } {
  const clean = trackingNumber.trim().toUpperCase()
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

const STEPS: {
  id: PrintJobStatus
  label: string
  description: string
}[] = [
  {
    id: 'queued',
    label: 'Queued',
    description: 'Scheduled in our workshop batch queue.',
  },
  {
    id: 'printing',
    label: 'Printing',
    description: 'Actively printing on our Bambu Lab printer.',
  },
  {
    id: 'fit_checked',
    label: 'Fit-Checked',
    description: 'Hand-verified to ±0.15mm against real hardware.',
  },
  {
    id: 'shipped',
    label: 'Shipped',
    description: 'Packed and dispatched via USPS Ground Advantage.',
  },
]

function formatCountdown(etaIso?: string, fallbackMinutes?: number, nowMs = Date.now()): string | null {
  if (etaIso) {
    const diffMs = new Date(etaIso).getTime() - nowMs
    if (diffMs <= 0) return 'Finishing up / cooling down'
    const totalSec = Math.floor(diffMs / 1000)
    const hrs = Math.floor(totalSec / 3600)
    const mins = Math.floor((totalSec % 3600) / 60)
    const secs = totalSec % 60
    if (hrs > 0) return `${hrs}h ${mins}m ${String(secs).padStart(2, '0')}s`
    return `${mins}m ${String(secs).padStart(2, '0')}s`
  }
  if (typeof fallbackMinutes === 'number' && fallbackMinutes > 0) {
    const hrs = Math.floor(fallbackMinutes / 60)
    const mins = fallbackMinutes % 60
    return hrs > 0 ? `~${hrs}h ${mins}m` : `~${mins}m`
  }
  return null
}

export function OrderTrackingPage({ initialOrderId, onBackToStore, onSelectProduct }: OrderTrackingPageProps) {
  const [orderIdInput, setOrderIdInput] = useState(initialOrderId)
  const [activeOrderId, setActiveOrderId] = useState(initialOrderId)
  const [order, setOrder] = useState<TrackedOrder | null>(null)
  const [loading, setLoading] = useState(Boolean(initialOrderId))
  const [error, setError] = useState<string | null>(null)
  const [nowMs, setNowMs] = useState(() => Date.now())
  const [copiedTracking, setCopiedTracking] = useState(false)
  const [supportModalType, setSupportModalType] = useState<'issue' | 'refund' | null>(null)
  const [supportEmail, setSupportEmail] = useState('')
  const [supportReason, setSupportReason] = useState('')
  const [supportItemName, setSupportItemName] = useState('')
  const [supportDetails, setSupportDetails] = useState('')
  const [supportSubmitting, setSupportSubmitting] = useState(false)
  const [supportError, setSupportError] = useState<string | null>(null)
  const [supportSuccess, setSupportSuccess] = useState<'issue' | 'refund' | null>(null)

  const openSupportModal = (type: 'issue' | 'refund') => {
    setSupportModalType(type)
    setSupportReason(type === 'refund' ? 'Cancel Before Print' : 'Fit / Tolerance Issue')
    setSupportItemName('')
    setSupportDetails('')
    setSupportError(null)
    setSupportSuccess(null)
  }

  const handleSupportSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!order || !supportModalType) return
    setSupportSubmitting(true)
    setSupportError(null)
    try {
      const res = await fetch('/api/order-support', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: supportModalType,
          orderId: order.id,
          customerEmail: supportEmail.trim(),
          reason: supportReason,
          itemName: supportItemName,
          details: supportDetails.trim(),
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setSupportError(data?.error || 'Unable to submit request. Please try again.')
      } else {
        setSupportSuccess(supportModalType)
      }
    } catch {
      setSupportError('Network error submitting your request. Please try again.')
    } finally {
      setSupportSubmitting(false)
    }
  }

  const fetchOrder = async (idToFetch: string, silent = false) => {
    const cleanId = idToFetch.trim().toUpperCase()
    if (!cleanId) return
    if (!silent) setLoading(true)
    setError(null)
    try {
      const res = await fetch(`/api/order?id=${encodeURIComponent(cleanId)}`)
      const data = await res.json().catch(() => ({}))
      if (!res.ok || !data?.order) {
        setOrder(null)
        setError(data?.error || `Order "${cleanId}" not found.`)
      } else {
        setOrder(data.order)
      }
    } catch {
      setError('Unable to reach order tracking server. Please try again.')
    } finally {
      if (!silent) setLoading(false)
    }
  }

  useEffect(() => {
    if (!activeOrderId) return
    fetchOrder(activeOrderId)
    const poll = setInterval(() => fetchOrder(activeOrderId, true), 15000)
    return () => clearInterval(poll)
  }, [activeOrderId])

  // Live 1s countdown tick when printing with a Bambu ETA
  useEffect(() => {
    if (order?.status !== 'printing' || !order.printEtaAt) return
    const timer = setInterval(() => setNowMs(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [order?.status, order?.printEtaAt])

  const currentStepIndex = order ? STEPS.findIndex((s) => s.id === order.status) : -1
  const countdownText =
    order?.status === 'printing'
      ? formatCountdown(order.printEtaAt, order.bambuRemainingMinutes, nowMs)
      : null

  const handleLookup = (e: React.FormEvent) => {
    e.preventDefault()
    const clean = orderIdInput.trim().toUpperCase()
    if (!clean) return
    setActiveOrderId(clean)
    const url = new URL(window.location.href)
    url.searchParams.set('track', clean)
    window.history.replaceState({}, document.title, url.toString())
  }

  return (
    <div className="min-h-screen bg-[#050507] text-zinc-100 flex flex-col">
      {/* Top Bar */}
      <header className="border-b border-white/[0.08] bg-[#050507]/90 backdrop-blur-md sticky top-0 z-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBackToStore}
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-zinc-300 hover:text-white transition cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 text-cyan-400" aria-hidden="true" />
            <span>Back to Forma Store</span>
          </button>

          {activeOrderId && (
            <button
              type="button"
              onClick={() => fetchOrder(activeOrderId)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-white/10 bg-white/[0.04] hover:bg-white/[0.08] text-xs font-medium text-zinc-300 transition cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
              <span>Refresh</span>
            </button>
          )}
        </div>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-10 space-y-8">
        {/* Title & Lookup */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-cyan-400">
              Live Workshop Tracker
            </p>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white mt-1">
              {order ? `Order ${order.id}` : 'Track Your Order'}
            </h1>
            {order && (
              <p className="text-xs text-zinc-400 mt-1">
                Hi {order.customerFirstName} · Placed {new Date(order.createdAt).toLocaleDateString()} ·{' '}
                {order.batch === 'batch_2_24h' ? "Tomorrow's Batch (+24h)" : "Today's Batch (48h dispatch)"}
              </p>
            )}
          </div>

          <form onSubmit={handleLookup} className="flex items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
              <input
                type="text"
                value={orderIdInput}
                onChange={(e) => setOrderIdInput(e.target.value)}
                placeholder="STRIPE-XXXXXX"
                className="pl-8 pr-3 py-2 rounded-xl bg-zinc-900 border border-white/10 text-xs font-mono text-white placeholder:text-zinc-500 focus:outline-none focus:border-cyan-500 w-44"
              />
            </div>
            <button
              type="submit"
              className="px-3.5 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-zinc-950 text-xs font-bold transition cursor-pointer"
            >
              Track
            </button>
          </form>
        </div>

        {loading && !order && (
          <div className="rounded-3xl border border-white/10 bg-zinc-900/50 p-10 text-center text-sm text-zinc-400">
            Loading live workshop status...
          </div>
        )}

        {error && !loading && (
          <div className="rounded-3xl border border-rose-500/30 bg-rose-950/20 p-6 text-sm text-rose-300">
            {error}
          </div>
        )}

        {order && (
          <>
            {/* 4-Stage Progress Stepper */}
            <section className="rounded-3xl border border-white/10 bg-zinc-900/60 p-6 sm:p-8 space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                {STEPS.map((step, idx) => {
                  const isDone = idx <= currentStepIndex
                  const isCurrent = idx === currentStepIndex
                  return (
                    <div
                      key={step.id}
                      className={`rounded-2xl border p-4 transition ${
                        isCurrent
                          ? 'border-cyan-400/70 bg-cyan-500/10 shadow-lg shadow-cyan-500/10'
                          : isDone
                          ? 'border-emerald-500/30 bg-emerald-500/5'
                          : 'border-white/[0.06] bg-zinc-950/40 opacity-55'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span
                          className={`w-7 h-7 rounded-lg flex items-center justify-center ${
                            isCurrent
                              ? 'bg-cyan-500 text-zinc-950'
                              : isDone
                              ? 'bg-emerald-500/20 text-emerald-400'
                              : 'bg-zinc-800 text-zinc-500'
                          }`}
                        >
                          {step.id === 'queued' && <Clock className="w-4 h-4" aria-hidden="true" />}
                          {step.id === 'printing' && <Printer className="w-4 h-4" aria-hidden="true" />}
                          {step.id === 'fit_checked' && <ShieldCheck className="w-4 h-4" aria-hidden="true" />}
                          {step.id === 'shipped' && <Truck className="w-4 h-4" aria-hidden="true" />}
                        </span>
                        <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-400">
                          Step {idx + 1}/4
                        </span>
                      </div>
                      <p className="text-sm font-bold text-white">{step.label}</p>
                      <p className="text-xs text-zinc-400 mt-1 leading-relaxed">{step.description}</p>
                    </div>
                  )
                })}
              </div>

              {/* Live Bambu 3D Printer Remaining Time Banner */}
              {order.status === 'printing' && (
                <div className="rounded-2xl border border-cyan-500/30 bg-gradient-to-r from-cyan-500/10 via-zinc-900 to-zinc-900 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <div className="p-2.5 rounded-xl bg-cyan-500/20 text-cyan-300">
                      <Printer className="w-5 h-5 animate-pulse" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-cyan-400">
                        Bambu Lab Live Print Status
                      </p>
                      <p className="text-lg font-extrabold text-white mt-0.5">
                        {countdownText ? `${countdownText} remaining` : 'Actively printing on build plate'}
                      </p>
                      {order.bambuUpdatedAt && (
                        <p className="text-[11px] text-zinc-400 mt-0.5">
                          Synced {new Date(order.bambuUpdatedAt).toLocaleTimeString()}
                        </p>
                      )}
                    </div>
                  </div>

                  {typeof order.bambuProgress === 'number' && (
                    <div className="w-full sm:w-48 space-y-1.5">
                      <div className="flex justify-between text-xs font-semibold">
                        <span className="text-zinc-400">Progress</span>
                        <span className="text-cyan-300">{order.bambuProgress}%</span>
                      </div>
                      <div className="h-2 rounded-full bg-zinc-800 overflow-hidden">
                        <div
                          className="h-full bg-cyan-400 rounded-full transition-all duration-500"
                          style={{ width: `${order.bambuProgress}%` }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Shipped Carrier Tracking Card (USPS or UPS) */}
              {order.status === 'shipped' && (() => {
                const carrier = order.trackingNumber ? getCarrierInfo(order.trackingNumber) : null
                return (
                  <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0" aria-hidden="true" />
                      <div>
                        <p className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                          Dispatched via {carrier ? carrier.name : 'USPS / UPS'}
                        </p>
                        <p className="text-sm font-semibold text-white mt-0.5 font-mono">
                          {order.trackingNumber
                            ? `Tracking #: ${order.trackingNumber}`
                            : 'Shipped — tracking number will appear shortly.'}
                        </p>
                      </div>
                    </div>
                    {order.trackingNumber && carrier && (
                      <div className="flex flex-wrap items-center gap-2">
                        <a
                          href={carrier.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-bold transition"
                        >
                          <span>Track on {carrier.name}</span>
                          <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                        </a>
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard?.writeText(order.trackingNumber!)
                            setCopiedTracking(true)
                            setTimeout(() => setCopiedTracking(false), 1800)
                          }}
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-emerald-500/30 bg-zinc-950/60 hover:bg-zinc-900 text-emerald-300 text-xs font-semibold transition cursor-pointer"
                        >
                          {copiedTracking ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                          <span>{copiedTracking ? 'Copied' : 'Copy'}</span>
                        </button>
                      </div>
                    )}
                  </div>
                )
              })()}
            </section>

            {/* Order Items Summary */}
            <section className="rounded-3xl border border-white/10 bg-zinc-900/50 p-6 sm:p-8 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold uppercase tracking-wider text-zinc-300 flex items-center gap-2">
                  <Package className="w-4 h-4 text-cyan-400" aria-hidden="true" />
                  <span>Custom Print Specification</span>
                </h2>
                <span className="text-sm font-bold text-white">${order.total.toFixed(2)}</span>
              </div>

              <div className="divide-y divide-white/[0.06]">
                {order.items.map((item, idx) => {
                  const matchedProduct = PRODUCTS.find(
                    (p) => p.id === item.productId || p.name === item.productName
                  )
                  const handleViewProduct = () => {
                    if (matchedProduct && onSelectProduct) {
                      onSelectProduct(matchedProduct.id)
                    } else {
                      onBackToStore()
                    }
                  }

                  return (
                    <div key={idx} className="py-3.5 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3.5">
                        {matchedProduct?.imageUrl ? (
                          <button
                            type="button"
                            onClick={handleViewProduct}
                            className="w-14 h-14 rounded-xl overflow-hidden border border-white/10 bg-zinc-950 shrink-0 hover:border-cyan-400/60 transition cursor-pointer"
                            title={`View ${item.productName} in catalog`}
                          >
                            <img
                              src={matchedProduct.imageUrl}
                              alt={item.productName}
                              className="w-full h-full object-cover"
                            />
                          </button>
                        ) : (
                          <div className="w-14 h-14 rounded-xl border border-white/10 bg-zinc-950 flex items-center justify-center shrink-0">
                            <span
                              className="w-4 h-4 rounded-full border border-white/20"
                              style={{ backgroundColor: item.colorHex || '#3f3f46' }}
                              aria-hidden="true"
                            />
                          </div>
                        )}
                        <div>
                          <button
                            type="button"
                            onClick={handleViewProduct}
                            className="text-sm font-semibold text-white hover:text-cyan-400 transition text-left cursor-pointer"
                          >
                            {item.quantity}× {item.productName}
                          </button>
                          <p className="text-xs text-zinc-400 mt-0.5">
                            {item.selectedModel} · {item.materialName} · {item.colorName} · {item.infillName}
                          </p>
                          <button
                            type="button"
                            onClick={handleViewProduct}
                            className="inline-flex items-center gap-1 text-[11px] font-medium text-cyan-400 hover:text-cyan-300 mt-1 cursor-pointer"
                          >
                            <span>View in Catalog →</span>
                          </button>
                        </div>
                      </div>
                      <span className="text-xs font-mono text-zinc-300 shrink-0">
                        ${(item.unitPrice * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  )
                })}
              </div>
            </section>

            {/* Order-Specific Support & Refund Actions */}
            <section className="rounded-3xl border border-white/10 bg-zinc-900/40 p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-sm font-bold text-white">Need help with order {order.id}?</h2>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Report a fit/shipping issue or request a refund directly for this order.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => openSupportModal('issue')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-amber-500/40 bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 text-xs font-bold transition cursor-pointer"
                >
                  <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Report Issue</span>
                </button>
                <button
                  type="button"
                  onClick={() => openSupportModal('refund')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-rose-500/40 bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 text-xs font-bold transition cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Request Refund</span>
                </button>
              </div>
            </section>
          </>
        )}
      </main>

      {/* Order-Specific Support / Refund Modal */}
      {supportModalType && order && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="order-support-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/80 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSupportModalType(null)
          }}
        >
          <div className="relative w-full max-w-lg rounded-3xl bg-zinc-900 border border-white/10 shadow-2xl overflow-hidden">
            <div className="flex items-start justify-between gap-4 p-6 border-b border-white/[0.08] bg-zinc-950/50">
              <div>
                <span
                  className={`text-[11px] font-bold uppercase tracking-wider ${
                    supportModalType === 'refund' ? 'text-rose-400' : 'text-amber-400'
                  }`}
                >
                  {supportModalType === 'refund' ? 'Refund Request' : 'Order Support'} · {order.id}
                </span>
                <h3 id="order-support-title" className="text-lg font-extrabold text-white mt-0.5">
                  {supportModalType === 'refund' ? 'Request a Refund' : 'Report an Issue with Your Order'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSupportModalType(null)}
                aria-label="Close modal"
                className="p-1.5 rounded-full text-zinc-400 hover:text-white hover:bg-white/10 transition cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            {supportSuccess ? (
              <div className="p-6 sm:p-8 text-center space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-base font-bold text-white">
                    {supportSuccess === 'refund' ? 'Refund Request Sent' : 'Issue Reported'}
                  </h4>
                  <p className="text-xs text-zinc-400 leading-relaxed">
                    Luca received your request for <strong>{order.id}</strong> and will reply to{' '}
                    <span className="text-zinc-200 font-medium">{supportEmail}</span>.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSupportModalType(null)}
                  className="px-5 py-2.5 rounded-xl bg-white text-zinc-950 text-xs font-bold hover:bg-zinc-200 transition cursor-pointer"
                >
                  Back to Order {order.id}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSupportSubmit} className="p-6 space-y-4">
                <div className="space-y-1">
                  <label htmlFor="os-email" className="text-xs font-semibold text-zinc-300 block">
                    Your Email for Reply *
                  </label>
                  <input
                    id="os-email"
                    type="email"
                    required
                    value={supportEmail}
                    onChange={(e) => setSupportEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label htmlFor="os-reason" className="text-xs font-semibold text-zinc-300 block">
                      Reason *
                    </label>
                    <select
                      id="os-reason"
                      value={supportReason}
                      onChange={(e) => setSupportReason(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl bg-zinc-950 border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-500"
                    >
                      {supportModalType === 'refund' ? (
                        <>
                          <option value="Cancel Before Print">Cancel Before Print</option>
                          <option value="Part Didn't Fit">Part Didn&apos;t Fit</option>
                          <option value="Damaged / Defective">Damaged / Defective</option>
                          <option value="Order Never Arrived">Order Never Arrived</option>
                          <option value="Other">Other</option>
                        </>
                      ) : (
                        <>
                          <option value="Fit / Tolerance Issue">Fit / Tolerance Issue</option>
                          <option value="Damaged in Transit">Damaged in Transit</option>
                          <option value="Missing or Wrong Part">Missing or Wrong Part</option>
                          <option value="Shipping Delay">Shipping Delay</option>
                          <option value="Other">Other</option>
                        </>
                      )}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label htmlFor="os-item" className="text-xs font-semibold text-zinc-300 block">
                      Affected Item
                    </label>
                    <select
                      id="os-item"
                      value={supportItemName}
                      onChange={(e) => setSupportItemName(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl bg-zinc-950 border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-500"
                    >
                      <option value="">Entire Order ({order.id})</option>
                      {order.items.map((it, i) => (
                        <option key={i} value={`${it.productName} (${it.selectedModel})`}>
                          {it.productName} ({it.selectedModel})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="space-y-1">
                  <label htmlFor="os-details" className="text-xs font-semibold text-zinc-300 block">
                    Details *
                  </label>
                  <textarea
                    id="os-details"
                    required
                    rows={4}
                    value={supportDetails}
                    onChange={(e) => setSupportDetails(e.target.value)}
                    placeholder={
                      supportModalType === 'refund'
                        ? 'Let Luca know why you are requesting a refund...'
                        : 'Describe the issue so Luca can make it right...'
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-500 resize-none"
                  />
                </div>

                {supportError && (
                  <p className="text-xs text-rose-400 font-medium">{supportError}</p>
                )}

                <div className="flex items-center justify-end gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => setSupportModalType(null)}
                    className="px-4 py-2 rounded-xl text-xs font-semibold text-zinc-400 hover:text-white hover:bg-white/5 transition cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={supportSubmitting}
                    className={`inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-extrabold transition cursor-pointer disabled:opacity-60 ${
                      supportModalType === 'refund'
                        ? 'bg-rose-500 hover:bg-rose-400 text-white'
                        : 'bg-amber-400 hover:bg-amber-300 text-zinc-950'
                    }`}
                  >
                    <Send className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>
                      {supportSubmitting
                        ? 'Sending...'
                        : supportModalType === 'refund'
                        ? 'Submit Refund Request'
                        : 'Submit Issue Report'}
                    </span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
