import { getSupabaseAdmin } from './_supabaseAdmin.js'

function checkAdminAuth(req: any): boolean {
  const configured = process.env.ADMIN_PASSCODE
  if (!configured) return true
  return req.headers['x-admin-passcode'] === configured
}

function mapProductRow(row: any) {
  return {
    id: row.id,
    sku: row.sku,
    name: row.name,
    collection: row.collection,
    subCollection: row.sub_collection || undefined,
    category: row.category,
    basePrice: Number(row.base_price || 0),
    rating: Number(row.rating || 4.9),
    reviewsCount: Number(row.reviews_count || 0),
    summary: row.summary || '',
    description: row.description || '',
    compatibleModels: Array.isArray(row.compatible_models) ? row.compatible_models : [],
    incompatibleNotes: row.incompatible_notes || undefined,
    printSpecs: row.print_specs || {
      weightGrams: 50,
      printTimeMinutes: 120,
      layerHeightMm: 0.2,
      recommendedMaterial: 'PLA+',
    },
    badge: row.badge || undefined,
    features: Array.isArray(row.features) ? row.features : [],
    iconType: row.icon_type || 'mount',
    imageUrl: row.image_url,
    images: Array.isArray(row.images) ? row.images : [row.image_url],
    active: row.active !== false,
    sortOrder: Number(row.sort_order || 0),
  }
}

export default async function handler(req: any, res: any) {
  const supabaseAdmin = getSupabaseAdmin()
  if (!supabaseAdmin) {
    return res.status(200).json({ configured: false, products: [] })
  }

  if (req.method === 'GET') {
    const isAdmin = req.query?.admin === '1'
    if (isAdmin && !checkAdminAuth(req)) {
      return res.status(401).json({ error: 'Invalid admin passcode' })
    }

    let query = supabaseAdmin
      .from('products')
      .select('*')
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: true })

    if (!isAdmin) {
      query = query.eq('active', true)
      res.setHeader('Cache-Control', 'public, s-maxage=30, stale-while-revalidate=120')
    }

    const { data, error } = await query
    if (error) {
      // Table not created yet — return empty so frontend uses static fallback gracefully
      if (error.code === '42P01') {
        return res.status(200).json({ configured: false, products: [] })
      }
      return res.status(500).json({ error: error.message })
    }

    return res.status(200).json({
      configured: true,
      products: (data || []).map(mapProductRow),
    })
  }

  if (req.method === 'POST') {
    if (!checkAdminAuth(req)) {
      return res.status(401).json({ error: 'Invalid admin passcode' })
    }

    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {}
    const { action } = body

    if (action === 'bulk_upsert') {
      const items = Array.isArray(body.products) ? body.products : []
      if (items.length === 0) {
        return res.status(400).json({ error: 'No products provided' })
      }

      const now = new Date().toISOString()
      const rows = items.map((p: any, idx: number) => {
        const cleanId = String(p.id || '')
          .trim()
          .toLowerCase()
          .replace(/[^a-z0-9-]+/g, '-')
        const cleanSku = String(p.sku || cleanId.toUpperCase()).trim()
        return {
          id: cleanId,
          sku: cleanSku,
          name: String(p.name || '').trim(),
          collection: ['Household', 'Workshop', 'Gaming', 'Travel'].includes(p.collection)
            ? p.collection
            : 'Workshop',
          sub_collection: p.subCollection ? String(p.subCollection).trim() : null,
          category: String(p.category || 'Accessories').trim(),
          base_price: Number(p.basePrice || 0),
          rating: Number(p.rating || 4.9),
          reviews_count: Number(p.reviewsCount || 0),
          summary: String(p.summary || '').trim(),
          description: String(p.description || '').trim(),
          compatible_models: Array.isArray(p.compatibleModels) ? p.compatibleModels : [],
          incompatible_notes: p.incompatibleNotes ? String(p.incompatibleNotes).trim() : null,
          print_specs: p.printSpecs || {
            weightGrams: 50,
            printTimeMinutes: 120,
            layerHeightMm: 0.2,
            recommendedMaterial: 'PLA+',
          },
          badge: p.badge ? String(p.badge).trim() : null,
          features: Array.isArray(p.features) ? p.features : [],
          icon_type: String(p.iconType || 'mount').trim(),
          image_url: String(p.imageUrl || 'products/gallery-precision-calipers.jpg').trim(),
          images:
            Array.isArray(p.images) && p.images.length > 0
              ? p.images
              : [String(p.imageUrl || 'products/gallery-precision-calipers.jpg').trim()],
          active: p.active !== false,
          sort_order: typeof p.sortOrder === 'number' ? p.sortOrder : idx,
          updated_at: now,
        }
      })

      const { data, error } = await supabaseAdmin
        .from('products')
        .upsert(rows, { onConflict: 'id' })
        .select('*')

      if (error) return res.status(500).json({ error: error.message })
      return res.status(200).json({ ok: true, count: (data || []).length, products: (data || []).map(mapProductRow) })
    }

    if (action === 'toggle_active') {
      const { id, active } = body
      const { error } = await supabaseAdmin
        .from('products')
        .update({ active: Boolean(active), updated_at: new Date().toISOString() })
        .eq('id', id)
      if (error) return res.status(500).json({ error: error.message })
      return res.status(200).json({ ok: true })
    }

    if (action === 'delete') {
      const { id } = body
      const { error } = await supabaseAdmin.from('products').delete().eq('id', id)
      if (error) return res.status(500).json({ error: error.message })
      return res.status(200).json({ ok: true })
    }

    return res.status(400).json({ error: 'Unknown action' })
  }

  res.setHeader('Allow', 'GET, POST')
  return res.status(405).json({ error: 'Method Not Allowed' })
}
