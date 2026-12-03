import type { MakerFeedback, Product, ProductReview } from '../types'
import { supabase } from '../lib/supabase'

const REVIEWS_STORAGE_KEY = 'forma_product_reviews_v1'
const FEEDBACK_STORAGE_KEY = 'forma_maker_feedback_v1'

const BASELINE_REVIEWS: Record<string, ProductReview[]> = {
  'accessory-storage-wall-mount': [
    {
      id: 'rev-base-1',
      productId: 'accessory-storage-wall-mount',
      author: 'Marcus T.',
      rating: 5,
      title: 'Clicks in just like the factory Dyson dock',
      comment: 'Zero wobble on my V15 attachments. Mounted it inside my laundry closet with two drywall anchors and it feels rock solid.',
      configSummary: 'Outdoor (PETG) • Iron Grey • Stronger',
      createdAt: '2026-10-18T14:20:00Z',
      verified: true,
    },
    {
      id: 'rev-base-2',
      productId: 'accessory-storage-wall-mount',
      author: 'Elena R.',
      rating: 5,
      title: 'Cleanest print finish I have bought online',
      comment: 'No stringing, tight detents, and arrived in 2 days. Finally got all my vacuum heads off the floor.',
      configSummary: 'Indoor + (PLA+) • Matte Stealth Black • Strong',
      createdAt: '2026-11-02T09:15:00Z',
      verified: true,
    },
  ],
  'v15-car-detailing-nozzle-set': [
    {
      id: 'rev-base-3',
      productId: 'v15-car-detailing-nozzle-set',
      author: 'Devon K.',
      rating: 5,
      title: 'Reaches under SUV seat rails effortlessly',
      comment: 'The slim 14mm wand pulled years of crumbs out from between my center console and seats. Zero air whistle.',
      configSummary: 'Indoor + (PLA+) • Iron Grey • Strong',
      createdAt: '2026-10-29T18:40:00Z',
      verified: true,
    },
  ],
  'zero-fatigue-trigger-lock': [
    {
      id: 'rev-base-4',
      productId: 'zero-fatigue-trigger-lock',
      author: 'Hannah L.',
      rating: 5,
      title: 'Saved my index finger on deep-clean days',
      comment: 'Snaps onto my V11 in 5 seconds and flips on/off smoothly with one thumb. Should come with the vacuum.',
      configSummary: 'Indoor + (PLA+) • Signature Fuchsia • Strong',
      createdAt: '2026-11-05T11:10:00Z',
      verified: true,
    },
  ],
  'wall-system-kit-small': [
    {
      id: 'rev-kit-sm-1',
      productId: 'wall-system-kit-small',
      author: 'Caleb M.',
      rating: 5,
      title: 'Cleanest 2x2 starter above my miter station',
      comment: 'Mounted the 4 panels in 20 minutes with the included hardware. Having each panel mount independently meant I could space them cleanly around an outlet.',
      configSummary: 'Workshop (PETG) • Matte Stealth Black • Strong',
      createdAt: '2026-11-18T15:10:00Z',
      verified: true,
    },
    {
      id: 'rev-kit-sm-2',
      productId: 'wall-system-kit-small',
      author: 'Rachel D.',
      rating: 5,
      title: 'Zero sag and the 1/2-inch standoff looks architectural',
      comment: 'Holds my DeWalt drill, impact, and two 5Ah packs without budging. Already planning to add another Small kit next month.',
      configSummary: 'Workshop (PETG) • Iron Grey • Stronger',
      createdAt: '2026-11-24T10:05:00Z',
      verified: true,
    },
  ],
  'wall-system-kit-medium': [
    {
      id: 'rev-kit-md-1',
      productId: 'wall-system-kit-medium',
      author: 'Trevor H.',
      rating: 5,
      title: 'Best sweet spot for a home woodworking shop',
      comment: 'Six panels covered my drill/driver pair, orbital sander, jigsaw, and dual charger dock with room left over. Matte black finish makes the DeWalt yellow pop.',
      configSummary: 'Workshop (PETG) • Matte Stealth Black • Stronger',
      createdAt: '2026-11-20T17:45:00Z',
      verified: true,
    },
    {
      id: 'rev-kit-md-2',
      productId: 'wall-system-kit-medium',
      author: 'Jordan P.',
      rating: 5,
      title: 'Rock-solid mounting hardware and thoughtful extras',
      comment: 'Everything lined up effortlessly and the two spare non-structural attachment parts came in handy when I rearranged my layout.',
      configSummary: 'Workshop (PETG) • Iron Grey • Strong',
      createdAt: '2026-11-27T09:30:00Z',
      verified: true,
    },
  ],
  'wall-system-kit-large': [
    {
      id: 'rev-kit-lg-1',
      productId: 'wall-system-kit-large',
      author: 'Nate W.',
      rating: 5,
      title: 'Finally got every 20V MAX tool off my workbench',
      comment: 'Eight panels gave me dedicated zones for drivers, saws, sanders, and a 4-battery charging bay. Looks like a custom cabinet shop wall.',
      configSummary: 'Workshop (PETG) • Matte Stealth Black • Stronger',
      createdAt: '2026-11-22T13:15:00Z',
      verified: true,
    },
    {
      id: 'rev-kit-lg-2',
      productId: 'wall-system-kit-large',
      author: 'Samira K.',
      rating: 5,
      title: 'Independent panels make French-cleat alignment unnecessary',
      comment: 'I split my 8 panels into a 6-panel main wall and 2-panel sanding station by my downdraft table. Standardized slots work identically on every panel.',
      configSummary: 'Workshop (PETG) • Matte Stealth Black • Strong',
      createdAt: '2026-11-28T16:20:00Z',
      verified: true,
    },
  ],
  'wall-system-kit-xl': [
    {
      id: 'rev-kit-xl-1',
      productId: 'wall-system-kit-xl',
      author: 'Greg B.',
      rating: 5,
      title: 'Full-wall transformation at $10 a panel',
      comment: 'Outfitted an entire 8-foot garage bay with the 12-panel kit. Every DeWalt saw, router, driver, and battery has a home and nothing rattles when the garage door runs.',
      configSummary: 'Workshop (PETG) • Matte Stealth Black • Solid',
      createdAt: '2026-11-25T11:50:00Z',
      verified: true,
    },
    {
      id: 'rev-kit-xl-2',
      productId: 'wall-system-kit-xl',
      author: 'Owen L.',
      rating: 5,
      title: 'Consistent tolerances across all 12 panels',
      comment: 'Every single panel had identical slot geometry and clean rounded edges. Best value if you already own a full DeWalt 20V lineup.',
      configSummary: 'Workshop (PETG) • Iron Grey • Stronger',
      createdAt: '2026-11-29T14:05:00Z',
      verified: true,
    },
  ],
  'single-modular-wall-panel': [
    {
      id: 'rev-single-panel-1',
      productId: 'single-modular-wall-panel',
      author: 'Derek S.',
      rating: 5,
      title: 'Seamless add-on next to my 4-panel starter kit',
      comment: 'Picked up two single panels to expand above my drill press. Color, slot spacing, and 1/2" wall standoff match my original kit identically.',
      configSummary: 'Matte Black',
      createdAt: '2026-11-30T16:10:00Z',
      verified: true,
    },
    {
      id: 'rev-single-panel-2',
      productId: 'single-modular-wall-panel',
      author: 'Alyssa V.',
      rating: 5,
      title: 'Perfect for a compact charging nook',
      comment: 'Mounted one panel right beside my workbench outlet for a DeWalt charger and two batteries. Standoff hardware was included and went up in 5 minutes.',
      configSummary: 'Matte Black',
      createdAt: '2026-12-01T11:25:00Z',
      verified: true,
    },
  ],
}

