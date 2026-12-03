
import { useState, useId, useEffect } from 'react'
import {
  Check,
  X,
  ShoppingBag,
  ShieldCheck,
  Moon,
  Sun,
  Layers,
  HelpCircle,
  Trash2,
  Plus,
  Minus,
  ShoppingCart,
  CreditCard,
  FileText,
  CheckCircle2,
  Box,
  Cpu,
  RotateCcw,
  Wrench,
  Star,
  Eye,
  Pencil,
  MessageSquare,
  Camera,
  ChevronLeft,
  ChevronRight
} from 'lucide-react'
import { Hero3DViewer } from './components/Hero3DViewer'
import { InteractiveTiltCard } from './components/InteractiveTiltCard'
import { AdminPrintQueue } from './components/AdminPrintQueue'
import { OrderTrackingPage } from './components/OrderTrackingPage'
import { WallSystemCardStack } from './components/WallSystemCardStack'
import { DirectFeedbackModal } from './components/DirectFeedbackModal'
import { PolicyPages, type PolicyPageId } from './components/PolicyPages'
import type {
  DysonModel,
  Product,
  MaterialOption,
  FilamentColor,
  InfillOption,
  CartItem,
  ProductCollection,
  PrintJobStatus,
  PrintQueueOrder,
  ProductReview,
  MakerFeedback,
  QueueStatusSummary
} from './types'
import {
  DYSON_MODELS,
  MATERIALS,
  FILAMENT_COLORS,
  INFILL_OPTIONS,
  PRODUCTS,
  WALL_SYSTEM_KITS,
  COLLECTIONS
} from './data/products'
import { Logo } from './components/Logo'
import { initiateCheckout } from './services/checkout'
import {
  computeQueueStatus,
  consumePendingCheckoutCart,
  createOrderFromCart,
  generateSimulatedOrder,
  getNextAvailableBatch,
  loadManualPause,
  loadQueueOrders,
  saveManualPause,
  saveQueueOrders,
  updateOrderInList,
  fetchPublicQueueStatus,
  fetchAdminQueueData,
  postAdminQueueAction
} from './services/printQueue'
import {
  fetchAdminCatalogProducts,
  fetchStorefrontProducts,
  postAdminCatalogAction,
} from './services/catalog'
import {
  compressReviewPhoto,
  fetchReviewsFromSupabase,
  getLiveProductRating,
  getReviewsForProduct,
  insertFeedbackToSupabase,
  insertReviewToSupabase,
  loadMakerFeedback,
  loadUserReviews,
  saveMakerFeedback,
  saveUserReviews
} from './services/feedbackAndReviews'

interface CollectionThemeConfig {
  name: ProductCollection
  badgeLabel: string
  containerBg: string
  containerBorder: string
  gridColor: string
  glow1: string
  glow2: string
  badgePill: string
  tabActive: string
  tabActiveIcon: string
  tabActiveCount: string
  tabInactive: string
  controlBg: string
  controlBorder: string
  searchFocus: string
  categoryActive: string
  modelPillActive: string
  cardHoverBorder: string
  cardCta: string
  accentText: string
}

const COLLECTION_THEMES: Record<ProductCollection, CollectionThemeConfig> = {
  Household: {
    name: 'Household',
    badgeLabel: 'Sage Living • Calibrated Care',
    containerBg: 'bg-[#f4f7f4] dark:bg-gradient-to-b dark:from-[#111915] dark:via-[#0c1310] dark:to-[#080d0b]',
    containerBorder: 'border-[#cbd5cc] dark:border-emerald-900/50',
    gridColor: '#52796f',
    glow1: 'bg-emerald-600/15 dark:bg-emerald-500/12',
    glow2: 'bg-teal-600/10 dark:bg-teal-500/10',
    badgePill: 'bg-emerald-100/90 dark:bg-emerald-950/80 border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300',
    tabActive: 'bg-[#3b5e4c] text-white shadow-md ring-2 ring-[#52796f] scale-[1.01]',
    tabActiveIcon: 'bg-[#284134] text-emerald-200',
    tabActiveCount: 'bg-white/20 text-white',
    tabInactive: 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-white hover:bg-stone-200/60 dark:hover:bg-stone-800/50',
    controlBg: 'bg-white/95 dark:bg-[#121c17]/90',
    controlBorder: 'border-emerald-200/80 dark:border-emerald-900/50',
    searchFocus: 'focus:border-emerald-600 focus:ring-emerald-500',
    categoryActive: 'bg-[#3b5e4c] text-white shadow-xs',
    modelPillActive: 'bg-[#3b5e4c] text-white font-bold shadow-xs ring-2 ring-[#709782]',
    cardHoverBorder: 'hover:border-emerald-600/50 dark:hover:border-emerald-500/50',
    cardCta: 'bg-[#335645] hover:bg-[#284436] dark:bg-[#3b5e4c] dark:hover:bg-[#48725d] text-white',
    accentText: 'text-emerald-700 dark:text-emerald-400',
  },
  Workshop: {
    name: 'Workshop',
    badgeLabel: 'DeWalt-Grade Industrial • High Load PETG',
    containerBg: 'bg-[#fbfaf3] dark:bg-gradient-to-b dark:from-[#1c180c] dark:via-[#131109] dark:to-[#0a0805]',
    containerBorder: 'border-amber-300/80 dark:border-amber-600/35',
    gridColor: '#eab308',
    glow1: 'bg-yellow-500/15 dark:bg-yellow-500/12',
    glow2: 'bg-amber-500/12 dark:bg-amber-600/10',
    badgePill: 'bg-yellow-400/20 dark:bg-yellow-950/80 border-yellow-500/40 dark:border-yellow-600/60 text-yellow-900 dark:text-yellow-300',
    tabActive: 'bg-yellow-400 text-zinc-950 font-extrabold shadow-md ring-2 ring-yellow-500 scale-[1.01]',
    tabActiveIcon: 'bg-zinc-950 text-yellow-400 font-black',
    tabActiveCount: 'bg-zinc-950/20 text-zinc-950',
    tabInactive: 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-amber-100/50 dark:hover:bg-zinc-800/50',
    controlBg: 'bg-white/95 dark:bg-[#1a170f]/90',
    controlBorder: 'border-amber-300/70 dark:border-amber-900/50',
    searchFocus: 'focus:border-yellow-500 focus:ring-yellow-400',
    categoryActive: 'bg-yellow-400 text-zinc-950 font-bold shadow-xs',
    modelPillActive: 'bg-yellow-400 text-zinc-950 font-bold shadow-xs ring-2 ring-yellow-500',
    cardHoverBorder: 'hover:border-yellow-500/60 dark:hover:border-yellow-400/60',
    cardCta: 'bg-yellow-400 hover:bg-yellow-300 text-zinc-950 font-extrabold shadow-sm',
    accentText: 'text-amber-700 dark:text-yellow-400',
  },
  Gaming: {
    name: 'Gaming',
    badgeLabel: 'Battlestation Cyber • Zero-Drag Velocity',
    containerBg: 'bg-[#f0f6ff] dark:bg-gradient-to-br dark:from-[#08152c] dark:via-[#050f20] dark:to-[#030914]',
    containerBorder: 'border-blue-200/90 dark:border-blue-800/40',
    gridColor: '#2563eb',
    glow1: 'bg-blue-600/20 dark:bg-blue-500/18',
    glow2: 'bg-cyan-500/18 dark:bg-cyan-400/14',
    badgePill: 'bg-blue-100/90 dark:bg-blue-950/80 border-blue-300 dark:border-blue-800 text-blue-800 dark:text-blue-300',
    tabActive: 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white font-extrabold shadow-md shadow-blue-600/30 ring-2 ring-blue-400 scale-[1.01]',
    tabActiveIcon: 'bg-zinc-950 text-cyan-300',
    tabActiveCount: 'bg-white/20 text-white',
    tabInactive: 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-blue-100/50 dark:hover:bg-zinc-800/50',
    controlBg: 'bg-white/95 dark:bg-[#0c1629]/90',
    controlBorder: 'border-blue-200/80 dark:border-blue-900/50',
    searchFocus: 'focus:border-blue-500 focus:ring-blue-400',
    categoryActive: 'bg-gradient-to-r from-blue-600 to-cyan-600 text-white font-semibold shadow-xs',
    modelPillActive: 'bg-blue-600 text-white font-bold shadow-xs ring-2 ring-blue-400',
    cardHoverBorder: 'hover:border-blue-500/60 dark:hover:border-blue-400/60',
    cardCta: 'bg-blue-600 hover:bg-blue-500 text-white font-bold shadow-sm shadow-blue-600/25',
    accentText: 'text-blue-600 dark:text-cyan-400',
  },
  Travel: {
    name: 'Travel',
    badgeLabel: 'Luxury Cockpit & Transit • 75°C Heat Proof',
    containerBg: 'bg-[#f9f7fd] dark:bg-gradient-to-b dark:from-[#180f2d] dark:via-[#0e091b] dark:to-[#07050e]',
    containerBorder: 'border-purple-200/90 dark:border-purple-800/40',
    gridColor: '#8b5cf6',
    glow1: 'bg-purple-600/18 dark:bg-purple-600/16',
    glow2: 'bg-violet-500/14 dark:bg-violet-500/12',
    badgePill: 'bg-purple-100/90 dark:bg-purple-950/80 border-purple-300 dark:border-purple-800 text-purple-800 dark:text-purple-300',
    tabActive: 'bg-purple-700 dark:bg-purple-600 text-white font-extrabold shadow-md shadow-purple-700/25 ring-2 ring-purple-400 scale-[1.01]',
    tabActiveIcon: 'bg-zinc-950 text-purple-300',
    tabActiveCount: 'bg-white/20 text-white',
    tabInactive: 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-purple-100/50 dark:hover:bg-zinc-800/50',
    controlBg: 'bg-white/95 dark:bg-[#160f24]/90',
    controlBorder: 'border-purple-200/80 dark:border-purple-900/50',
    searchFocus: 'focus:border-purple-500 focus:ring-purple-400',
    categoryActive: 'bg-purple-700 dark:bg-purple-600 text-white font-semibold shadow-xs',
    modelPillActive: 'bg-purple-700 text-white font-bold shadow-xs ring-2 ring-purple-400',
    cardHoverBorder: 'hover:border-purple-500/60 dark:hover:border-purple-400/60',
    cardCta: 'bg-purple-700 hover:bg-purple-600 dark:bg-purple-600 dark:hover:bg-purple-500 text-white font-bold shadow-sm shadow-purple-700/20',
    accentText: 'text-purple-700 dark:text-purple-400',
  },
}

