import type { Product, ProductCollection } from '../types'
import { PRODUCTS } from '../data/products'

const CSV_HEADERS = [
  'id',
  'sku',
  'name',
  'collection',
  'sub_collection',
  'category',
  'base_price',
  'badge',
  'summary',
  'description',
  'compatible_models',
  'features',
  'weight_grams',
  'print_time_minutes',
  'layer_height_mm',
  'recommended_material',
  'icon_type',
  'image_url',
  'images',
  'active',
  'sort_order',
] as const

function csvEscape(value: string | number | boolean | undefined): string {
  const s = value === undefined || value === null ? '' : String(value)
  if (/[",\n\r]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`
  }
  return s
}

export function exportProductsToCsv(products: Product[]): string {
  const lines = [CSV_HEADERS.join(',')]
  products.forEach((p, idx) => {
    const sku = p.sku || `FRM-${String(idx + 1).padStart(3, '0')}`
    const row = [
      p.id,
      sku,
      p.name,
      p.collection,
      p.subCollection || '',
      p.category,
      p.basePrice.toFixed(2),
      p.badge || '',
      p.summary,
      p.description,
      (p.compatibleModels || []).join(' | '),
      (p.features || []).join(' | '),
      p.printSpecs?.weightGrams ?? 50,
      p.printSpecs?.printTimeMinutes ?? 120,
      p.printSpecs?.layerHeightMm ?? 0.2,
      p.printSpecs?.recommendedMaterial ?? 'PLA+',
      p.iconType || 'mount',
      p.imageUrl,
      (p.images || [p.imageUrl]).join(' | '),
      p.active !== false ? 'true' : 'false',
      p.sortOrder ?? idx,
    ].map(csvEscape)
    lines.push(row.join(','))
  })
  return lines.join('\n')
}

function parseCsvRows(text: string): string[][] {
  const rows: string[][] = []
  let currentRow: string[] = []
  let currentField = ''
  let inQuotes = false

  for (let i = 0; i < text.length; i++) {
    const ch = text[i]
    const next = text[i + 1]

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        currentField += '"'
        i++
      } else if (ch === '"') {
        inQuotes = false
      } else {
        currentField += ch
      }
    } else {
      if (ch === '"') {
        inQuotes = true
      } else if (ch === ',') {
        currentRow.push(currentField)
        currentField = ''
      } else if (ch === '\r' && next === '\n') {
        currentRow.push(currentField)
        rows.push(currentRow)
        currentRow = []
        currentField = ''
        i++
      } else if (ch === '\n' || ch === '\r') {
        currentRow.push(currentField)
        rows.push(currentRow)
        currentRow = []
        currentField = ''
      } else {
        currentField += ch
      }
    }
  }

  if (currentField.length > 0 || currentRow.length > 0) {
    currentRow.push(currentField)
    rows.push(currentRow)
  }

  return rows.filter((r) => r.some((cell) => cell.trim() !== ''))
}

function splitPipeList(val: string): string[] {
  return val
    .split('|')
    .map((s) => s.trim())
    .filter(Boolean)
}

export function parseCsvToProducts(csvText: string): {
  products: Product[]
  errors: string[]
} {
  const rows = parseCsvRows(csvText.replace(/^\uFEFF/, ''))
  if (rows.length < 2) {
    return { products: [], errors: ['CSV must include a header row and at least one product row.'] }
  }

  const headers = rows[0].map((h) => h.trim().toLowerCase())
  const colIdx = (name: string) => headers.indexOf(name)

  const requiredCols = ['id', 'name', 'collection', 'category', 'base_price']
  const missing = requiredCols.filter((c) => colIdx(c) === -1)
  if (missing.length > 0) {
    return { products: [], errors: [`Missing required CSV columns: ${missing.join(', ')}`] }
  }

  const products: Product[] = []
  const errors: string[] = []

  rows.slice(1).forEach((row, rIdx) => {
    const get = (col: string) => {
      const i = colIdx(col)
      return i >= 0 && i < row.length ? row[i].trim() : ''
    }

    const id = get('id').toLowerCase().replace(/[^a-z0-9-]+/g, '-')
    const name = get('name')
    const rawCollection = get('collection')
    const collection: ProductCollection = ['Household', 'Workshop', 'Gaming', 'Travel'].includes(
      rawCollection
    )
      ? (rawCollection as ProductCollection)
      : 'Workshop'

    const basePrice = Number(get('base_price').replace(/[^0-9.]/g, ''))
    if (!id || !name || Number.isNaN(basePrice)) {
      errors.push(`Row ${rIdx + 2}: Invalid id, name, or base_price.`)
      return
    }

    const imageUrl = get('image_url') || 'products/gallery-precision-calipers.jpg'
    const imagesList = splitPipeList(get('images'))

    products.push({
      id,
      sku: get('sku') || id.toUpperCase(),
      name,
      collection,
      subCollection: get('sub_collection') || undefined,
      category: get('category') || 'Accessories',
      basePrice,
      rating: 4.95,
      reviewsCount: 12,
      summary: get('summary') || name,
      description: get('description') || get('summary') || name,
      compatibleModels: splitPipeList(get('compatible_models')),
      features: splitPipeList(get('features')),
      printSpecs: {
        weightGrams: Number(get('weight_grams')) || 50,
        printTimeMinutes: Number(get('print_time_minutes')) || 120,
        layerHeightMm: Number(get('layer_height_mm')) || 0.2,
        recommendedMaterial: get('recommended_material') || 'PLA+',
      },
      badge: get('badge') || undefined,
      iconType: get('icon_type') || 'mount',
      imageUrl,
      images: imagesList.length > 0 ? imagesList : [imageUrl],
      active: get('active').toLowerCase() !== 'false',
      sortOrder: get('sort_order') !== '' ? Number(get('sort_order')) : rIdx,
    })
  })

  return { products, errors }
}

export async function fetchStorefrontProducts(): Promise<Product[]> {
  try {
    const res = await fetch('/api/products')
    if (!res.ok) return PRODUCTS
    const data = await res.json()
    if (data?.configured && Array.isArray(data.products) && data.products.length > 0) {
      const remoteIds = new Set((data.products as Product[]).map((p) => p.id))
      const localOnly = PRODUCTS.filter((p) => !remoteIds.has(p.id))
      return [...(data.products as Product[]), ...localOnly]
    }
    return PRODUCTS
  } catch {
    return PRODUCTS
  }
}

export async function fetchAdminCatalogProducts(passcode = ''): Promise<{
  configured: boolean
  products: Product[]
}> {
  try {
    const res = await fetch('/api/products?admin=1', {
      headers: passcode ? { 'x-admin-passcode': passcode } : {},
    })
    if (!res.ok) return { configured: false, products: [] }
    return await res.json()
  } catch {
    return { configured: false, products: [] }
  }
}

export async function postAdminCatalogAction(
  payload: Record<string, any>,
  passcode = ''
): Promise<{ ok: boolean; count?: number; products?: Product[]; error?: string }> {
  try {
    const res = await fetch('/api/products', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(passcode ? { 'x-admin-passcode': passcode } : {}),
      },
      body: JSON.stringify(payload),
    })
    const data = await res.json().catch(() => ({}))
    if (!res.ok) return { ok: false, error: data?.error || `HTTP ${res.status}` }
    return { ok: true, ...data }
  } catch (err: any) {
    return { ok: false, error: err?.message || 'Network error' }
  }
}