export function loadUserReviews(): ProductReview[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = localStorage.getItem(REVIEWS_STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function saveUserReviews(reviews: ProductReview[]): void {
  if (typeof window === 'undefined') return
  localStorage.setItem(REVIEWS_STORAGE_KEY, JSON.stringify(reviews))
}

export function getReviewsForProduct(
  productId: string,
  userReviews: ProductReview[]
): ProductReview[] {
  const custom = userReviews.filter((r) => r.productId === productId)
  const baseline = BASELINE_REVIEWS[productId] || [
    {
      id: `rev-default-${productId}`,
      productId,
      author: 'Verified Workshop Buyer',
      rating: 5,
      title: 'Dialed-in tolerances and sturdy build',
      comment: 'Fits snugly right out of the box with a clean matte finish. Fast turnaround from the workshop.',
      configSummary: 'Indoor + (PLA+) • Iron Grey',
      createdAt: '2026-11-08T12:00:00Z',
      verified: true,
    },
  ]
  return [...custom, ...baseline]
}

export function getLiveProductRating(
  product: Product,
  userReviews: ProductReview[]
): { rating: number; count: number } {
  const added = userReviews.filter((r) => r.productId === product.id)
  if (added.length === 0) {
    return { rating: product.rating, count: product.reviewsCount }
  }
  const baseTotal = product.rating * product.reviewsCount
  const addedTotal = added.reduce((sum, r) => sum + r.rating, 0)
  const totalCount = product.reviewsCount + added.length
  return {
    rating: Number(((baseTotal + addedTotal) / totalCount).toFixed(2)),
    count: totalCount,
  }
}

export function loadMakerFeedback(): MakerFeedback[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = localStorage.getItem(FEEDBACK_STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function saveMakerFeedback(items: MakerFeedback[]): void {
  if (typeof window === 'undefined') return
  localStorage.setItem(FEEDBACK_STORAGE_KEY, JSON.stringify(items))
}

/**
 * Resizes and compresses a user-uploaded or camera-captured photo into a compact JPEG data URL
 * so customer review photos render crisply and fit comfortably in localStorage.
 */
export function compressReviewPhoto(file: File, maxWidth = 800, quality = 0.78): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('Failed to read image file'))
    reader.onload = () => {
      const img = new Image()
      img.onerror = () => reject(new Error('Invalid image file'))
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1
        const width = Math.round(img.width * scale)
        const height = Math.round(img.height * scale)

        const canvas = document.createElement('canvas')
        canvas.width = width
        canvas.height = height
        const ctx = canvas.getContext('2d')
        if (!ctx) {
          reject(new Error('Canvas unavailable'))
          return
        }
        ctx.drawImage(img, 0, 0, width, height)
        resolve(canvas.toDataURL('image/jpeg', quality))
      }
      img.src = String(reader.result)
    }
    reader.readAsDataURL(file)
  })
}