export function App() {
  // Theme state: auto-detect system preference with localStorage persistence
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem('modus-theme')
    if (saved) return saved === 'dark'
    return typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
  })

  // Collection and Dyson Model Filter state
  const [activeCollection, setActiveCollection] = useState<ProductCollection>('Workshop')
  const activeTheme = COLLECTION_THEMES[activeCollection]
  const [selectedSubcategory, setSelectedSubcategory] = useState<string>('all')
  const [selectedModel, setSelectedModel] = useState<DysonModel>('Dyson V15 Detect')
  const [onlyCompatible, setOnlyCompatible] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [sortBy, setSortBy] = useState<'recommended' | 'price-asc' | 'price-desc' | 'time'>('recommended')

  // Modals & Drawers state
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null)
  const [customizingProduct, setCustomizingProduct] = useState<Product | null>(null)
  const [editingCartItemId, setEditingCartItemId] = useState<string | null>(null)
  const [isCartOpen, setIsCartOpen] = useState(false)
  const [isModelFinderOpen, setIsModelFinderOpen] = useState(false)
  const [isGuidelinesOpen, setIsGuidelinesOpen] = useState(false)
  const [orderConfirmed, setOrderConfirmed] = useState<{
    id: string
    total: number
    count: number
    shipping: number
    subtotal: number
    payload?: any
  } | null>(null)
  const [showStripePayload, setShowStripePayload] = useState(false)
  const [isCheckingOut, setIsCheckingOut] = useState(false)

  // Print Queue, Rolling 24h Batch Cap & /admin View state
  const [isAdminView, setIsAdminView] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false
    return (
      window.location.pathname.endsWith('/admin') ||
      window.location.search.includes('admin=1') ||
      window.location.hash === '#/admin'
    )
  })
  const [queueOrders, setQueueOrders] = useState<PrintQueueOrder[]>(() => loadQueueOrders())
  const [manualQueuePause, setManualQueuePause] = useState<boolean>(() => loadManualPause())
  const [remoteQueueStatus, setRemoteQueueStatus] = useState<QueueStatusSummary | null>(null)
  const [adminPasscode, setAdminPasscode] = useState<string>(() =>
    typeof window !== 'undefined' ? localStorage.getItem('forma_admin_passcode') || '' : ''
  )
  const queueStatus = remoteQueueStatus || computeQueueStatus(queueOrders, manualQueuePause)

  // Hydrate live public queue status & Supabase reviews on initial mount
  useEffect(() => {
    fetchPublicQueueStatus().then((status) => {
      if (status) setRemoteQueueStatus(status)
    })
    fetchReviewsFromSupabase().then((remoteReviews) => {
      if (remoteReviews && remoteReviews.length > 0) {
        setUserReviews(remoteReviews)
      }
    })
    fetchStorefrontProducts().then((remoteProducts) => {
      if (remoteProducts.length > 0) {
        setCatalogProducts(remoteProducts)
      }
    })
  }, [])

  // Hydrate /admin orders & Maker Inbox from Supabase via Vercel /api/queue?admin=1
  useEffect(() => {
    if (!isAdminView) return
    fetchAdminQueueData(adminPasscode).then((data) => {
      if (data.unauthorized && typeof window !== 'undefined') {
        const entered = window.prompt('Enter Admin Passcode for Forma Print Queue:')
        if (entered !== null) {
          localStorage.setItem('forma_admin_passcode', entered)
          setAdminPasscode(entered)
        }
        return
      }
      if (data.configured) {
        if (data.orders) setQueueOrders(data.orders)
        if (data.feedbackItems) setMakerFeedback(data.feedbackItems)
        if (data.queueStatus) setRemoteQueueStatus(data.queueStatus)
      }
    })
    fetchAdminCatalogProducts(adminPasscode).then((cat) => {
      if (cat.configured && cat.products.length > 0) {
        setCatalogProducts(cat.products)
      }
    })
  }, [isAdminView, adminPasscode])

  useEffect(() => {
    saveQueueOrders(queueOrders)
  }, [queueOrders])

  useEffect(() => {
    saveManualPause(manualQueuePause)
  }, [manualQueuePause])

  // Product Reviews & Direct Maker Feedback state
  const [userReviews, setUserReviews] = useState<ProductReview[]>(() => loadUserReviews())
  const [makerFeedback, setMakerFeedback] = useState<MakerFeedback[]>(() => loadMakerFeedback())
  const [isFeedbackOpen, setIsFeedbackOpen] = useState(false)
  const [catalogProducts, setCatalogProducts] = useState<Product[]>(PRODUCTS)
  const [trackedOrderId, setTrackedOrderId] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null
    const params = new URLSearchParams(window.location.search)
    const track = params.get('track')
    if (track) return track.trim().toUpperCase()
    const hash = window.location.hash
    if (hash.startsWith('#/order/')) {
      return decodeURIComponent(hash.slice('#/order/'.length)).trim().toUpperCase()
    }
    return null
  })
  const [activePolicyPage, setActivePolicyPage] = useState<PolicyPageId | null>(() => {
    if (typeof window === 'undefined') return null
    const h = window.location.hash
    if (h === '#/pages/contact') return 'contact'
    if (h === '#/policies/privacy-policy') return 'privacy-policy'
    if (h === '#/policies/refund-policy') return 'refund-policy'
    if (h === '#/policies/terms-of-service') return 'terms-of-service'
    return null
  })

  const navigateToPolicyPage = (page: PolicyPageId | null) => {
    setActivePolicyPage(page)
    if (typeof window !== 'undefined') {
      if (page === 'contact') window.location.hash = '#/pages/contact'
      else if (page) window.location.hash = `#/policies/${page}`
      else window.history.replaceState({}, document.title, window.location.pathname + window.location.search)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }
  const [quickViewTab, setQuickViewTab] = useState<'overview' | 'reviews'>('overview')
  const [quickViewImageIndex, setQuickViewImageIndex] = useState(0)
  const [reviewRating, setReviewRating] = useState(5)
  const [reviewAuthor, setReviewAuthor] = useState('')
  const [reviewTitle, setReviewTitle] = useState('')
  const [reviewComment, setReviewComment] = useState('')
  const [reviewPhotos, setReviewPhotos] = useState<string[]>([])
  const [isCompressingPhotos, setIsCompressingPhotos] = useState(false)
  const [reviewSubmitted, setReviewSubmitted] = useState(false)
  const [lightboxPhoto, setLightboxPhoto] = useState<string | null>(null)

  useEffect(() => {
    saveUserReviews(userReviews)
  }, [userReviews])

  useEffect(() => {
    saveMakerFeedback(makerFeedback)
  }, [makerFeedback])

  // Customizer form state
  const [selectedMaterial, setSelectedMaterial] = useState<MaterialOption>(MATERIALS[0])
  const [selectedColor, setSelectedColor] = useState<FilamentColor>(FILAMENT_COLORS[0])
  const [selectedInfill, setSelectedInfill] = useState<InfillOption>(INFILL_OPTIONS[0])
  const [customQuantity, setCustomQuantity] = useState(1)
  // Per-product color selection for individual DeWalt catalog items (Matte Black / DeWalt Yellow)
  const [selectedCatalogColors, setSelectedCatalogColors] = useState<Record<string, FilamentColor>>({})

  // Cart state
  const [cart, setCart] = useState<CartItem[]>([
    {
      cartId: 'item-demo-1',
      productId: 'dual-tool-dock',
      product: PRODUCTS[0],
      material: MATERIALS[0],
      color: FILAMENT_COLORS[0],
      infill: INFILL_OPTIONS[0],
      selectedModel: 'Dyson V15 Detect',
      quantity: 1,
      unitPrice: 16.5,
    },
  ])

  // Model Finder Diagnostic state
  const [diagnosticStep, setDiagnosticStep] = useState<1 | 2>(1)

  // Unique IDs for accessibility
  const sortSelectId = useId()

  // Sync dark mode class to <html> and update localStorage
  useEffect(() => {
    const root = document.documentElement
    if (darkMode) {
      root.classList.add('dark')
      root.style.colorScheme = 'dark'
    } else {
      root.classList.remove('dark')
      root.style.colorScheme = 'light'
    }
    localStorage.setItem('modus-theme', darkMode ? 'dark' : 'light')
  }, [darkMode])

  // Listen to system OS dark mode preference changes
  useEffect(() => {
    if (!window.matchMedia) return
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
    const handleChange = (e: MediaQueryListEvent) => {
      const saved = localStorage.getItem('modus-theme')
      // Only auto-switch if user hasn't explicitly set a preference override
      if (!saved) {
        setDarkMode(e.matches)
      }
    }
    mediaQuery.addEventListener('change', handleChange)
    return () => mediaQuery.removeEventListener('change', handleChange)
  }, [])

  // Check for Stripe return URL params (?order=success&session_id=...)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const orderStatus = params.get('order')
    const sessionId = params.get('session_id')

    if (orderStatus === 'success') {
      const shortId = sessionId ? `STRIPE-${sessionId.slice(-6).toUpperCase()}` : `MOD-${Math.floor(10000 + Math.random() * 90000)}`
      const pending = consumePendingCheckoutCart()
      if (pending) {
        const newOrder = createOrderFromCart(pending.cart, {
          orderId: shortId,
          stripeSessionId: sessionId || undefined,
          batch: pending.batch,
        })
        setQueueOrders((prev) => {
          if (prev.some((o) => o.id === newOrder.id)) return prev
          return [newOrder, ...prev]
        })
      }
      setOrderConfirmed({
        id: shortId,
        total: 0,
        count: pending?.cart.reduce((s, i) => s + i.quantity, 0) || 1,
        shipping: 0,
        subtotal: 0,
        payload: {
          status: 'paid_verified',
          stripeSessionId: sessionId,
          batch: pending?.batch || 'batch_1',
          note: 'Payment successfully processed through Stripe Checkout.',
        },
      })
      setCart([])
      // Clean query parameters from URL without reloading
      window.history.replaceState({}, document.title, window.location.pathname)

      // Confirm directly with backend (verifies Stripe session, persists to Supabase, and sends email)
      if (sessionId && sessionId.startsWith('cs_')) {
        fetch('/api/confirm-order', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ sessionId }),
        })
          .then(async (r) => {
            const data = await r.json().catch(() => ({}))
            return { status: r.status, ok: r.ok, data }
          })
          .then((res) => {
            setOrderConfirmed((prev) =>
              prev
                ? {
                    ...prev,
                    id: res.data?.orderId || prev.id,
                    total: res.data?.total ?? prev.total,
                    shipping: res.data?.shippingCost ?? prev.shipping,
                    subtotal: res.data?.subtotal ?? prev.subtotal,
                    payload: {
                      ...prev.payload,
                      batch: res.data?.batch || prev.payload?.batch,
                      backendSync: res.ok
                        ? {
                            savedToQueue: true,
                            alreadyRecorded: Boolean(res.data?.alreadyRecorded),
                            makerEmail: res.data?.makerEmailResult || 'skipped_or_sent_by_webhook',
                          }
                        : {
                            savedToQueue: false,
                            httpStatus: res.status,
                            error: res.data?.error || 'Confirm order failed',
                          },
                    },
                  }
                : prev
            )
            return fetch('/api/queue')
          })
          .then((r) => (r && r.ok ? r.json() : null))
          .then((qData) => {
            if (qData?.configured) {
              if (qData.queueStatus) setRemoteQueueStatus(qData.queueStatus)
              if (Array.isArray(qData.orders)) setQueueOrders(qData.orders)
            }
          })
          .catch((err) => {
            setOrderConfirmed((prev) =>
              prev
                ? {
                    ...prev,
                    payload: {
                      ...prev.payload,
                      backendSync: { savedToQueue: false, error: err?.message || 'Network error' },
                    },
                  }
                : prev
            )
          })
      }
    }
  }, [])

  // Keyboard navigation: Escape key closes modals and drawers
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (lightboxPhoto) setLightboxPhoto(null)
        else if (isFeedbackOpen) setIsFeedbackOpen(false)
        else if (quickViewProduct) setQuickViewProduct(null)
        else if (customizingProduct) {
          setCustomizingProduct(null)
          if (editingCartItemId) {
            setEditingCartItemId(null)
            setIsCartOpen(true)
          }
        }
        else if (isCartOpen) setIsCartOpen(false)
        else if (isModelFinderOpen) setIsModelFinderOpen(false)
        else if (isGuidelinesOpen) setIsGuidelinesOpen(false)
        else if (orderConfirmed) setOrderConfirmed(null)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [lightboxPhoto, isFeedbackOpen, quickViewProduct, customizingProduct, editingCartItemId, isCartOpen, isModelFinderOpen, isGuidelinesOpen, orderConfirmed])

  // Lock background page scroll when bottom drawers are open so scroll stays local to the drawer
  useEffect(() => {
    if (quickViewProduct || customizingProduct) {
      const prevOverflow = document.body.style.overflow
      document.body.style.overflow = 'hidden'
      return () => {
        document.body.style.overflow = prevOverflow
      }
    }
  }, [quickViewProduct, customizingProduct])

  // Feature flag: set true to re-enable filament color, material & strength customization (e.g. brand-matched colors)
  const ENABLE_CUSTOMIZER = false

  // Direct Add to Cart with standard workshop spec (used when full customizer is disabled)
  const handleQuickAddToCart = (product: Product) => {
    const defaultMaterial =
      MATERIALS.find(
        (m) => m.code === product.printSpecs.recommendedMaterial || m.name === product.printSpecs.recommendedMaterial
      ) || MATERIALS[0]
    const chosenColor =
      product.category === 'Wall System Kits'
        ? FILAMENT_COLORS[0]
        : (selectedCatalogColors[product.id] || FILAMENT_COLORS[0])
    const defaultInfill = INFILL_OPTIONS[0]
    const modelForCart =
      product.collection === 'Household'
        ? (selectedModel === 'All Models' ? 'Dyson V15 Detect' : selectedModel)
        : (product.compatibleModels[0] || 'Universal Standard')

    setCart((prev) => {
      const existing = prev.find(
        (item) => item.productId === product.id && item.color.id === chosenColor.id
      )
      if (existing) {
        return prev.map((item) =>
          item.cartId === existing.cartId
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      }
      const newItem: CartItem = {
        cartId: `cart-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        productId: product.id,
        product,
        material: defaultMaterial,
        color: chosenColor,
        infill: defaultInfill,
        selectedModel: modelForCart,
        quantity: 1,
        unitPrice: product.basePrice,
      }
      return [newItem, ...prev]
    })
    setIsCartOpen(true)
  }

  // Open customizer for a specific product
  const handleOpenCustomizer = (product: Product) => {
    setEditingCartItemId(null)
    setCustomizingProduct(product)
    // Preset recommended material
    const matchedMat =
      MATERIALS.find(
        (m) => m.code === product.printSpecs.recommendedMaterial || m.name === product.printSpecs.recommendedMaterial
      ) || MATERIALS[0]
    setSelectedMaterial(matchedMat)
    setSelectedColor(FILAMENT_COLORS[0])
    setSelectedInfill(INFILL_OPTIONS[0])
    setCustomQuantity(1)
  }

  // Open customizer to re-configure an existing cart item
  const handleEditCartItem = (item: CartItem) => {
    setEditingCartItemId(item.cartId)
    setCustomizingProduct(item.product)
    setSelectedMaterial(item.material)
    setSelectedColor(item.color)
    setSelectedInfill(item.infill)
    setCustomQuantity(item.quantity)
    if (item.product.collection === 'Household' && DYSON_MODELS.includes(item.selectedModel as any)) {
      setSelectedModel(item.selectedModel as DysonModel)
    }
    setIsCartOpen(false)
  }

  // Close customizer modal, restoring cart if editing
  const handleCloseCustomizer = () => {
    const wasEditing = editingCartItemId !== null
    setCustomizingProduct(null)
    setEditingCartItemId(null)
    if (wasEditing) {
      setIsCartOpen(true)
    }
  }

  // Calculate live price for customizer
  const calculateCustomPrice = (product: Product, material: MaterialOption, infill: InfillOption) => {
    const base = product.basePrice * material.priceMultiplier
    return Number((base + infill.priceOffset).toFixed(2))
  }

  // Calculate live print time & weight
  const calculateTelemetry = (product: Product, material: MaterialOption, infill: InfillOption) => {
    const weight = Math.round(product.printSpecs.weightGrams * (infill.percentage / 25 * 0.4 + 0.6))
    const minutes = Math.round(product.printSpecs.printTimeMinutes * infill.timeMultiplier * (material.id === 'tpu_95a' ? 1.4 : 1.0))
    const hours = Math.floor(minutes / 60)
    const mins = minutes % 60
    return {
      weightGrams: weight,
      timeFormatted: `${hours}h ${mins}m`,
      minutes,
    }
  }

  // Add customized item to cart or update existing cart item
  const handleAddToCart = () => {
    if (!customizingProduct) return
    const unitPrice = calculateCustomPrice(customizingProduct, selectedMaterial, selectedInfill)
    const modelForCart =
      customizingProduct.collection === 'Household'
        ? (selectedModel === 'All Models' ? 'Dyson V15 Detect' : selectedModel)
        : (customizingProduct.compatibleModels[0] || 'Universal Standard')

    if (editingCartItemId) {
      // Update existing item in cart
      setCart(prev =>
        prev.map(item => {
          if (item.cartId === editingCartItemId) {
            return {
              ...item,
              material: selectedMaterial,
              color: selectedColor,
              infill: selectedInfill,
              selectedModel: modelForCart,
              quantity: customQuantity,
              unitPrice,
            }
          }
          return item
        })
      )
      setEditingCartItemId(null)
    } else {
      // Add new item to cart
      const newItem: CartItem = {
        cartId: `cart-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        productId: customizingProduct.id,
        product: customizingProduct,
        material: selectedMaterial,
        color: selectedColor,
        infill: selectedInfill,
        selectedModel: modelForCart,
        quantity: customQuantity,
        unitPrice,
      }
      setCart(prev => [newItem, ...prev])
    }
    setCustomizingProduct(null)
    setIsCartOpen(true)
  }

  // Update item quantity in cart
  const updateQuantity = (cartId: string, delta: number) => {
    setCart(prev =>
      prev
        .map(item => {
          if (item.cartId === cartId) {
            const next = item.quantity + delta
            return next > 0 ? { ...item, quantity: next } : null
          }
          return item
        })
        .filter((item): item is CartItem => item !== null)
    )
  }

  // Cart totals
  const cartSubtotal = cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0)
  const cartTotalItems = cart.reduce((sum, item) => sum + item.quantity, 0)
  const freeShippingThreshold = 35
  const freeShippingMet = cartSubtotal >= freeShippingThreshold
  const shippingCost = cartTotalItems === 0 ? 0 : freeShippingMet ? 0 : 4.99
  const orderTotal = cartSubtotal + shippingCost

  // Household subcategories
  const HOUSEHOLD_SUBCATEGORIES = [
    { id: 'all', label: 'All Household' },
    { id: 'dyson', label: 'Dyson Accessories' },
    { id: 'home', label: 'Home Essentials' },
  ] as const

  // Workshop / DeWalt catalog categories
  const WORKSHOP_CATEGORIES = [
    { id: 'all', label: 'All Items' },
    { id: 'battery', label: 'Battery Holders' },
    { id: 'tool-specific', label: 'Tool-Specific' },
    { id: 'wall-panels', label: 'Wall Panels' },
    { id: 'misc', label: 'Miscellaneous' },
  ] as const

  const matchesWorkshopCategory = (product: Product, categoryId: string): boolean => {
    if (categoryId === 'all') return true
    if (categoryId === 'battery') return product.category === 'Battery & Charger Storage'
    if (categoryId === 'tool-specific') return product.category === 'Power Tool Add-Ons'
    if (categoryId === 'wall-panels') return product.category === 'Wall System Expansion'
    if (categoryId === 'misc') {
      return (
        product.category !== 'Battery & Charger Storage' &&
        product.category !== 'Power Tool Add-Ons' &&
        product.category !== 'Wall System Expansion'
      )
    }
    return true
  }

  // Filter products by active collection
  const collectionProducts = catalogProducts.filter((p) => p.collection === activeCollection && p.active !== false)

  const filteredProducts = collectionProducts.filter(product => {
    // Workshop category filtering
    if (activeCollection === 'Workshop') {
      if (!matchesWorkshopCategory(product, selectedSubcategory)) {
        return false
      }
    }

    // Household subcategory filtering
    if (activeCollection === 'Household') {
      if (selectedSubcategory === 'dyson' && product.subCollection !== 'Dyson Precision') {
        return false
      }
      if (selectedSubcategory === 'home' && product.subCollection === 'Dyson Precision') {
        return false
      }

      // Dyson Model compatibility check (revealed & active only when in Household and in Dyson Accessories subcategory)
      if (selectedSubcategory === 'dyson' && selectedModel !== 'All Models') {
        const isCompatible = product.compatibleModels.includes(selectedModel)
        if (onlyCompatible && !isCompatible) return false
      }
    }

    // Search query
    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase()
      const matchName = product.name.toLowerCase().includes(q)
      const matchDesc = product.description.toLowerCase().includes(q)
      const matchSummary = product.summary?.toLowerCase().includes(q) || false
      const matchCat = product.category.toLowerCase().includes(q)
      if (!matchName && !matchDesc && !matchSummary && !matchCat) return false
    }

    return true
  }).sort((a, b) => {
    if (sortBy === 'price-asc') return a.basePrice - b.basePrice
    if (sortBy === 'price-desc') return b.basePrice - a.basePrice
    if (sortBy === 'time') return a.printSpecs.printTimeMinutes - b.printSpecs.printTimeMinutes
    return b.rating - a.rating // recommended
  })

  // Model Diagnostic resolver
  const handleDiagnosticSelect = (battery: 'screw' | 'click', display: 'lcd' | 'led' | 'none') => {
    if (battery === 'screw') {
      setSelectedModel('Dyson V8 / V7')
    } else if (display === 'lcd') {
      setSelectedModel('Dyson V15 Detect')
    } else {
      setSelectedModel('Dyson V10 Cyclone')
    }
    setIsModelFinderOpen(false)
    setDiagnosticStep(1)
  }

  if (isAdminView) {
    return (
      <AdminPrintQueue
        orders={queueOrders}
        queueStatus={queueStatus}
        feedbackItems={makerFeedback}
        catalogProducts={catalogProducts}
        onBulkImportCatalog={async (imported) => {
          const res = await postAdminCatalogAction({ action: 'bulk_upsert', products: imported }, adminPasscode)
          if (res.ok && Array.isArray(res.products)) {
            setCatalogProducts(res.products)
          }
          return res
        }}
        onToggleProductActive={async (id, active) => {
          setCatalogProducts((prev) => prev.map((p) => (p.id === id ? { ...p, active } : p)))
          await postAdminCatalogAction({ action: 'toggle_active', id, active }, adminPasscode)
        }}
        onDeleteProduct={async (id) => {
          setCatalogProducts((prev) => prev.filter((p) => p.id !== id))
          await postAdminCatalogAction({ action: 'delete', id }, adminPasscode)
        }}
        onToggleFeedbackStatus={(feedbackId: string) => {
          const current = makerFeedback.find((f) => f.id === feedbackId)
          const nextStatus = current?.status === 'unread' ? 'resolved' : 'unread'
          setMakerFeedback((prev) =>
            prev.map((f) => (f.id === feedbackId ? { ...f, status: nextStatus } : f))
          )
          postAdminQueueAction({ action: 'toggle_feedback_status', feedbackId, status: nextStatus }, adminPasscode)
        }}
        onUpdateStatus={(orderId: string, status: PrintJobStatus, trackingNumber?: string) => {
          setQueueOrders((prev) => {
            const next = updateOrderInList(prev, orderId, status, trackingNumber)
            setRemoteQueueStatus(computeQueueStatus(next, manualQueuePause))
            return next
          })
          postAdminQueueAction({ action: 'update_status', orderId, status, trackingNumber }, adminPasscode)
        }}
        onUpdateBambuTimer={(orderId: string, remainingMinutes: number, progressPercent?: number) => {
          const etaIso =
            remainingMinutes > 0 ? new Date(Date.now() + remainingMinutes * 60_000).toISOString() : undefined
          setQueueOrders((prev) =>
            prev.map((o) =>
              o.id === orderId
                ? {
                    ...o,
                    bambuRemainingMinutes: remainingMinutes,
                    printEtaAt: etaIso,
                    bambuProgress: progressPercent ?? o.bambuProgress,
                    bambuUpdatedAt: new Date().toISOString(),
                  }
                : o
            )
          )
          postAdminQueueAction(
            { action: 'update_bambu_timer', orderId, remainingMinutes, progressPercent },
            adminPasscode
          )
        }}
        onToggleManualPause={() => {
          const nextPause = !manualQueuePause
          setManualQueuePause(nextPause)
          setRemoteQueueStatus(computeQueueStatus(queueOrders, nextPause))
          postAdminQueueAction({ action: 'toggle_manual_pause', manualPause: nextPause }, adminPasscode)
        }}
        onSimulateOrder={() => {
          const nextBatch = getNextAvailableBatch(queueStatus)
          if (!nextBatch) return
          const sim = generateSimulatedOrder(nextBatch)
          setQueueOrders((prev) => {
            const next = [sim, ...prev]
            setRemoteQueueStatus(computeQueueStatus(next, manualQueuePause))
            return next
          })
          postAdminQueueAction({ action: 'insert_order', order: sim }, adminPasscode)
        }}
        onClearShipped={() => {
          setQueueOrders((prev) => {
            const next = prev.filter((o) => o.status !== 'shipped')
            setRemoteQueueStatus(computeQueueStatus(next, manualQueuePause))
            return next
          })
          postAdminQueueAction({ action: 'clear_shipped' }, adminPasscode)
        }}
        onExitAdmin={() => {
          setIsAdminView(false)
          if (window.location.search.includes('admin=1') || window.location.hash === '#/admin') {
            window.history.replaceState({}, document.title, window.location.pathname)
          }
        }}
      />
    )
  }

  if (trackedOrderId !== null) {
    return (
      <OrderTrackingPage
        initialOrderId={trackedOrderId}
        onBackToStore={() => {
          setTrackedOrderId(null)
          window.history.replaceState({}, document.title, window.location.pathname)
        }}
        onSelectProduct={(productId) => {
          setTrackedOrderId(null)
          window.history.replaceState({}, document.title, window.location.pathname)
          const found = catalogProducts.find((p) => p.id === productId)
          if (found) {
            setActiveCollection(found.collection)
            setQuickViewProduct(found)
          }
        }}
      />
    )
  }

  if (activePolicyPage) {
    return (
      <>
        <PolicyPages
          activePage={activePolicyPage}
          onNavigatePage={(page) => navigateToPolicyPage(page)}
          onBackToStore={() => navigateToPolicyPage(null)}
          onOpenFeedbackModal={() => setIsFeedbackOpen(true)}
        />
        <DirectFeedbackModal
          isOpen={isFeedbackOpen}
          onClose={() => setIsFeedbackOpen(false)}
          products={PRODUCTS}
          onSubmitFeedback={(item) => setMakerFeedback((prev) => [item, ...prev])}
        />
      </>
    )
  }

  const smoothScrollToSection = (e: { preventDefault: () => void }, sectionId: string) => {
    e.preventDefault()
    const target = document.getElementById(sectionId)
    if (!target) return
    const headerOffset = 84
    const startY = window.scrollY
    const targetY = target.getBoundingClientRect().top + startY - headerOffset
    const distance = targetY - startY
    if (Math.abs(distance) < 2) return

    const duration = Math.min(900, Math.max(620, Math.abs(distance) * 0.45))
    const startTime = performance.now()
    const easeInOutQuart = (t: number) =>
      t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2

    const step = (now: number) => {
      const elapsed = now - startTime
      const progress = Math.min(elapsed / duration, 1)
      window.scrollTo(0, startY + distance * easeInOutQuart(progress))
      if (progress < 1) requestAnimationFrame(step)
    }
    requestAnimationFrame(step)
  }

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 flex flex-col font-sans transition-colors duration-200">
      {/* WCAG Skip to Main Content Link */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-cyan-600 focus:text-white focus:rounded-lg focus:shadow-xl focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-cyan-400 font-medium text-sm"
      >
        Skip to main content
      </a>

      {/* Main Header (Resend-inspired minimal obsidian nav) */}
      <header className="sticky top-0 z-30 bg-[#050507]/85 backdrop-blur-md border-b border-white/[0.06]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          {/* Logo & Identity */}
          <Logo size="md" showTagline={false} tone="light" />

          {/* Center Minimal Navigation */}
          <nav aria-label="Primary sections" className="hidden md:flex items-center gap-6 text-sm font-medium text-zinc-300">
            <a
              href="#wall-system-overview"
              onClick={(e) => smoothScrollToSection(e, 'wall-system-overview')}
              className="hover:text-white transition"
            >
              Wall System
            </a>
            <a
              href="#catalog-collections"
              onClick={(e) => smoothScrollToSection(e, 'catalog-collections')}
              className="hover:text-white transition"
            >
              Products
            </a>
            <a
              href="#our-approach"
              onClick={(e) => smoothScrollToSection(e, 'our-approach')}
              className="hover:text-white transition"
            >
              Our Approach
            </a>
            <a
              href="#faq"
              onClick={(e) => smoothScrollToSection(e, 'faq')}
              className="hover:text-white transition"
            >
              FAQ
            </a>
            <button
              type="button"
              onClick={() => navigateToPolicyPage('contact')}
              className="hover:text-white transition cursor-pointer"
            >
              Contact
            </button>
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-2">
            {/* Direct Maker Feedback Trigger */}
            <button
              type="button"
              onClick={() => setIsFeedbackOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-white/15 text-zinc-200 hover:text-white hover:bg-white/10 text-xs font-semibold transition cursor-pointer"
              title="Send feedback or custom part request directly to Luca"
            >
              <MessageSquare className="w-3.5 h-3.5 text-cyan-400" aria-hidden="true" />
              <span className="hidden sm:inline">Feedback</span>
            </button>

            {/* Dark/Light Mode Switcher */}
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="p-2 rounded-full border border-white/10 text-zinc-400 hover:text-white hover:bg-white/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 transition cursor-pointer"
              aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {darkMode ? <Sun className="w-4 h-4" aria-hidden="true" /> : <Moon className="w-4 h-4" aria-hidden="true" />}
            </button>

            {/* Cart Trigger */}
            <button
              onClick={() => setIsCartOpen(true)}
              className="relative flex items-center gap-2 px-4 py-1.5 rounded-full bg-white text-zinc-950 hover:bg-zinc-200 font-semibold text-xs sm:text-sm transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500"
              aria-label={`Open shopping cart with ${cartTotalItems} items`}
            >
              <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Cart</span>
              <span className="bg-zinc-900 text-white text-[11px] font-bold px-1.5 py-0.5 rounded-full" aria-live="polite">
                {cartTotalItems}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Landmark */}
      <main id="main-content" className="flex-1 w-full">
        {/* Resend-Inspired Obsidian Hero with Floating 3D Model */}
        <section
          aria-labelledby="hero-heading"
          className="relative w-full overflow-hidden bg-[#050507] text-white border-b border-white/[0.06]"
        >
          {/* Subtle Diagonal Volumetric Light Beams */}
          <div
            className="pointer-events-none absolute inset-0 opacity-70"
            style={{
              backgroundImage: [
                'radial-gradient(ellipse 55% 45% at 72% 45%, rgba(255, 255, 255, 0.06), transparent 70%)',
                'linear-gradient(158deg, transparent 36%, rgba(255, 255, 255, 0.035) 48%, transparent 56%)',
                'linear-gradient(158deg, transparent 58%, rgba(34, 211, 238, 0.03) 66%, transparent 74%)',
              ].join(', '),
            }}
            aria-hidden="true"
          />

          <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 py-12 sm:py-16 lg:py-20 relative z-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-6 items-center">
              {/* Left Column: Pill Badge, Editorial Serif Headline, Snappy Copy & CTAs */}
              <div className="lg:col-span-6 space-y-6">
                {/* Modular Wall System Pill */}
                <a
                  href="#wall-system-overview"
                  onClick={(e) => smoothScrollToSection(e, 'wall-system-overview')}
                  className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-amber-400/25 bg-amber-400/[0.06] hover:bg-amber-400/[0.1] text-xs font-medium text-amber-200 transition"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400" aria-hidden="true" />
                  <span>Forma Modular Wall System · Built for DeWalt 20V MAX</span>
                  <ChevronRight className="w-3.5 h-3.5 text-amber-400/80" aria-hidden="true" />
                </a>

                <div className="space-y-4">
                  <h1
                    id="hero-heading"
                    className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.06] text-white"
                  >
                    A better organized
                    <span className="block text-zinc-300">workshop starts here.</span>
                  </h1>
                  <p className="text-zinc-400 text-base sm:text-lg max-w-lg leading-relaxed">
                    Purpose-built modular storage for your tools, workspace, and the way you work. Build your wall organization system one piece at a time with Forma.
                  </p>
                </div>

                {/* Clean CTAs */}
                <div className="flex flex-wrap items-center gap-5 pt-1">
                  <a
                    href="#wall-system-overview"
                    onClick={(e) => smoothScrollToSection(e, 'wall-system-overview')}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-zinc-900 hover:bg-zinc-800 text-white border border-white/15 font-medium text-sm shadow-lg transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                  >
                    <span>Explore the System</span>
                  </a>

                  <a
                    href="#our-approach"
                    onClick={(e) => smoothScrollToSection(e, 'our-approach')}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-400 hover:text-white transition"
                  >
                    <span>Discover Forma</span>
                  </a>
                </div>
              </div>

              {/* Right Column: Frameless Floating 3D Model */}
              <div className="lg:col-span-6">
                <Hero3DViewer />
              </div>
            </div>
          </div>
        </section>

        {/* Value Proposition Section Directly Below Hero */}
        <section
          aria-labelledby="value-prop-heading"
          className="w-full bg-zinc-100/90 dark:bg-zinc-900 border-b border-zinc-200/90 dark:border-zinc-800 relative overflow-hidden py-10 sm:py-12 mb-8 shadow-xs dark:shadow-inner transition-colors duration-200"
        >
          {/* Subtle Industrial Background Grid & Radial Glow */}
          <div
            className="absolute inset-0 opacity-25 dark:opacity-15 bg-[radial-gradient(#0891b2_1px,transparent_1px)] dark:bg-[radial-gradient(#06b6d4_1px,transparent_1px)] [background-size:20px_20px] pointer-events-none"
            aria-hidden="true"
          />
          <div className="absolute -top-12 left-1/4 w-72 h-36 bg-amber-400/10 dark:bg-amber-500/10 rounded-full blur-3xl pointer-events-none" aria-hidden="true" />
          <div className="absolute -bottom-12 right-1/4 w-72 h-36 bg-cyan-400/10 dark:bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" aria-hidden="true" />

          <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10 space-y-6">
            <div className="text-center max-w-2xl mx-auto">
              <h2 id="value-prop-heading" className="text-2xl sm:text-3xl font-black tracking-tight text-zinc-900 dark:text-white">
                Designed around the way you work.
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <InteractiveTiltCard
                accent="amber"
                icon={<Layers className="w-5 h-5 sm:w-6 sm:h-6" aria-hidden="true" />}
                title="Modular by Design"
                description="Start with a small setup and expand your organization system as your workshop grows."
              />
              <InteractiveTiltCard
                accent="cyan"
                icon={<Wrench className="w-5 h-5 sm:w-6 sm:h-6" aria-hidden="true" />}
                title="Purpose-Built Storage"
                description="Tool-specific holders designed around real tools, not generic storage solutions."
              />
              <InteractiveTiltCard
                accent="violet"
                icon={<ShieldCheck className="w-5 h-5 sm:w-6 sm:h-6" aria-hidden="true" />}
                title="Thoughtful Engineering"
                description="Clean design, practical mounting, and a consistent attachment system across the Forma ecosystem."
              />
            </div>
          </div>
        </section>

        {/* ======================================================== */}
        {/* PRODUCT SYSTEM INTRODUCTION: ONE SYSTEM. ROOM TO GROW.   */}
        {/* ======================================================== */}
        <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 pb-8">
          <section
            id="wall-system-overview"
            aria-labelledby="wall-system-heading"
            className="rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-6 sm:p-10 lg:p-12 space-y-8 shadow-xs"
          >
            <div className="max-w-3xl space-y-3">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-600 dark:text-amber-400 text-xs font-bold tracking-wider uppercase">
                Forma Modular Wall System
              </span>
              <h2 id="wall-system-heading" className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-zinc-900 dark:text-white leading-tight">
                One system. Room to grow.
              </h2>
              <p className="text-base sm:text-lg text-zinc-600 dark:text-zinc-300 leading-relaxed">
                Forma brings your workshop organization together through a consistent modular wall system. Independently mounted panels create a flexible foundation for tool-specific holders and accessories. Start with the space you have. Add to it when you need more.
              </p>
            </div>

            {/* Interactive Woodworking Shop Card-Stack Showcase (Small / Medium / Large / XL) */}
            <WallSystemCardStack />

            {/* 4-Part Architecture Breakdown */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/60 p-5 space-y-2">
                <span className="text-[11px] font-bold tracking-widest uppercase text-amber-600 dark:text-amber-400">
                  01 · Base Panels
                </span>
                <h3 className="text-base font-bold text-zinc-900 dark:text-white">
                  Independent Square Panels
                </h3>
                <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                  Matte charcoal panels with slightly rounded corners, ~1/2&quot; wall clearance, and no physical connections between adjacent panels.
                </p>
              </div>

              <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/60 p-5 space-y-2">
                <span className="text-[11px] font-bold tracking-widest uppercase text-cyan-600 dark:text-cyan-400">
                  02 · Mounting Hardware
                </span>
                <h3 className="text-base font-bold text-zinc-900 dark:text-white">
                  Wall-Mounted Foundation
                </h3>
                <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                  Supplied structural mounting hardware engineered for reliable wall installation. Final specs are currently in validation.
                </p>
              </div>

              <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/60 p-5 space-y-2">
                <span className="text-[11px] font-bold tracking-widest uppercase text-violet-600 dark:text-violet-400">
                  03 · Attachments
                </span>
                <h3 className="text-base font-bold text-zinc-900 dark:text-white">
                  Standardized Interface
                </h3>
                <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                  Tool-specific holders designed for compatible DeWalt 20V MAX tools share one consistent attachment interface.
                </p>
              </div>

              <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/60 p-5 space-y-2">
                <span className="text-[11px] font-bold tracking-widest uppercase text-emerald-600 dark:text-emerald-400">
                  04 · Wall Layouts
                </span>
                <h3 className="text-base font-bold text-zinc-900 dark:text-white">
                  Coordinated Expansion
                </h3>
                <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                  Arrange panels side-by-side in any layout and add individual panels or holders over time as your workshop grows.
                </p>
              </div>
            </div>
          </section>
        </div>

        {/* ======================================================== */}
        {/* STARTER KITS & EXPANSION ARCHITECTURE                    */}
        {/* ======================================================== */}
        <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 pb-8">
          <section
            id="starter-kits"
            aria-labelledby="starter-kits-heading"
            className="rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-6 sm:p-10 lg:p-12 space-y-8 shadow-xs"
          >
            <div className="max-w-2xl space-y-2">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 text-xs font-bold tracking-wider uppercase">
                Wall System Kits · DeWalt 20V MAX
              </span>
              <h2 id="starter-kits-heading" className="text-3xl sm:text-4xl font-black tracking-tight text-zinc-900 dark:text-white">
                Start with the space you have.
              </h2>
              <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400">
                Begin with a 4-panel Small kit or outfit a full wall. Every kit includes independent base panels, required structural mounting hardware, and two spare non-structural attachment components.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {WALL_SYSTEM_KITS.map((kit) => {
                const liveRating = getLiveProductRating(kit, userReviews)
                const isHighlight = kit.id === 'wall-system-kit-medium'
                const perPanelLabel =
                  kit.id === 'wall-system-kit-small'
                    ? '$12.50 / panel'
                    : kit.id === 'wall-system-kit-medium'
                    ? '$11.67 / panel'
                    : kit.id === 'wall-system-kit-large'
                    ? '$11.25 / panel'
                    : '$10.00 / panel'
                return (
                  <div
                    key={kit.id}
                    className={`flex flex-col justify-between rounded-2xl border overflow-hidden shadow-xs hover:shadow-lg transition-all duration-200 ${
                      isHighlight
                        ? 'border-amber-500/70 bg-amber-500/[0.04] dark:bg-amber-500/[0.06] shadow-md hover:border-amber-500'
                        : 'border-zinc-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900/90 hover:border-amber-500/60 dark:hover:border-amber-500/50'
                    }`}
                  >
                    <div>
                      {/* Kit Preview Header Image with Quick View Trigger */}
                      <div
                        onClick={() => {
                          setQuickViewTab('overview')
                          setQuickViewImageIndex(0)
                          setReviewPhotos([])
                          setReviewSubmitted(false)
                          setQuickViewProduct(kit)
                        }}
                        className="relative h-44 bg-zinc-900 overflow-hidden group/img cursor-pointer"
                        title={`Click to preview ${kit.name}`}
                      >
                        <img
                          src={kit.imageUrl.startsWith('http') ? kit.imageUrl : `${import.meta.env.BASE_URL}${kit.imageUrl}`}
                          alt={kit.name}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover/img:scale-105"
                          loading="lazy"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/60 via-transparent to-transparent pointer-events-none" />

                        {kit.badge && (
                          <div className="absolute top-3 left-3 z-10">
                            <span
                              className={`px-2.5 py-1 rounded-md text-[10px] font-bold tracking-wider uppercase shadow-md backdrop-blur-xs ${
                                isHighlight
                                  ? 'bg-amber-500 text-zinc-950'
                                  : 'bg-zinc-900/90 text-white dark:bg-zinc-100 dark:text-zinc-900'
                              }`}
                            >
                              {kit.badge}
                            </span>
                          </div>
                        )}

                        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover/img:opacity-100 transition-opacity duration-200 bg-zinc-950/30 backdrop-blur-[2px]">
                          <span className="px-3.5 py-2 rounded-xl bg-white/95 dark:bg-zinc-900/95 text-zinc-900 dark:text-white text-xs font-bold shadow-lg flex items-center gap-1.5 transform translate-y-1 group-hover/img:translate-y-0 transition-transform">
                            <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                            Quick View
                          </span>
                        </div>
                      </div>

                      {/* Kit Body */}
                      <div className="p-5 space-y-2.5">
                        <div>
                          <h3
                            onClick={() => {
                              setQuickViewTab('overview')
                              setQuickViewImageIndex(0)
                              setReviewPhotos([])
                              setReviewSubmitted(false)
                              setQuickViewProduct(kit)
                            }}
                            className="font-bold text-base text-zinc-900 dark:text-white leading-snug cursor-pointer hover:text-amber-600 dark:hover:text-amber-400 transition-colors"
                            title={`View details for ${kit.name}`}
                          >
                            {kit.name}
                          </h3>
                          {kit.subCollection && (
                            <p className="text-xs font-semibold text-amber-600 dark:text-amber-400 mt-0.5">
                              {kit.subCollection}
                            </p>
                          )}
                        </div>

                        {/* Amazon-Style Rating Stars (Click to read/write reviews) */}
                        <button
                          type="button"
                          onClick={() => {
                            setQuickViewTab('reviews')
                            setQuickViewImageIndex(0)
                            setReviewPhotos([])
                            setReviewSubmitted(false)
                            setQuickViewProduct(kit)
                          }}
                          className="flex items-center gap-1.5 pt-0.5 hover:opacity-80 transition cursor-pointer text-left"
                          title="Read or write customer reviews"
                        >
                          <span className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
                            {liveRating.rating.toFixed(1)}
                          </span>
                          <div className="flex items-center text-amber-400" aria-label={`${liveRating.rating} out of 5 stars`}>
                            {[1, 2, 3, 4, 5].map((star) => (
                              <Star
                                key={star}
                                className={`w-3.5 h-3.5 ${
                                  star <= Math.round(liveRating.rating)
                                    ? 'fill-amber-400 text-amber-400'
                                    : 'fill-zinc-200 dark:fill-zinc-700 text-zinc-300 dark:text-zinc-600'
                                }`}
                                aria-hidden="true"
                              />
                            ))}
                          </div>
                          <span className="text-zinc-500 dark:text-zinc-400 text-[11px] font-medium underline-offset-2 hover:underline">
                            ({liveRating.count.toLocaleString()})
                          </span>
                        </button>

                        <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed line-clamp-2">
                          {kit.summary}
                        </p>
                      </div>
                    </div>

                    {/* Kit Card Footer */}
                    <div className="p-5 pt-3 border-t border-zinc-100 dark:border-zinc-800/80 flex items-center justify-between gap-3">
                      <div>
                        <span className="text-lg font-extrabold text-zinc-900 dark:text-white block leading-tight">
                          ${kit.basePrice.toFixed(2)}
                        </span>
                        <span className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400">
                          {perPanelLabel}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => (ENABLE_CUSTOMIZER ? handleOpenCustomizer(kit) : handleQuickAddToCart(kit))}
                        className={`flex-1 py-2.5 px-3.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 ${COLLECTION_THEMES.Workshop.cardCta}`}
                        aria-label={`Add ${kit.name} to cart`}
                      >
                        <ShoppingCart className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>Add to Cart</span>
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>

            <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/40 px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-zinc-600 dark:text-zinc-400">
              <span>
                <strong className="text-zinc-900 dark:text-white">Planned Expansion Products:</strong> Individual base panels, multi-panel expansion packs, individual tool holders, and accessory storage.
              </span>
              <span className="text-[11px] text-zinc-500 shrink-0">
                Final specs subject to prototyping validation
              </span>
            </div>
          </section>
        </div>

        {/* ======================================================== */}
        {/* THEMED CATALOG COLLECTIONS SECTION WRAPPER               */}
        {/* ======================================================== */}
        <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 pb-8">
          <section
            id="catalog-collections"
            aria-labelledby="catalog-collections-heading"
            className={`relative rounded-3xl border shadow-2xl overflow-hidden transition-all duration-500 ${activeTheme.containerBg} ${activeTheme.containerBorder} p-6 sm:p-10 lg:p-12 space-y-8`}
          >
            {/* Ambient Background Grid & Subtle Collection Radial Glows */}
            <div
              className="absolute inset-0 opacity-15 pointer-events-none transition-opacity duration-500"
              style={{
                backgroundImage: `radial-gradient(${activeTheme.gridColor} 1px, transparent 1px)`,
                backgroundSize: '20px 20px',
              }}
              aria-hidden="true"
            />
            <div
              className={`absolute top-0 right-1/4 w-96 h-96 rounded-full blur-3xl pointer-events-none transition-all duration-700 ${activeTheme.glow1}`}
              aria-hidden="true"
            />
            <div
              className={`absolute bottom-0 left-1/4 w-96 h-96 rounded-full blur-3xl pointer-events-none transition-all duration-700 ${activeTheme.glow2}`}
              aria-hidden="true"
            />

            {/* Content Container */}
            <div className="relative z-10 space-y-8">
              {/* Catalog Section Header: Title & Subtitle + Active Collection Status */}
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <h2
                    id="catalog-collections-heading"
                    className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-zinc-900 dark:text-white"
                  >
                    Tool-Specific Attachments &amp; Catalog
                  </h2>
                  <p className="mt-1 text-base sm:text-lg text-zinc-600 dark:text-zinc-300 font-medium">
                    Purpose-built storage designed for compatible DeWalt 20V MAX tools and workshop organization.
                  </p>
                </div>

                <div className="text-left sm:text-right text-xs text-zinc-500 dark:text-zinc-400">
                  <span className="font-semibold text-zinc-800 dark:text-zinc-200">
                    {filteredProducts.length} items
                  </span>{' '}
                  in {activeCollection === 'Workshop' ? 'DeWalt 20V MAX' : activeCollection}
                </div>
              </div>

              {/* Filter & Sort Control Bar */}
              <div
                aria-labelledby="catalog-controls-heading"
                className={`rounded-2xl p-4 sm:p-6 border backdrop-blur-sm shadow-xs space-y-4 transition-colors duration-300 ${activeTheme.controlBg} ${activeTheme.controlBorder}`}
              >
                <h3 id="catalog-controls-heading" className="sr-only">Product Search and Filter Controls</h3>

                {/* Top Row: Sorting + Help Diagnostic */}
                <div className="flex flex-wrap gap-3.5 items-center justify-between">
                  {/* Quick Sort */}
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2">
                      <label htmlFor={sortSelectId} className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                        Sort:
                      </label>
                      <select
                        id={sortSelectId}
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value as any)}
                        className={`bg-zinc-100 dark:bg-zinc-800 text-xs font-semibold text-zinc-900 dark:text-zinc-100 rounded-xl px-3 py-2 border border-zinc-200 dark:border-zinc-700 focus:outline-none focus:ring-2 ${activeTheme.searchFocus} cursor-pointer`}
                      >
                        <option value="recommended">Highest Rated</option>
                        <option value="price-asc">Price: Low to High</option>
                        <option value="price-desc">Price: High to Low</option>
                        <option value="time">Fastest Print Time</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Category Row: Rendered when Workshop is active */}
                {activeCollection === 'Workshop' && (
                  <div className="pt-3 border-t border-zinc-200/60 dark:border-zinc-800/80 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none" role="tablist" aria-label="Workshop product categories">
                      <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider hidden sm:inline mr-1">
                        Category:
                      </span>
                      {WORKSHOP_CATEGORIES.map((cat) => {
                        const isActive = selectedSubcategory === cat.id
                        const count = collectionProducts.filter((p) => matchesWorkshopCategory(p, cat.id)).length
                        return (
                          <button
                            key={cat.id}
                            role="tab"
                            aria-selected={isActive}
                            onClick={() => setSelectedSubcategory(cat.id)}
                            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 ${
                              isActive
                                ? activeTheme.categoryActive
                                : 'bg-zinc-100 dark:bg-zinc-800/80 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700'
                            }`}
                          >
                            {cat.label} ({count})
                          </button>
                        )
                      })}
                    </div>
                  </div>
                )}

                {/* Subcategory Row: Rendered when Household is active */}
                {activeCollection === 'Household' && (
                  <div className="pt-3 border-t border-zinc-200/60 dark:border-zinc-800/80 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none" role="tablist" aria-label="Household subcategories">
                      <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider hidden sm:inline mr-1">
                        Subcategory:
                      </span>
                      {HOUSEHOLD_SUBCATEGORIES.map((subcat) => {
                        const isActive = selectedSubcategory === subcat.id
                        return (
                          <button
                            key={subcat.id}
                            role="tab"
                            aria-selected={isActive}
                            onClick={() => setSelectedSubcategory(subcat.id)}
                            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 ${
                              isActive
                                ? activeTheme.categoryActive
                                : 'bg-zinc-100 dark:bg-zinc-800/80 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700'
                            }`}
                          >
                            {subcat.label}
                          </button>
                        )
                      })}
                    </div>
                  </div>
                )}

                {/* Filter by Dyson Model: Revealed ONLY when Household is active AND Dyson Accessories subcategory is selected */}
                {activeCollection === 'Household' && selectedSubcategory === 'dyson' && (
                  <div className="pt-4 border-t border-zinc-200/60 dark:border-zinc-800/80 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold uppercase tracking-wider text-zinc-800 dark:text-zinc-200">
                          Filter by Your Dyson Model:
                        </span>
                        <span className="hidden sm:inline text-xs text-zinc-300 dark:text-zinc-600">•</span>
                        <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
                          Guaranteed fit detection & calibration
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setIsModelFinderOpen(true)}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-700 transition cursor-pointer"
                          title="Don't know your model? Take the quick 2-step diagnostic"
                        >
                          <HelpCircle className={`w-3.5 h-3.5 ${activeTheme.accentText}`} aria-hidden="true" />
                          <span>Find My Model</span>
                        </button>

                        {selectedModel !== 'All Models' && (
                          <div className="flex items-center gap-2 pl-2 border-l border-zinc-200 dark:border-zinc-700">
                            <label className="flex items-center gap-1.5 cursor-pointer text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                              <input
                                type="checkbox"
                                checked={onlyCompatible}
                                onChange={(e) => setOnlyCompatible(e.target.checked)}
                                className="w-3.5 h-3.5 rounded text-zinc-900 dark:text-white border-zinc-400"
                              />
                              <span className="hidden sm:inline">Only 100% Fit for {selectedModel}</span>
                              <span className="sm:hidden">100% Fit</span>
                            </label>
                            <button
                              onClick={() => {
                                setSelectedModel('All Models')
                                setOnlyCompatible(false)
                              }}
                              className={`text-xs ${activeTheme.accentText} hover:underline cursor-pointer font-medium`}
                            >
                              Reset
                            </button>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Model Filter Pills */}
                    <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Select Dyson model">
                      {DYSON_MODELS.map((model) => {
                        const isSelected = selectedModel === model
                        return (
                          <button
                            key={model}
                            role="radio"
                            aria-checked={isSelected}
                            onClick={() => setSelectedModel(model)}
                            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 ${
                              isSelected
                                ? activeTheme.modelPillActive
                                : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700 border border-zinc-200 dark:border-zinc-700/60'
                            }`}
                          >
                            {isSelected && <Check className="w-3 h-3 inline mr-1 -mt-0.5" aria-hidden="true" />}
                            {model}
                          </button>
                        )
                      })}
                    </div>
                  </div>
                )}

                {/* For non-household collections: concise description line */}
                {activeCollection !== 'Household' && (
                  <div className="pt-3 border-t border-zinc-200/60 dark:border-zinc-800/80 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2 text-zinc-600 dark:text-zinc-400">
                      <span className="font-bold uppercase tracking-wider text-zinc-800 dark:text-zinc-200">
                        {COLLECTIONS.find((c) => c.id === activeCollection)?.headline}
                      </span>
                      <span className="hidden sm:inline text-zinc-300 dark:text-zinc-600">•</span>
                      <span className="hidden sm:inline">
                        {COLLECTIONS.find((c) => c.id === activeCollection)?.description}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* Product Grid */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 id="products-heading" className="text-lg font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                    <span>{activeCollection} Catalog</span>
                    <span className="text-xs font-normal text-zinc-500 dark:text-zinc-400">
                      ({filteredProducts.length} items available)
                    </span>
                  </h3>

                  {activeCollection === 'Household' && selectedSubcategory === 'dyson' && selectedModel !== 'All Models' && (
                    <span className="text-xs text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5">
                      <CheckCircle2 className={`w-3.5 h-3.5 ${activeTheme.accentText}`} aria-hidden="true" />
                      Active Model Filter: <strong className="text-zinc-800 dark:text-zinc-200">{selectedModel}</strong>
                    </span>
                  )}
                </div>

                {filteredProducts.length === 0 ? (
                  <div className="rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-12 text-center space-y-4">
                    <Box className="w-12 h-12 text-zinc-400 mx-auto" aria-hidden="true" />
                    <h4 className="text-base font-semibold text-zinc-900 dark:text-white">
                      No matching accessories found
                    </h4>
                    <p className="text-sm text-zinc-500 dark:text-zinc-400 max-w-md mx-auto">
                      No parts match your current search and compatibility criteria. Try turning off "Only 100% Fit" or selecting "All Models".
                    </p>
                    <button
                      onClick={() => {
                        setSelectedSubcategory('all')
                        setSelectedModel('All Models')
                        setSearchQuery('')
                        setOnlyCompatible(false)
                      }}
                      className="px-4 py-2 text-xs font-semibold rounded-xl bg-zinc-900 text-white dark:bg-white dark:text-zinc-900"
                    >
                      Reset Filters
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredProducts.map((product) => {
                      const liveRating = getLiveProductRating(product, userReviews)
                      return (
                        <article
                          key={product.id}
                          className={`flex flex-col justify-between rounded-2xl border border-zinc-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900/90 overflow-hidden shadow-xs hover:shadow-lg transition-all duration-200 ${activeTheme.cardHoverBorder}`}
                        >
                          <div>
                            {/* Product Preview Header Image with Quick View Trigger */}
                            <div
                              onClick={() => {
                                setQuickViewTab('overview')
                                setQuickViewImageIndex(0)
                                setReviewPhotos([])
                                setReviewSubmitted(false)
                                setQuickViewProduct(product)
                              }}
                              className="relative h-48 bg-zinc-900 overflow-hidden group/img cursor-pointer"
                              title={`Click to preview ${product.name}`}
                            >
                              <img
                                src={product.imageUrl.startsWith('http') ? product.imageUrl : `${import.meta.env.BASE_URL}${product.imageUrl}`}
                                alt={product.name}
                                className="w-full h-full object-cover transition-transform duration-500 group-hover/img:scale-105"
                                loading="lazy"
                              />
                              <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/60 via-transparent to-transparent pointer-events-none" />

                              {/* Bestseller Tag Only */}
                              {product.badge && (
                                <div className="absolute top-3 left-3 z-10">
                                  <span className="px-2.5 py-1 rounded-md text-[10px] font-bold tracking-wider uppercase bg-zinc-900/90 text-white dark:bg-zinc-100 dark:text-zinc-900 shadow-md backdrop-blur-xs">
                                    {product.badge}
                                  </span>
                                </div>
                              )}

                              {/* Quick View Hover Action Pill */}
                              <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover/img:opacity-100 transition-opacity duration-200 bg-zinc-950/30 backdrop-blur-[2px]">
                                <span className="px-3.5 py-2 rounded-xl bg-white/95 dark:bg-zinc-900/95 text-zinc-900 dark:text-white text-xs font-bold shadow-lg flex items-center gap-1.5 transform translate-y-1 group-hover/img:translate-y-0 transition-transform">
                                  <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                                  Quick View
                                </span>
                              </div>
                            </div>

                            {/* Product Body */}
                            <div className="p-5 space-y-2.5">
                              <div>
                                <h4
                                  onClick={() => setQuickViewProduct(product)}
                                  className="font-bold text-base text-zinc-900 dark:text-white leading-snug cursor-pointer hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors"
                                  title={`View details for ${product.name}`}
                                >
                                  {product.name}
                                </h4>
                              </div>

                              {/* Amazon-Style Rating Stars (Click to read/write reviews) */}
                              <button
                                type="button"
                                onClick={() => {
                                  setQuickViewTab('reviews')
                                  setQuickViewImageIndex(0)
                                  setReviewPhotos([])
                                  setReviewSubmitted(false)
                                  setQuickViewProduct(product)
                                }}
                                className="flex items-center gap-1.5 pt-0.5 hover:opacity-80 transition cursor-pointer text-left"
                                title="Read or write customer reviews"
                              >
                                <span className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
                                  {liveRating.rating.toFixed(1)}
                                </span>
                                <div className="flex items-center text-amber-400" aria-label={`${liveRating.rating} out of 5 stars`}>
                                  {[1, 2, 3, 4, 5].map((star) => (
                                    <Star
                                      key={star}
                                      className={`w-3.5 h-3.5 ${
                                        star <= Math.round(liveRating.rating)
                                          ? 'fill-amber-400 text-amber-400'
                                          : 'fill-zinc-200 dark:fill-zinc-700 text-zinc-300 dark:text-zinc-600'
                                      }`}
                                      aria-hidden="true"
                                    />
                                  ))}
                                </div>
                                <span className="text-zinc-500 dark:text-zinc-400 text-[11px] font-medium underline-offset-2 hover:underline">
                                  ({liveRating.count.toLocaleString()})
                                </span>
                              </button>

                              {/* Concise Summary Description */}
                              <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed line-clamp-2">
                                {product.summary}
                              </p>

                              {/* DeWalt Color Selector (Black / Yellow) */}
                              <div className="pt-1.5 flex items-center justify-between gap-2">
                                <span className="text-[11px] font-semibold text-zinc-500 dark:text-zinc-400">
                                  Color:
                                </span>
                                <div className="flex items-center gap-1.5" role="group" aria-label={`Select color for ${product.name}`}>
                                  {FILAMENT_COLORS.map((col) => {
                                    const activeColor = selectedCatalogColors[product.id] || FILAMENT_COLORS[0]
                                    const isSelected = activeColor.id === col.id
                                    return (
                                      <button
                                        key={col.id}
                                        type="button"
                                        onClick={() =>
                                          setSelectedCatalogColors((prev) => ({
                                            ...prev,
                                            [product.id]: col,
                                          }))
                                        }
                                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition cursor-pointer ${
                                          isSelected
                                            ? 'border-amber-500 bg-amber-500/10 text-zinc-900 dark:text-white shadow-xs'
                                            : 'border-zinc-200 dark:border-zinc-700/80 text-zinc-600 dark:text-zinc-400 hover:border-zinc-400 dark:hover:border-zinc-500'
                                        }`}
                                        aria-pressed={isSelected}
                                      >
                                        <span
                                          className="w-2.5 h-2.5 rounded-full border border-black/15 shrink-0"
                                          style={{ backgroundColor: col.hex }}
                                          aria-hidden="true"
                                        />
                                        <span>{col.name}</span>
                                      </button>
                                    )
                                  })}
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Product Card Footer */}
                          <div className="p-5 pt-3 border-t border-zinc-100 dark:border-zinc-800/80 flex items-center justify-between gap-3">
                            <div>
                              <span className="text-[10px] text-zinc-500 uppercase font-semibold block">
                                {product.category === 'Battery & Charger Storage'
                                  ? 'Draft Price'
                                  : ENABLE_CUSTOMIZER
                                  ? 'Base Price'
                                  : 'Price'}
                              </span>
                              <span className="text-lg font-extrabold text-zinc-900 dark:text-white">
                                ${product.basePrice.toFixed(2)}
                              </span>
                            </div>

                            <button
                              onClick={() => (ENABLE_CUSTOMIZER ? handleOpenCustomizer(product) : handleQuickAddToCart(product))}
                              className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 ${activeTheme.cardCta}`}
                              aria-label={`Add ${product.name} to cart`}
                            >
                              <ShoppingCart className="w-3.5 h-3.5" aria-hidden="true" />
                              {ENABLE_CUSTOMIZER ? 'Configure & Order' : 'Add to Cart'}
                            </button>
                          </div>
                        </article>
                      )
                    })}
                  </div>
                )}
              </div>

              {/* Upcoming DeWalt 20V MAX Attachment Categories (In Development) */}
              {activeCollection === 'Workshop' && (
                <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white/80 dark:bg-zinc-900/70 p-5 sm:p-6 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-bold text-zinc-900 dark:text-white">
                        Upcoming DeWalt 20V MAX Wall Attachments
                      </h3>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400">
                        Currently in prototyping and physical tool-fit validation for the Forma Modular Wall System.
                      </p>
                    </div>
                    <span className="px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30 self-start sm:self-auto">
                      In Development
                    </span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                    {[
                      'Drill & Impact Driver Storage',
                      'Jigsaw Holders',
                      'Oscillating Multi-Tool Holders',
                      'Orbital Sander Holders',
                      'Circular Saw Storage',
                      'Reciprocating Saw Holders',
                      'Battery & Charger Organization',
                      'Tool Accessory Storage',
                    ].map((cat) => (
                      <div
                        key={cat}
                        className="px-3 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/60 text-zinc-700 dark:text-zinc-300 font-medium flex items-center justify-between gap-2"
                      >
                        <span className="truncate">{cat}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </section>
        </div>

        {/* ======================================================== */}
        {/* BRAND STORY (OUR APPROACH) & FAQ                         */}
        {/* ======================================================== */}
        <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 pb-8 space-y-8">
          <section
            id="our-approach"
            aria-labelledby="our-approach-heading"
            className="rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-6 sm:p-10 lg:p-12 shadow-xs"
          >
            <div className="max-w-3xl space-y-4">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-600 dark:text-cyan-400 text-xs font-bold tracking-wider uppercase">
                Our Approach
              </span>
              <h2 id="our-approach-heading" className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-zinc-900 dark:text-white leading-tight">
                Good design belongs in the workshop.
              </h2>
              <div className="space-y-3 text-base text-zinc-600 dark:text-zinc-300 leading-relaxed">
                <p>
                  A workshop should be more than a place to keep your tools. It should be a space that helps you work better.
                </p>
                <p>
                  Forma was created around a simple idea: functional products can also be thoughtfully designed. We develop practical, modular organization solutions that bring order, accessibility, and intention to the modern workshop.
                </p>
              </div>
            </div>
          </section>

          <section
            id="faq"
            aria-labelledby="faq-heading"
            className="rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-6 sm:p-10 lg:p-12 space-y-6 shadow-xs"
          >
            <div className="space-y-2">
              <span className="text-xs font-bold tracking-widest uppercase text-cyan-600 dark:text-cyan-400">
                Frequently Asked Questions
              </span>
              <h2 id="faq-heading" className="text-2xl sm:text-3xl font-black tracking-tight text-zinc-900 dark:text-white">
                Common questions about Forma
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                {
                  q: 'What is the Forma Wall System?',
                  a: 'A modular wall-mounted organization system built around independent panels and interchangeable tool-specific attachments.',
                },
                {
                  q: 'Do the panels connect to one another?',
                  a: 'No. Each panel mounts independently to the wall. Panels can be arranged alongside one another to create larger storage configurations.',
                },
                {
                  q: 'Can I expand my system later?',
                  a: 'Yes. The system is designed to expand through additional panels and compatible tool-specific attachments.',
                },
                {
                  q: 'What tools are supported?',
                  a: 'Forma is initially developing storage products for selected DeWalt 20V MAX tools. Compatibility will be specified by tool model.',
                },
                {
                  q: 'Do I need to purchase a complete kit?',
                  a: 'The starter kits provide an easy way to begin. Individual panels and expansion products are intended to allow customers to grow their systems over time.',
                },
                {
                  q: 'Is Forma affiliated with DeWalt?',
                  a: 'No. Forma is an independent aftermarket product brand.',
                },
              ].map((item) => (
                <div
                  key={item.q}
                  className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/60 p-5 space-y-1.5"
                >
                  <h3 className="text-sm font-bold text-zinc-900 dark:text-white">{item.q}</h3>
                  <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">{item.a}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </main>

      {/* Footer */}
      <footer className="mt-16 border-t border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col md:flex-row items-center justify-between gap-6 text-xs text-zinc-500 dark:text-zinc-400">
          <div className="space-y-1 max-w-xl">
            <Logo size="sm" showTagline={false} />
            <p className="mt-1 font-medium text-zinc-700 dark:text-zinc-300">
              Forma — Modular workshop organization systems, beginning with purpose-built storage for compatible DeWalt 20V MAX tools.
            </p>
            <p className="text-[11px] text-zinc-400 dark:text-zinc-500">
              Forma is an independent brand and is not affiliated with, endorsed by, or sponsored by DEWALT. DEWALT and related trademarks are the property of their respective owners.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <button
              onClick={() => navigateToPolicyPage('contact')}
              className="hover:text-zinc-900 dark:hover:text-white hover:underline transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 rounded p-1 cursor-pointer font-medium"
            >
              Contact
            </button>
            <span aria-hidden="true">•</span>
            <button
              onClick={() => navigateToPolicyPage('privacy-policy')}
              className="hover:text-zinc-900 dark:hover:text-white hover:underline transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 rounded p-1 cursor-pointer font-medium"
            >
              Privacy Policy
            </button>
            <span aria-hidden="true">•</span>
            <button
              onClick={() => navigateToPolicyPage('refund-policy')}
              className="hover:text-zinc-900 dark:hover:text-white hover:underline transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 rounded p-1 cursor-pointer font-medium"
            >
              Refund Policy
            </button>
            <span aria-hidden="true">•</span>
            <button
              onClick={() => navigateToPolicyPage('terms-of-service')}
              className="hover:text-zinc-900 dark:hover:text-white hover:underline transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 rounded p-1 cursor-pointer font-medium"
            >
              Terms of Service
            </button>
          </div>
        </div>
      </footer>

      {/* ======================================================== */}
      {/* BOTTOM DRAWER: PRODUCT DETAIL & REVIEWS (75% VIEWPORT)   */}
      {/* ======================================================== */}
      {quickViewProduct && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="quickview-title"
          className="fixed inset-0 z-50 flex items-end bg-zinc-950/75 backdrop-blur-xs animate-backdrop-fade"
          onClick={(e) => {
            if (e.target === e.currentTarget) setQuickViewProduct(null)
          }}
        >
          <div className="w-full h-[78vh] sm:h-[75vh] bg-white dark:bg-zinc-900 border-t border-zinc-200 dark:border-zinc-800 rounded-t-3xl shadow-2xl flex flex-col overflow-hidden animate-drawer-up">
            {/* Subtle Grab Handle + Sticky Drawer Header */}
            <div className="shrink-0 border-b border-zinc-200 dark:border-zinc-800 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md">
              <div className="flex justify-center pt-2.5 pb-1">
                <span className="w-12 h-1.5 rounded-full bg-zinc-300 dark:bg-zinc-700" aria-hidden="true" />
              </div>
              <div className="max-w-7xl mx-auto px-4 sm:px-8 pb-3.5 pt-1 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 block">
                    {quickViewProduct.collection} Collection
                  </span>
                  <h3 id="quickview-title" className="text-lg sm:text-2xl font-black text-zinc-900 dark:text-white truncate">
                    {quickViewProduct.name}
                  </h3>
                </div>
                <button
                  onClick={() => setQuickViewProduct(null)}
                  aria-label="Close product drawer"
                  className="p-2.5 rounded-full bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition cursor-pointer shrink-0"
                >
                  <X className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Locally Scrollable Drawer Body */}
            <div className="flex-1 overflow-y-auto overscroll-contain">
              <div className="max-w-6xl mx-auto px-4 sm:px-8 py-6 sm:py-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                {/* Left Column: Scrollable Multi-Image Product Gallery (Sticky on Desktop) */}
                {(() => {
                  const gallery =
                    quickViewProduct.images && quickViewProduct.images.length > 0
                      ? quickViewProduct.images
                      : [quickViewProduct.imageUrl]
                  const safeIndex = Math.min(quickViewImageIndex, gallery.length - 1)
                  const activeSrc = gallery[safeIndex]
                  const resolveImg = (url: string) =>
                    url.startsWith('http') || url.startsWith('data:')
                      ? url
                      : `${import.meta.env.BASE_URL}${url}`

                  return (
                    <div className="lg:col-span-5 lg:sticky lg:top-0 space-y-3">
                      <div className="relative aspect-[4/3] rounded-2xl bg-zinc-950 overflow-hidden border border-zinc-200 dark:border-zinc-800 shadow-lg group/gallery">
                        <img
                          src={resolveImg(activeSrc)}
                          alt={`${quickViewProduct.name} — view ${safeIndex + 1}`}
                          onClick={() => setLightboxPhoto(resolveImg(activeSrc))}
                          className="w-full h-full object-cover cursor-zoom-in transition-transform duration-300 group-hover/gallery:scale-[1.02]"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/60 via-transparent to-transparent pointer-events-none" />

                        {/* Badges Overlay */}
                        <div className="absolute top-3.5 left-3.5 flex flex-wrap gap-2 z-10 pointer-events-none">
                          {quickViewProduct.badge && (
                            <span className="px-3 py-1 rounded-md text-xs font-bold tracking-wider uppercase bg-zinc-900/90 text-white dark:bg-zinc-100 dark:text-zinc-900 shadow-md backdrop-blur-xs">
                              {quickViewProduct.badge}
                            </span>
                          )}
                          <span className="px-3 py-1 rounded-md text-xs font-semibold bg-zinc-900/80 text-zinc-200 border border-zinc-700/60 backdrop-blur-xs">
                            {quickViewProduct.collection}
                          </span>
                        </div>

                        {/* Image Counter Pill */}
                        {gallery.length > 1 && (
                          <span className="absolute bottom-3 right-3 z-10 px-2.5 py-1 rounded-full bg-zinc-950/80 border border-zinc-700/70 text-[11px] font-mono font-bold text-white backdrop-blur-xs pointer-events-none">
                            {safeIndex + 1} / {gallery.length}
                          </span>
                        )}

                        {/* Prev / Next Arrows */}
                        {gallery.length > 1 && (
                          <>
                            <button
                              type="button"
                              aria-label="Previous product image"
                              onClick={() =>
                                setQuickViewImageIndex((prev) => (prev - 1 + gallery.length) % gallery.length)
                              }
                              className="absolute left-3 top-1/2 -translate-y-1/2 z-10 p-2 rounded-full bg-zinc-950/75 hover:bg-zinc-900 text-white border border-white/15 backdrop-blur-xs transition cursor-pointer shadow-md"
                            >
                              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              aria-label="Next product image"
                              onClick={() =>
                                setQuickViewImageIndex((prev) => (prev + 1) % gallery.length)
                              }
                              className="absolute right-3 top-1/2 -translate-y-1/2 z-10 p-2 rounded-full bg-zinc-950/75 hover:bg-zinc-900 text-white border border-white/15 backdrop-blur-xs transition cursor-pointer shadow-md"
                            >
                              <ChevronRight className="w-4 h-4" aria-hidden="true" />
                            </button>
                          </>
                        )}
                      </div>

                      {/* Horizontally Scrollable Thumbnail Strip */}
                      {gallery.length > 1 && (
                        <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
                          {gallery.map((imgUrl, idx) => {
                            const isSelected = idx === safeIndex
                            return (
                              <button
                                key={`${imgUrl}-${idx}`}
                                type="button"
                                onClick={() => setQuickViewImageIndex(idx)}
                                aria-label={`View image ${idx + 1}`}
                                className={`relative w-20 h-14 rounded-xl overflow-hidden shrink-0 border-2 transition cursor-pointer ${
                                  isSelected
                                    ? 'border-cyan-500 ring-2 ring-cyan-500/30 opacity-100'
                                    : 'border-zinc-200 dark:border-zinc-800 opacity-65 hover:opacity-100'
                                }`}
                              >
                                <img
                                  src={resolveImg(imgUrl)}
                                  alt=""
                                  className="w-full h-full object-cover"
                                />
                              </button>
                            )
                          })}
                        </div>
                      )}

                      {/* Craftsmanship Assurance Strip */}
                      <div className="flex items-center justify-between text-xs text-zinc-600 dark:text-zinc-300 bg-zinc-50 dark:bg-zinc-950/50 p-3.5 rounded-2xl border border-zinc-200/80 dark:border-zinc-800">
                        <span className="flex items-center gap-2 font-semibold">
                          <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" aria-hidden="true" />
                          ±0.15mm Hand-Inspected Fit
                        </span>
                        <span className="text-zinc-400 text-[11px] font-medium">48h Solo-Workshop Dispatch</span>
                      </div>
                    </div>
                  )
                })()}

                {/* Right Column: Overview & Reviews */}
                <div className="lg:col-span-7 space-y-6">

                  {/* Amazon-Style Rating & Review Count + Tab Switcher */}
                  {(() => {
                    const liveStats = getLiveProductRating(quickViewProduct, userReviews)
                    const productReviews = getReviewsForProduct(quickViewProduct.id, userReviews)
                    return (
                      <>
                        <div className="flex items-center justify-between gap-2 pt-1 border-b border-zinc-100 dark:border-zinc-800/80 pb-3">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-black text-zinc-900 dark:text-zinc-100">
                              {liveStats.rating.toFixed(1)}
                            </span>
                            <div className="flex items-center text-amber-400" aria-label={`${liveStats.rating} out of 5 stars`}>
                              {[1, 2, 3, 4, 5].map((star) => (
                                <Star
                                  key={star}
                                  className={`w-4 h-4 ${
                                    star <= Math.round(liveStats.rating)
                                      ? 'fill-amber-400 text-amber-400'
                                      : 'fill-zinc-200 dark:fill-zinc-700 text-zinc-300 dark:text-zinc-600'
                                  }`}
                                  aria-hidden="true"
                                />
                              ))}
                            </div>
                            <span className="text-xs text-zinc-500 dark:text-zinc-400 font-medium">
                              ({liveStats.count.toLocaleString()} reviews)
                            </span>
                          </div>
                        </div>

                        {/* Overview vs Reviews Tabs */}
                        <div className="flex items-center gap-2 bg-zinc-100 dark:bg-zinc-800/70 p-1 rounded-xl" role="tablist">
                          <button
                            type="button"
                            role="tab"
                            aria-selected={quickViewTab === 'overview'}
                            onClick={() => setQuickViewTab('overview')}
                            className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                              quickViewTab === 'overview'
                                ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white shadow-xs'
                                : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
                            }`}
                          >
                            Overview
                          </button>
                          <button
                            type="button"
                            role="tab"
                            aria-selected={quickViewTab === 'reviews'}
                            onClick={() => setQuickViewTab('reviews')}
                            className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                              quickViewTab === 'reviews'
                                ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white shadow-xs'
                                : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
                            }`}
                          >
                            Review ({productReviews.length})
                          </button>
                        </div>

                        {quickViewTab === 'overview' ? (
                          <div className="space-y-6">
                            {/* Price */}
                            <div className="flex items-baseline gap-3">
                              <span className="text-3xl sm:text-4xl font-black text-zinc-900 dark:text-white">
                                ${quickViewProduct.basePrice.toFixed(2)}
                              </span>
                              <span className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400">
                                {quickViewProduct.category === 'Battery & Charger Storage'
                                  ? 'Draft catalog pricing • In development (fitment & load testing pending)'
                                  : ENABLE_CUSTOMIZER
                                  ? 'Base price • Choose color, environment & strength next'
                                  : 'Standard workshop specification • Ready to order'}
                              </span>
                            </div>

                            {/* Full Description */}
                            <div className="space-y-2">
                              <div className="flex items-center justify-between gap-2">
                                <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                                  Product Overview
                                </h4>
                                <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300">
                                  {quickViewProduct.category}
                                </span>
                              </div>
                              <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-300 leading-relaxed">
                                {quickViewProduct.description}
                              </p>
                            </div>

                            {/* Dual Mounting & Legal Compatibility Disclaimer for Battery Storage */}
                            {quickViewProduct.category === 'Battery & Charger Storage' && (
                              <div className="space-y-2.5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/50 p-4 text-xs text-zinc-600 dark:text-zinc-400">
                                <p className="font-bold text-zinc-900 dark:text-white">
                                  Dual Mounting Architecture (Wall + Forma Panel)
                                </p>
                                <p>
                                  Supports both <strong className="text-zinc-800 dark:text-zinc-200">Forma Modular Wall System</strong> attachment and <strong className="text-zinc-800 dark:text-zinc-200">direct wall screw mounting</strong> out of the box—no separate panel required. Batteries are not included; for battery storage only (not charging or power delivery).
                                </p>
                                <p className="text-[11px] text-zinc-500 dark:text-zinc-500 pt-1 border-t border-zinc-200/80 dark:border-zinc-800">
                                  Forma is an independent aftermarket brand and is not affiliated with, endorsed by, or sponsored by DEWALT. DEWALT and related trademarks are the property of their respective owners.
                                </p>
                              </div>
                            )}

                            {/* DeWalt Color Selector in Quick View (for individual catalog items) */}
                            {quickViewProduct.category !== 'Wall System Kits' && (
                              <div className="space-y-2.5 pt-1">
                                <div className="flex items-center justify-between">
                                  <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                                    Finish Color (DeWalt 20V MAX)
                                  </h4>
                                  <span className="text-xs font-semibold text-amber-600 dark:text-amber-400">
                                    {(selectedCatalogColors[quickViewProduct.id] || FILAMENT_COLORS[0]).name}
                                  </span>
                                </div>
                                <div className="grid grid-cols-2 gap-2.5">
                                  {FILAMENT_COLORS.map((col) => {
                                    const activeColor = selectedCatalogColors[quickViewProduct.id] || FILAMENT_COLORS[0]
                                    const isSelected = activeColor.id === col.id
                                    return (
                                      <button
                                        key={col.id}
                                        type="button"
                                        onClick={() =>
                                          setSelectedCatalogColors((prev) => ({
                                            ...prev,
                                            [quickViewProduct.id]: col,
                                          }))
                                        }
                                        className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border text-left transition cursor-pointer ${
                                          isSelected
                                            ? 'border-amber-500 bg-amber-500/10 text-zinc-900 dark:text-white shadow-xs'
                                            : 'border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-300 hover:border-zinc-400 dark:hover:border-zinc-600'
                                        }`}
                                        aria-pressed={isSelected}
                                      >
                                        <span
                                          className="w-4 h-4 rounded-full border border-black/15 shrink-0"
                                          style={{ backgroundColor: col.hex }}
                                          aria-hidden="true"
                                        />
                                        <span className="text-xs font-bold">{col.name}</span>
                                      </button>
                                    )
                                  })}
                                </div>
                              </div>
                            )}

                            {/* Key Features (2-Column Grid) */}
                            {quickViewProduct.features && quickViewProduct.features.length > 0 && (
                              <div className="space-y-3 pt-2">
                                <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                                  Key Features & Engineering
                                </h4>
                                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm text-zinc-700 dark:text-zinc-300">
                                  {quickViewProduct.features.map((feature, i) => (
                                    <li key={i} className="flex items-start gap-2.5 p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200/70 dark:border-zinc-800">
                                      <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" aria-hidden="true" />
                                      <span>{feature}</span>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            )}
                          </div>
                        ) : (
                          <div className="space-y-6">
                            {/* Write a Review Form */}
                            <form
                              onSubmit={(e) => {
                                e.preventDefault()
                                if (!reviewAuthor.trim() || !reviewTitle.trim() || !reviewComment.trim()) return
                                const newRev: ProductReview = {
                                  id: `rev-${Date.now().toString(36)}`,
                                  productId: quickViewProduct.id,
                                  author: reviewAuthor.trim(),
                                  rating: reviewRating,
                                  title: reviewTitle.trim(),
                                  comment: reviewComment.trim(),
                                  photos: reviewPhotos.length > 0 ? reviewPhotos : undefined,
                                  createdAt: new Date().toISOString(),
                                  verified: false,
                                }
                                setUserReviews((prev) => [newRev, ...prev])
                                insertReviewToSupabase(newRev)
                                setReviewAuthor('')
                                setReviewTitle('')
                                setReviewComment('')
                                setReviewPhotos([])
                                setReviewRating(5)
                                setReviewSubmitted(true)
                              }}
                              className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/50 p-5 space-y-3.5"
                            >
                              <div className="flex items-center justify-between">
                                <span className="text-sm font-bold text-zinc-900 dark:text-white">
                                  Write a Product Review
                                </span>
                                <div className="flex items-center gap-1" role="radiogroup" aria-label="Select star rating">
                                  {[1, 2, 3, 4, 5].map((star) => (
                                    <button
                                      key={star}
                                      type="button"
                                      onClick={() => setReviewRating(star)}
                                      aria-label={`${star} stars`}
                                      className="p-0.5 cursor-pointer hover:scale-110 transition"
                                    >
                                      <Star
                                        className={`w-5 h-5 ${
                                          star <= reviewRating
                                            ? 'fill-amber-400 text-amber-400'
                                            : 'fill-zinc-200 dark:fill-zinc-700 text-zinc-300 dark:text-zinc-600'
                                        }`}
                                      />
                                    </button>
                                  ))}
                                </div>
                              </div>

                              {reviewSubmitted && (
                                <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                                  ✓ Thanks! Your review is live below.
                                </p>
                              )}

                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <input
                                  type="text"
                                  required
                                  value={reviewAuthor}
                                  onChange={(e) => setReviewAuthor(e.target.value)}
                                  placeholder="Your name *"
                                  className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 text-xs sm:text-sm text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
                                />
                                <input
                                  type="text"
                                  required
                                  value={reviewTitle}
                                  onChange={(e) => setReviewTitle(e.target.value)}
                                  placeholder="Headline (e.g. Zero wobble) *"
                                  className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 text-xs sm:text-sm text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
                                />
                              </div>
                              <textarea
                                required
                                rows={3}
                                value={reviewComment}
                                onChange={(e) => setReviewComment(e.target.value)}
                                placeholder="Share how it fits and performs... *"
                                className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 text-xs sm:text-sm text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cyan-500 resize-none"
                              />

                              {/* Take / Upload Customer Review Photos */}
                              <div className="space-y-2.5">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 hover:border-cyan-500 text-xs font-semibold text-zinc-700 dark:text-zinc-200 transition cursor-pointer">
                                    <Camera className="w-4 h-4 text-cyan-500" aria-hidden="true" />
                                    <span>
                                      {isCompressingPhotos
                                        ? 'Processing photo...'
                                        : 'Take or Upload Photos (Optional)'}
                                    </span>
                                    <input
                                      type="file"
                                      accept="image/*"
                                      capture="environment"
                                      multiple
                                      disabled={isCompressingPhotos || reviewPhotos.length >= 4}
                                      onChange={async (e) => {
                                        const files = Array.from(e.target.files || [])
                                        if (files.length === 0) return
                                        setIsCompressingPhotos(true)
                                        try {
                                          const remaining = 4 - reviewPhotos.length
                                          const compressed = await Promise.all(
                                            files.slice(0, remaining).map((f) => compressReviewPhoto(f))
                                          )
                                          setReviewPhotos((prev) => [...prev, ...compressed].slice(0, 4))
                                        } catch (err) {
                                          console.error('Photo upload error:', err)
                                        } finally {
                                          setIsCompressingPhotos(false)
                                          e.target.value = ''
                                        }
                                      }}
                                      className="sr-only"
                                    />
                                  </label>
                                  <span className="text-[11px] text-zinc-400">
                                    {reviewPhotos.length}/4 photos attached
                                  </span>
                                </div>

                                {reviewPhotos.length > 0 && (
                                  <div className="flex flex-wrap gap-2.5">
                                    {reviewPhotos.map((src, idx) => (
                                      <div
                                        key={idx}
                                        className="relative w-16 h-16 rounded-xl overflow-hidden border border-zinc-300 dark:border-zinc-700 group/photo"
                                      >
                                        <img src={src} alt={`Review upload ${idx + 1}`} className="w-full h-full object-cover" />
                                        <button
                                          type="button"
                                          aria-label={`Remove photo ${idx + 1}`}
                                          onClick={() =>
                                            setReviewPhotos((prev) => prev.filter((_, i) => i !== idx))
                                          }
                                          className="absolute top-1 right-1 p-0.5 rounded-full bg-zinc-950/80 text-white hover:bg-rose-500 transition cursor-pointer"
                                        >
                                          <X className="w-3 h-3" aria-hidden="true" />
                                        </button>
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </div>

                              <button
                                type="submit"
                                disabled={isCompressingPhotos}
                                className="px-5 py-2.5 rounded-xl bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 hover:opacity-90 disabled:opacity-50 text-xs font-bold transition cursor-pointer"
                              >
                                Post Review
                              </button>
                            </form>

                            {/* Existing Reviews List */}
                            <div className="space-y-3">
                              {productReviews.map((rev) => (
                                <div
                                  key={rev.id}
                                  className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800 p-4 space-y-2.5 bg-white dark:bg-zinc-900/60"
                                >
                                  <div className="flex items-center justify-between gap-2">
                                    <div className="flex items-center gap-2">
                                      <div className="flex text-amber-400">
                                        {[1, 2, 3, 4, 5].map((s) => (
                                          <Star
                                            key={s}
                                            className={`w-3.5 h-3.5 ${
                                              s <= rev.rating
                                                ? 'fill-amber-400 text-amber-400'
                                                : 'fill-zinc-200 dark:fill-zinc-700 text-zinc-300'
                                            }`}
                                          />
                                        ))}
                                      </div>
                                      <span className="text-sm font-bold text-zinc-900 dark:text-white">
                                        {rev.title}
                                      </span>
                                    </div>
                                    {rev.verified && (
                                      <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                                        Verified Buyer
                                      </span>
                                    )}
                                  </div>
                                  <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
                                    {rev.comment}
                                  </p>
                                  {rev.photos && rev.photos.length > 0 && (
                                    <div className="flex flex-wrap gap-2 pt-1">
                                      {rev.photos.map((photoSrc, pIdx) => (
                                        <button
                                          key={pIdx}
                                          type="button"
                                          onClick={() => setLightboxPhoto(photoSrc)}
                                          className="w-20 h-20 rounded-xl overflow-hidden border border-zinc-200 dark:border-zinc-700 hover:border-cyan-500 transition cursor-zoom-in"
                                          title="Click to enlarge photo"
                                        >
                                          <img
                                            src={photoSrc}
                                            alt={`Customer photo ${pIdx + 1}`}
                                            className="w-full h-full object-cover"
                                          />
                                        </button>
                                      ))}
                                    </div>
                                  )}
                                  <p className="text-[11px] text-zinc-400">
                                    {rev.author}
                                    {rev.configSummary ? ` • ${rev.configSummary}` : ''}
                                  </p>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </>
                    )
                  })()}
                </div>
              </div>
            </div>

            {/* Sticky Drawer Footer */}
            <div className="shrink-0 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/60 px-4 sm:px-8 py-4">
              <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
                <div>
                  <span className="text-[10px] uppercase font-bold text-zinc-500 block">
                    {ENABLE_CUSTOMIZER ? 'Base Price' : 'Price'}
                  </span>
                  <span className="text-xl font-black text-zinc-900 dark:text-white">
                    ${quickViewProduct.basePrice.toFixed(2)}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setQuickViewProduct(null)}
                    className="py-3 px-5 rounded-xl border border-zinc-200 dark:border-zinc-700 text-xs font-semibold text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition cursor-pointer"
                  >
                    Close
                  </button>
                  <button
                    onClick={() => {
                      const prod = quickViewProduct
                      setQuickViewProduct(null)
                      if (ENABLE_CUSTOMIZER) {
                        handleOpenCustomizer(prod)
                      } else {
                        handleQuickAddToCart(prod)
                      }
                    }}
                    className={`py-3 px-6 sm:px-8 rounded-xl font-bold text-sm shadow-md transition flex items-center justify-center gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 ${COLLECTION_THEMES[quickViewProduct.collection].cardCta}`}
                  >
                    <ShoppingCart className="w-4 h-4" aria-hidden="true" />
                    <span>{ENABLE_CUSTOMIZER ? 'Configure & Order' : 'Add to Cart'}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* BOTTOM DRAWER: 3D PRINT CUSTOMIZER (75% VIEWPORT)        */}
      {/* ======================================================== */}
      {ENABLE_CUSTOMIZER && customizingProduct && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="customizer-title"
          className="fixed inset-0 z-50 flex items-end bg-zinc-950/75 backdrop-blur-xs animate-backdrop-fade"
          onClick={(e) => {
            if (e.target === e.currentTarget) handleCloseCustomizer()
          }}
        >
          <div className="w-full h-[78vh] sm:h-[75vh] bg-white dark:bg-zinc-900 border-t border-zinc-200 dark:border-zinc-800 rounded-t-3xl shadow-2xl flex flex-col overflow-hidden animate-drawer-up">
            {/* Grab Handle + Sticky Drawer Header */}
            <div className="shrink-0 border-b border-zinc-200 dark:border-zinc-800 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md">
              <div className="flex justify-center pt-2.5 pb-1">
                <span className="w-12 h-1.5 rounded-full bg-zinc-300 dark:bg-zinc-700" aria-hidden="true" />
              </div>
              <div className="max-w-7xl mx-auto px-4 sm:px-8 pb-3.5 pt-1 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <span className="text-[11px] font-semibold text-cyan-600 dark:text-cyan-400 uppercase tracking-wider flex items-center gap-1.5">
                    {editingCartItemId && <Pencil className="w-3 h-3" />}
                    {editingCartItemId ? 'Edit Cart Configuration' : 'Custom 3D Print Configurator'}
                  </span>
                  <h2 id="customizer-title" className="text-lg sm:text-2xl font-black text-zinc-900 dark:text-white truncate">
                    {customizingProduct.name}
                  </h2>
                </div>
                <button
                  onClick={handleCloseCustomizer}
                  aria-label="Close customizer drawer"
                  className="p-2.5 rounded-full bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition cursor-pointer shrink-0"
                >
                  <X className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Locally Scrollable Drawer Body */}
            <div className="flex-1 overflow-y-auto overscroll-contain">
              <div className="max-w-7xl mx-auto px-4 sm:px-8 py-6 sm:py-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                {/* Left Column (3/12): Compact Sticky Visual & Live Config Summary */}
                <div className="lg:col-span-3 lg:sticky lg:top-0 space-y-4">
                  <div className="relative aspect-[16/10] rounded-2xl overflow-hidden border border-zinc-200 dark:border-zinc-700/60 bg-zinc-900 shadow-lg">
                    <img
                      src={customizingProduct.imageUrl.startsWith('http') ? customizingProduct.imageUrl : `${import.meta.env.BASE_URL}${customizingProduct.imageUrl}`}
                      alt={customizingProduct.name}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/75 via-transparent to-transparent pointer-events-none" />
                    <span className="absolute bottom-2.5 left-3 text-[11px] font-semibold text-white/95">
                      {customizingProduct.collection} • ±0.15mm
                    </span>
                  </div>

                  {/* Live Filament & Build Preview Card */}
                  <div className="p-4 rounded-2xl bg-zinc-100 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700/60 flex items-center gap-3.5">
                    <div
                      className="w-12 h-12 rounded-xl flex items-center justify-center shadow-md transition-colors duration-300 flex-shrink-0 border border-white/15"
                      style={{ backgroundColor: selectedColor.hex }}
                    >
                      <Layers className="w-6 h-6 text-white/90 drop-shadow" aria-hidden="true" />
                    </div>
                    <div className="min-w-0 space-y-0.5">
                      <span className="text-[10px] uppercase font-bold text-zinc-700 dark:text-zinc-300 block">
                        Live Preview
                      </span>
                      <h4 className="font-extrabold text-xs text-zinc-900 dark:text-white truncate">
                        {selectedColor.name}
                      </h4>
                      <p className="text-[11px] font-medium text-zinc-700 dark:text-zinc-200 truncate">
                        {selectedMaterial.name} ({selectedMaterial.code}) • {selectedInfill.name}
                      </p>
                    </div>
                  </div>

                  {/* Telemetry Summary Panel */}
                  {(() => {
                    const telem = calculateTelemetry(customizingProduct, selectedMaterial, selectedInfill)
                    const unitPrice = calculateCustomPrice(customizingProduct, selectedMaterial, selectedInfill)
                    return (
                      <div className="p-3.5 rounded-2xl bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-200 dark:border-zinc-700/60 grid grid-cols-3 gap-2 text-center">
                        <div>
                          <span className="text-[10px] uppercase font-semibold text-zinc-700 dark:text-zinc-300 block">Time</span>
                          <span className="font-mono font-bold text-xs text-zinc-900 dark:text-white">{telem.timeFormatted}</span>
                        </div>
                        <div>
                          <span className="text-[10px] uppercase font-semibold text-zinc-700 dark:text-zinc-300 block">Weight</span>
                          <span className="font-mono font-bold text-xs text-zinc-900 dark:text-white">{telem.weightGrams}g</span>
                        </div>
                        <div>
                          <span className="text-[10px] uppercase font-semibold text-zinc-700 dark:text-zinc-300 block">Unit</span>
                          <span className="font-mono font-extrabold text-xs text-cyan-600 dark:text-cyan-400">${unitPrice.toFixed(2)}</span>
                        </div>
                      </div>
                    )
                  })()}
                </div>

                {/* Right Column (9/12): Spacious Configuration Steps */}
                <div className="lg:col-span-9 space-y-7">
                  {/* 1. Color Selection */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-bold uppercase tracking-wider text-zinc-800 dark:text-zinc-200 block">
                        1. Select Filament Color Match
                      </label>
                      <span className="text-xs font-semibold text-cyan-700 dark:text-cyan-400">
                        {selectedColor.name}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      {FILAMENT_COLORS.map((col) => {
                        const isSelected = selectedColor.id === col.id
                        return (
                          <button
                            key={col.id}
                            type="button"
                            onClick={() => setSelectedColor(col)}
                            className={`p-3.5 rounded-xl border flex items-center gap-3 text-left transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 ${
                              isSelected
                                ? 'border-cyan-500 bg-cyan-500/10 dark:bg-cyan-500/20 shadow-xs'
                                : 'border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700 bg-white dark:bg-zinc-800/40'
                            }`}
                          >
                            <span
                              className="w-6 h-6 rounded-full border border-black/20 flex-shrink-0 shadow-xs"
                              style={{ backgroundColor: col.hex }}
                              aria-hidden="true"
                            />
                            <div className="min-w-0">
                              <span className="text-xs font-bold block truncate text-zinc-900 dark:text-white">
                                {col.name}
                              </span>
                              <span className="text-[11px] text-zinc-700 dark:text-zinc-300 block truncate">
                                {col.dysonMatch}
                              </span>
                            </div>
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  {/* 2. Environment & Material Choice (Indoor PLA, Indoor+ PLA+, Outdoor PETG) */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-bold uppercase tracking-wider text-zinc-800 dark:text-zinc-200 block">
                        2. Where Will You Use It? (Material)
                      </label>
                      <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
                        Indoor (PLA) → Outdoor 75°C (PETG)
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                      {MATERIALS.map((mat) => {
                        const isSelected = selectedMaterial.id === mat.id
                        const badgeText =
                          mat.id === 'pla'
                            ? 'Everyday Indoor • PLA'
                            : mat.id === 'pla_plus'
                            ? 'Heavy-Use Indoor • PLA+'
                            : 'All-Weather • 75°C PETG'
                        const badgeColor =
                          mat.id === 'pla'
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800'
                            : mat.id === 'pla_plus'
                            ? 'bg-cyan-50 text-cyan-800 border-cyan-200 dark:bg-cyan-950/60 dark:text-cyan-300 dark:border-cyan-800'
                            : 'bg-purple-50 text-purple-800 border-purple-200 dark:bg-purple-950/60 dark:text-purple-300 dark:border-purple-800'

                        return (
                          <button
                            key={mat.id}
                            type="button"
                            onClick={() => setSelectedMaterial(mat)}
                            className={`p-4 rounded-xl border text-left transition cursor-pointer flex flex-col justify-between focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 ${
                              isSelected
                                ? 'border-cyan-500 bg-cyan-500/10 dark:bg-cyan-500/20 text-zinc-900 dark:text-white shadow-xs'
                                : 'border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-800/40 text-zinc-800 dark:text-zinc-200 hover:border-zinc-300 dark:hover:border-zinc-700'
                            }`}
                          >
                            <div>
                              <div className="flex items-center justify-between mb-1.5">
                                <span className="font-extrabold text-sm text-zinc-900 dark:text-white">{mat.name}</span>
                                {isSelected && <Check className="w-4 h-4 text-cyan-500" aria-hidden="true" />}
                              </div>

                              <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-semibold border mb-2.5 ${badgeColor}`}>
                                {badgeText}
                              </span>

                              <p className="text-xs text-zinc-700 dark:text-zinc-200 leading-relaxed">
                                {mat.description}
                              </p>
                            </div>

                            <div className="mt-3 pt-2.5 border-t border-zinc-200/80 dark:border-zinc-800 text-[11px] font-medium text-zinc-700 dark:text-zinc-300 flex justify-between">
                              <span>Durability</span>
                              <span className="font-bold text-zinc-900 dark:text-white">
                                {'★'.repeat(mat.durabilityRating)}{'☆'.repeat(5 - mat.durabilityRating)}
                              </span>
                            </div>
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  {/* 3. Strength & Build Density */}
                  <div className="space-y-3">
                    <label className="text-xs font-bold uppercase tracking-wider text-zinc-800 dark:text-zinc-200 block">
                      3. Select Strength Level
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                      {INFILL_OPTIONS.map((inf) => {
                        const isSelected = selectedInfill.id === inf.id
                        return (
                          <button
                            key={inf.id}
                            type="button"
                            onClick={() => setSelectedInfill(inf)}
                            className={`p-4 rounded-xl border text-left transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 ${
                              isSelected
                                ? 'border-cyan-500 bg-cyan-500/10 dark:bg-cyan-500/20 shadow-xs'
                                : 'border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700'
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <span className="font-bold text-sm text-zinc-900 dark:text-white">{inf.name}</span>
                              <span className="text-[11px] font-semibold text-zinc-700 dark:text-zinc-300">
                                {inf.priceOffset === 0 ? 'Included' : `+$${inf.priceOffset.toFixed(2)}`}
                              </span>
                            </div>
                            <p className="text-xs text-zinc-700 dark:text-zinc-200 mt-1.5 leading-relaxed">
                              {inf.description}
                            </p>
                          </button>
                        )
                      })}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Sticky Drawer Footer */}
            <div className="shrink-0 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/60 px-4 sm:px-8 py-4">
              <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
                {/* Quantity */}
                <div className="flex items-center gap-3">
                  <span className="text-xs font-semibold text-zinc-500">Qty:</span>
                  <div className="flex items-center border border-zinc-300 dark:border-zinc-700 rounded-xl overflow-hidden bg-white dark:bg-zinc-900">
                    <button
                      onClick={() => setCustomQuantity(Math.max(1, customQuantity - 1))}
                      aria-label="Decrease quantity"
                      className="p-2.5 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-300 cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                    <span className="px-3.5 text-sm font-bold font-mono text-zinc-900 dark:text-white">
                      {customQuantity}
                    </span>
                    <button
                      onClick={() => setCustomQuantity(customQuantity + 1)}
                      aria-label="Increase quantity"
                      className="p-2.5 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-300 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                {/* Add or Update Cart button */}
                <button
                  onClick={handleAddToCart}
                  className="px-6 sm:px-8 py-3 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-sm shadow-md transition flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:ring-offset-2 cursor-pointer"
                >
                  {editingCartItemId ? (
                    <>
                      <Check className="w-4 h-4" aria-hidden="true" />
                      Update Cart • ${(calculateCustomPrice(customizingProduct, selectedMaterial, selectedInfill) * customQuantity).toFixed(2)}
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                      Add to Cart • ${(calculateCustomPrice(customizingProduct, selectedMaterial, selectedInfill) * customQuantity).toFixed(2)}
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* DRAWER: SHOPPING CART & CHECKOUT SIMULATOR              */}
      {/* ======================================================== */}
      {isCartOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="cart-drawer-title"
          className="fixed inset-0 z-50 flex justify-end bg-zinc-950/70 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div className="w-full max-w-md bg-white dark:bg-zinc-900 h-full shadow-2xl flex flex-col border-l border-zinc-200 dark:border-zinc-800">
            {/* Drawer Header */}
            <div className="p-6 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-cyan-500" aria-hidden="true" />
                <h2 id="cart-drawer-title" className="font-bold text-lg text-zinc-900 dark:text-white">
                  Your 3D Print Queue
                </h2>
                <span className="text-xs bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 font-bold px-2 py-0.5 rounded-full">
                  {cartTotalItems}
                </span>
              </div>
              <button
                onClick={() => setIsCartOpen(false)}
                aria-label="Close cart"
                className="p-2 rounded-xl text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            {/* Free Shipping Meter */}
            <div className="px-6 py-3 bg-zinc-50 dark:bg-zinc-800/40 border-b border-zinc-200 dark:border-zinc-800">
              <div className="flex items-center justify-between text-xs mb-1.5 font-medium">
                <span className="text-zinc-600 dark:text-zinc-400">
                  {freeShippingMet
                    ? '🎉 Free Expedited Shipping Unlocked!'
                    : `Add $${(freeShippingThreshold - cartSubtotal).toFixed(2)} more for Free Shipping`}
                </span>
                <span className="font-bold text-zinc-900 dark:text-white">
                  ${cartSubtotal.toFixed(2)} / ${freeShippingThreshold}
                </span>
              </div>
              <div className="w-full h-1.5 bg-zinc-200 dark:bg-zinc-700 rounded-full overflow-hidden">
                <div
                  className="bg-cyan-500 h-full transition-all duration-300"
                  style={{ width: `${Math.min(100, (cartSubtotal / freeShippingThreshold) * 100)}%` }}
                />
              </div>
            </div>

            {/* Click to Edit Hint */}
            {cart.length > 0 && (
              <div className="px-6 py-2 bg-cyan-50/60 dark:bg-cyan-950/20 border-b border-cyan-100 dark:border-cyan-900/30 text-[11px] text-cyan-800 dark:text-cyan-300 flex items-center gap-1.5">
                <Pencil className="w-3 h-3 text-cyan-500 shrink-0" aria-hidden="true" />
                <span>Tip: Click any item below to edit its material, color, or infill</span>
              </div>
            )}

            {/* Cart Items List */}
            <div className="flex-1 p-6 space-y-4 overflow-y-auto">
              {cart.length === 0 ? (
                <div className="text-center py-16 space-y-3">
                  <Box className="w-12 h-12 text-zinc-400 mx-auto" aria-hidden="true" />
                  <p className="font-semibold text-zinc-800 dark:text-zinc-200">Your print queue is empty</p>
                  <p className="text-xs text-zinc-500">Configure an attachment to start printing.</p>
                </div>
              ) : (
                cart.map((item) => (
                  <div
                    key={item.cartId}
                    onClick={ENABLE_CUSTOMIZER ? () => handleEditCartItem(item) : undefined}
                    className={`group/cartitem p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-800/40 space-y-2.5 shadow-xs transition ${
                      ENABLE_CUSTOMIZER
                        ? 'hover:border-cyan-500/60 dark:hover:border-cyan-500/50 hover:shadow-md cursor-pointer'
                        : ''
                    }`}
                    title={ENABLE_CUSTOMIZER ? `Click to edit configuration for ${item.product.name}` : undefined}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <h3 className="font-bold text-sm text-zinc-900 dark:text-white leading-tight group-hover/cartitem:text-cyan-600 dark:group-hover/cartitem:text-cyan-400 transition-colors">
                          {item.product.name}
                        </h3>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                            <Check className="w-3 h-3" aria-hidden="true" /> Fit: {item.selectedModel}
                          </span>
                          {ENABLE_CUSTOMIZER && (
                            <>
                              <span className="text-zinc-300 dark:text-zinc-700">•</span>
                              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-cyan-600 dark:text-cyan-400">
                                <Pencil className="w-2.5 h-2.5" aria-hidden="true" /> Edit
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          updateQuantity(item.cartId, -item.quantity)
                        }}
                        aria-label={`Remove ${item.product.name} from cart`}
                        className="text-zinc-400 hover:text-rose-500 p-1.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-700/60 transition cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>

                    {/* Color Chip for individual items (and full specs when customizer is enabled) */}
                    {(ENABLE_CUSTOMIZER || item.product.category !== 'Wall System Kits') && (
                      <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
                        {ENABLE_CUSTOMIZER && (
                          <span className="px-2 py-0.5 rounded-md bg-zinc-100 dark:bg-zinc-700/80 font-medium text-zinc-700 dark:text-zinc-300">
                            {item.material.name}
                          </span>
                        )}
                        <span className="px-2 py-0.5 rounded-md bg-zinc-100 dark:bg-zinc-700/80 font-medium text-zinc-700 dark:text-zinc-300 flex items-center gap-1">
                          <span
                            className="w-2.5 h-2.5 rounded-full inline-block border border-black/10"
                            style={{ backgroundColor: item.color.hex }}
                            aria-hidden="true"
                          />
                          {item.color.name}
                        </span>
                        {ENABLE_CUSTOMIZER && (
                          <span className="px-2 py-0.5 rounded-md bg-zinc-100 dark:bg-zinc-700/80 font-medium text-zinc-700 dark:text-zinc-300">
                            {item.infill.name}
                          </span>
                        )}
                      </div>
                    )}

                    {/* Quantity & Subtotal */}
                    <div
                      className="flex items-center justify-between pt-2 border-t border-zinc-100 dark:border-zinc-700/60"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="flex items-center border border-zinc-200 dark:border-zinc-700 rounded-lg overflow-hidden bg-zinc-50 dark:bg-zinc-900">
                        <button
                          onClick={() => updateQuantity(item.cartId, -1)}
                          aria-label="Decrease quantity"
                          className="px-2 py-1 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-800 cursor-pointer"
                        >
                          <Minus className="w-3 h-3" aria-hidden="true" />
                        </button>
                        <span className="px-2 text-xs font-bold font-mono text-zinc-900 dark:text-white">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.cartId, 1)}
                          aria-label="Increase quantity"
                          className="px-2 py-1 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-800 cursor-pointer"
                        >
                          <Plus className="w-3 h-3" aria-hidden="true" />
                        </button>
                      </div>

                      <div className="text-right">
                        <span className="font-mono font-bold text-sm text-zinc-900 dark:text-white block">
                          ${(item.unitPrice * item.quantity).toFixed(2)}
                        </span>
                        <span className="text-[10px] text-zinc-400">
                          ${item.unitPrice.toFixed(2)} each
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Drawer Footer & Checkout Button */}
            {cart.length > 0 && (
              <div className="p-6 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800/80 space-y-4">
                <div className="space-y-1.5 text-xs">
                  <div className="flex justify-between text-zinc-600 dark:text-zinc-400">
                    <span>Manufacturing Subtotal</span>
                    <span className="font-mono font-semibold text-zinc-900 dark:text-white">
                      ${cartSubtotal.toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between text-zinc-600 dark:text-zinc-400">
                    <span>Shipping</span>
                    <span className="font-mono font-semibold text-zinc-900 dark:text-white">
                      {shippingCost === 0 ? 'FREE' : `$${shippingCost.toFixed(2)}`}
                    </span>
                  </div>
                  <div className="flex justify-between text-base font-bold text-zinc-900 dark:text-white pt-2 border-t border-zinc-200 dark:border-zinc-700">
                    <span>Estimated Total</span>
                    <span className="font-mono text-cyan-600 dark:text-cyan-400">
                      ${orderTotal.toFixed(2)}
                    </span>
                  </div>
                </div>

                {queueStatus.state === 'overflow_24h' && (
                  <div className="rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-300 dark:border-amber-700/70 p-3 text-xs text-amber-900 dark:text-amber-200 leading-relaxed">
                    <strong className="font-bold">Today&apos;s Print Batch is Full:</strong> Ordering now
                    reserves your spot in <strong>Tomorrow&apos;s Batch (+24h dispatch)</strong>.
                  </div>
                )}

                {queueStatus.state === 'paused' ? (
                  <div className="rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-300 dark:border-rose-700/70 p-4 space-y-2 text-xs text-rose-900 dark:text-rose-200">
                    <p className="font-extrabold text-sm text-rose-700 dark:text-rose-300">
                      Checkout Paused — Quality Over Quantity
                    </p>
                    <p className="leading-relaxed">
                      Forma is a <strong>one-person workshop</strong> focused on quality over quantity. Every part is personally printed and hand-inspected to ±0.15mm before shipping. Today and tomorrow&apos;s print batches are completely full—checkout will reopen tomorrow morning.
                    </p>
                  </div>
                ) : (
                  <button
                    disabled={isCheckingOut}
                    onClick={async () => {
                      const nextBatch = getNextAvailableBatch(queueStatus)
                      if (!nextBatch) return
                      setIsCheckingOut(true)
                      try {
                        const result = await initiateCheckout(cart, nextBatch)
                        if (result.url) {
                          window.location.href = result.url
                          return
                        }
                        if (result.error) {
                          alert(`Stripe Checkout note: ${result.error}`)
                          return
                        }
                        if (result.orderSummary) {
                          const simOrder = createOrderFromCart(cart, {
                            orderId: result.orderSummary.orderId,
                            batch: nextBatch,
                          })
                          setQueueOrders((prev) => [simOrder, ...prev])
                          setOrderConfirmed({
                            id: result.orderSummary.orderId,
                            total: result.orderSummary.total,
                            count: result.orderSummary.itemCount,
                            subtotal: result.orderSummary.subtotal,
                            shipping: result.orderSummary.shipping,
                            payload: result.orderSummary.payload,
                          })
                          setCart([])
                          setIsCartOpen(false)
                        }
                      } catch (err: any) {
                        console.error('Checkout error:', err)
                        alert(`Checkout error: ${err.message || err}`)
                      } finally {
                        setIsCheckingOut(false)
                      }
                    }}
                    className="w-full py-3.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 disabled:opacity-60 text-zinc-950 font-bold text-sm shadow-md transition flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:ring-offset-2 cursor-pointer"
                  >
                    <CreditCard className="w-4 h-4 text-zinc-950" aria-hidden="true" />
                    {isCheckingOut
                      ? 'Opening Stripe Checkout...'
                      : queueStatus.state === 'overflow_24h'
                      ? 'Checkout for Tomorrow’s Batch (+24h)'
                      : 'Proceed to Stripe Checkout'}
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL 2: INTERACTIVE MODEL FINDER DIAGNOSTIC            */}
      {/* ======================================================== */}
      {isModelFinderOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="model-finder-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/70 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div className="relative w-full max-w-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl shadow-2xl p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-semibold text-cyan-600 dark:text-cyan-400 uppercase tracking-wider">
                  Compatibility Diagnostic
                </span>
                <h2 id="model-finder-title" className="text-xl font-bold text-zinc-900 dark:text-white">
                  Identify Your Dyson Model
                </h2>
              </div>
              <button
                onClick={() => setIsModelFinderOpen(false)}
                aria-label="Close diagnostic"
                className="p-2 rounded-xl text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            {diagnosticStep === 1 && (
              <div className="space-y-4">
                <p className="text-sm text-zinc-600 dark:text-zinc-300">
                  <strong>Question 1:</strong> Look at your vacuum battery. How does it attach to the main handle?
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    onClick={() => {
                      handleDiagnosticSelect('screw', 'none')
                    }}
                    className="p-4 rounded-2xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800/60 hover:border-cyan-500 text-left transition cursor-pointer"
                  >
                    <span className="font-bold text-sm text-zinc-900 dark:text-white block">
                      Screw-In Battery
                    </span>
                    <span className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 block">
                      Fastened with 3 small Philips screws. No red release clip on battery.
                    </span>
                    <span className="inline-block mt-2 text-xs font-semibold text-cyan-600 dark:text-cyan-400">
                      Matches → Dyson V7 / V8
                    </span>
                  </button>

                  <button
                    onClick={() => {
                      setDiagnosticStep(2)
                    }}
                    className="p-4 rounded-2xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800/60 hover:border-cyan-500 text-left transition cursor-pointer"
                  >
                    <span className="font-bold text-sm text-zinc-900 dark:text-white block">
                      Click-In Battery
                    </span>
                    <span className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 block">
                      Has a large red button on the battery pack to swap batteries instantly.
                    </span>
                    <span className="inline-block mt-2 text-xs font-semibold text-cyan-600 dark:text-cyan-400">
                      Next Step → V10, V11, V12, V15
                    </span>
                  </button>
                </div>
              </div>
            )}

            {diagnosticStep === 2 && (
              <div className="space-y-4">
                <p className="text-sm text-zinc-600 dark:text-zinc-300">
                  <strong>Question 2:</strong> Does your vacuum have a digital LCD screen on the back of the motor?
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    onClick={() => handleDiagnosticSelect('click', 'lcd')}
                    className="p-4 rounded-2xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800/60 hover:border-cyan-500 text-left transition cursor-pointer"
                  >
                    <span className="font-bold text-sm text-zinc-900 dark:text-white block">
                      Yes, Round Color LCD Screen
                    </span>
                    <span className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 block">
                      Shows exact minute countdown and particle particle graph.
                    </span>
                    <span className="inline-block mt-2 text-xs font-semibold text-cyan-600 dark:text-cyan-400">
                      Matches → Dyson V15 / V11
                    </span>
                  </button>

                  <button
                    onClick={() => handleDiagnosticSelect('click', 'led')}
                    className="p-4 rounded-2xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800/60 hover:border-cyan-500 text-left transition cursor-pointer"
                  >
                    <span className="font-bold text-sm text-zinc-900 dark:text-white block">
                      No Screen (LED Lights Only)
                    </span>
                    <span className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 block">
                      Simple 3-LED battery indicator lights on the battery flank.
                    </span>
                    <span className="inline-block mt-2 text-xs font-semibold text-cyan-600 dark:text-cyan-400">
                      Matches → Dyson V10 Cyclone
                    </span>
                  </button>
                </div>

                <button
                  onClick={() => setDiagnosticStep(1)}
                  className="text-xs text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-300 flex items-center gap-1 font-semibold"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  Back to Question 1
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL 3: ORDER CONFIRMATION & PRINT FARM SIMULATION     */}
      {/* ======================================================== */}
      {orderConfirmed && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirmation-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/70 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div className="relative w-full max-w-md bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl shadow-2xl p-8 text-center space-y-5">
            <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center mx-auto border border-emerald-500/20">
              <CheckCircle2 className="w-8 h-8" aria-hidden="true" />
            </div>

            <div className="space-y-1">
              <span className="text-xs font-bold text-cyan-600 dark:text-cyan-400 uppercase tracking-wider">
                Order Received • {orderConfirmed.id}
              </span>
              <h2 id="confirmation-title" className="text-2xl font-extrabold text-zinc-900 dark:text-white">
                Dispatched to Print Farm!
              </h2>
              <p className="text-xs text-zinc-600 dark:text-zinc-400">
                Your order of {orderConfirmed.count} custom Dyson components (${orderConfirmed.total.toFixed(2)}) is now queued for slicing and bed scheduling.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700/60 text-left text-xs space-y-2">
              <div className="flex justify-between">
                <span className="text-zinc-500">Order Subtotal:</span>
                <span className="font-semibold text-zinc-900 dark:text-zinc-100">${orderConfirmed.subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Shipping:</span>
                <span className="font-semibold text-zinc-900 dark:text-zinc-100">{orderConfirmed.shipping === 0 ? 'FREE' : `$${orderConfirmed.shipping.toFixed(2)}`}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Facility:</span>
                <span className="font-semibold text-zinc-900 dark:text-zinc-100">Prusa MK4 Farm #3 (Boston, MA)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Estimated Dispatch:</span>
                <span className="font-semibold text-emerald-600 dark:text-emerald-400">Within 24–48 Hours</span>
              </div>
            </div>

            {/* Expandable Stripe & Shipping Technical Inspection */}
            {orderConfirmed.payload && (
              <div className="text-left">
                <button
                  type="button"
                  onClick={() => setShowStripePayload(!showStripePayload)}
                  className="text-xs text-cyan-600 dark:text-cyan-400 font-semibold hover:underline flex items-center gap-1"
                >
                  <Cpu className="w-3.5 h-3.5" aria-hidden="true" />
                  {showStripePayload ? 'Hide Stripe & Shipping Payload' : 'Inspect Production Stripe Payload'}
                </button>

                {showStripePayload && (
                  <div className="mt-2 p-3 rounded-xl bg-zinc-900 text-zinc-300 font-mono text-[11px] overflow-x-auto max-h-48 border border-zinc-700 space-y-2">
                    <div className="text-cyan-400 font-bold text-[10px] uppercase">
                      ✓ Production Stripe Session & Line Items Formatted:
                    </div>
                    <pre className="text-[10px] leading-tight text-zinc-400 whitespace-pre-wrap">
                      {JSON.stringify(orderConfirmed.payload, null, 2)}
                    </pre>
                  </div>
                )}
              </div>
            )}

            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => {
                  const idToTrack = orderConfirmed.id
                  setOrderConfirmed(null)
                  setTrackedOrderId(idToTrack)
                  const url = new URL(window.location.href)
                  url.searchParams.set('track', idToTrack)
                  window.history.replaceState({}, document.title, url.toString())
                }}
                className="w-full py-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-zinc-950 font-bold text-sm shadow-md transition cursor-pointer"
              >
                Track Live Order Status →
              </button>
              <button
                onClick={() => setOrderConfirmed(null)}
                className="w-full py-3 rounded-xl bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 font-bold text-sm shadow-md transition cursor-pointer"
              >
                Back to Catalog
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL 4: IN-APP DESIGN & ACCESSIBILITY GUIDELINES        */}
      {/* ======================================================== */}
      {isGuidelinesOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="guidelines-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/70 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div className="relative w-full max-w-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl shadow-2xl overflow-hidden my-8 flex flex-col max-h-[85vh]">
            <div className="px-6 py-5 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-cyan-500" aria-hidden="true" />
                <h2 id="guidelines-title" className="text-xl font-bold text-zinc-900 dark:text-white">
                  Design & WCAG 2.1 AA Accessibility Guidelines
                </h2>
              </div>
              <button
                onClick={() => setIsGuidelinesOpen(false)}
                aria-label="Close guidelines modal"
                className="p-2 rounded-xl text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-6 text-sm text-zinc-700 dark:text-zinc-300">
              <div className="p-4 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-700 dark:text-cyan-300 text-xs">
                <strong>Project Rule:</strong> This file is permanently stored at <code className="font-mono bg-cyan-500/20 px-1 py-0.5 rounded">DESIGN_GUIDELINES.md</code> in the repository root. All builds related to this project must conform to these specifications.
              </div>

              <div className="space-y-2">
                <h3 className="font-bold text-base text-zinc-900 dark:text-white">1. WCAG 2.1 Level AA Compliance</h3>
                <ul className="list-disc pl-5 space-y-1 text-xs text-zinc-600 dark:text-zinc-400">
                  <li><strong>Contrast Ratio:</strong> ≥ 4.5:1 for normal text against background; ≥ 3:1 for large text and UI components. Verified across both light and dark modes.</li>
                  <li><strong>Keyboard Navigation:</strong> All interactive controls operable via <kbd className="font-mono bg-zinc-200 dark:bg-zinc-800 px-1 rounded">Tab</kbd>, <kbd className="font-mono bg-zinc-200 dark:bg-zinc-800 px-1 rounded">Enter</kbd>, <kbd className="font-mono bg-zinc-200 dark:bg-zinc-800 px-1 rounded">Space</kbd>, and <kbd className="font-mono bg-zinc-200 dark:bg-zinc-800 px-1 rounded">Esc</kbd>. Focus rings are never hidden.</li>
                  <li><strong>ARIA & Semantics:</strong> Explicit dialog roles (<code className="font-mono text-[11px]">role="dialog"</code>), live announcements (<code className="font-mono text-[11px]">aria-live="polite"</code>), and skip links.</li>
                  <li><strong>Touch Targets:</strong> Interactive elements maintain a minimum target size of 44x44px.</li>
                </ul>
              </div>

              <div className="space-y-2">
                <h3 className="font-bold text-base text-zinc-900 dark:text-white">2. Technical 3D Printing Specifications</h3>
                <ul className="list-disc pl-5 space-y-1 text-xs text-zinc-600 dark:text-zinc-400">
                  <li><strong>Tolerances:</strong> Calibrated to ±0.15mm to mirror factory Dyson quick-release detents.</li>
                  <li><strong>Materials:</strong> PETG Technical for structural docks; Tough PLA+ for airflow nozzles; TPU 95A elastomer for non-scratch bumpers.</li>
                  <li><strong>Infill Profiles:</strong> 25% Residential, 55% Reinforced, 100% Ultra-Solid.</li>
                </ul>
              </div>

              <div className="space-y-2">
                <h3 className="font-bold text-base text-zinc-900 dark:text-white">3. Compatibility Architecture</h3>
                <p className="text-xs text-zinc-600 dark:text-zinc-400">
                  Every product displays a model-specific verification badge. Users can lock their model globally, or use the interactive diagnostic finder to identify battery and display characteristics.
                </p>
              </div>
            </div>

            <div className="px-6 py-4 bg-zinc-50 dark:bg-zinc-800/80 border-t border-zinc-200 dark:border-zinc-800 flex justify-end">
              <button
                onClick={() => setIsGuidelinesOpen(false)}
                className="px-4 py-2 rounded-xl bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 font-semibold text-xs"
              >
                Close Guidelines
              </button>
            </div>
          </div>
        </div>
      )}
      <DirectFeedbackModal
        isOpen={isFeedbackOpen}
        onClose={() => setIsFeedbackOpen(false)}
        products={PRODUCTS}
        onSubmitFeedback={(item) => {
          setMakerFeedback((prev) => [item, ...prev])
          insertFeedbackToSupabase(item)
        }}
      />

      {/* Fullscreen Photo Lightbox (Product Gallery & Customer Review Photos) */}
      {lightboxPhoto && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Enlarged photo preview"
          className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-zinc-950/90 backdrop-blur-sm animate-backdrop-fade"
          onClick={() => setLightboxPhoto(null)}
        >
          <button
            type="button"
            onClick={() => setLightboxPhoto(null)}
            aria-label="Close photo preview"
            className="absolute top-4 right-4 p-2.5 rounded-full bg-zinc-800/90 hover:bg-zinc-700 text-white transition cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
          <img
            src={lightboxPhoto}
            alt="Enlarged preview"
            className="max-w-full max-h-[85vh] rounded-2xl shadow-2xl object-contain"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  )
}

export default App