export async function fetchReviewsFromSupabase(): Promise<ProductReview[] | null> {
  if (!supabase) return null
  try {
    const { data, error } = await supabase
      .from('product_reviews')
      .select('*')
      .order('created_at', { ascending: false })
    if (error || !data) return null
    return data.map((row: any) => ({
      id: row.id,
      productId: row.product_id,
      author: row.author,
      rating: row.rating,
      title: row.title,
      comment: row.comment,
      configSummary: row.config_summary || undefined,
      photos: Array.isArray(row.photos) ? row.photos : undefined,
      createdAt: row.created_at,
      verified: Boolean(row.verified),
    }))
  } catch {
    return null
  }
}

export async function insertReviewToSupabase(review: ProductReview): Promise<void> {
  if (!supabase) return
  try {
    await supabase.from('product_reviews').insert({
      id: review.id,
      product_id: review.productId,
      author: review.author,
      rating: review.rating,
      title: review.title,
      comment: review.comment,
      config_summary: review.configSummary || null,
      photos: review.photos || [],
      verified: Boolean(review.verified),
    })
  } catch (err) {
    console.error('[Forma] Failed to sync review to Supabase:', err)
  }
}

export async function insertFeedbackToSupabase(item: MakerFeedback): Promise<void> {
  if (!supabase) return
  try {
    await supabase.from('maker_feedback').insert({
      id: item.id,
      category: item.category,
      name: item.name,
      email: item.email,
      product_name: item.productName || null,
      message: item.message,
      status: item.status,
    })
  } catch (err) {
    console.error('[Forma] Failed to sync feedback to Supabase:', err)
  }
}
