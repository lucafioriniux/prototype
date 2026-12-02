import type { Product, MaterialOption, FilamentColor, InfillOption, DysonModel, ProductCollection } from '../types'

export interface CollectionInfo {
  id: ProductCollection
  label: string
  headline: string
  description: string
  subCollectionName?: string
}

export const COLLECTIONS: CollectionInfo[] = [
  {
    id: 'Workshop',
    label: 'DeWalt 20V MAX',
    headline: 'Purpose-Built DeWalt 20V MAX Storage',
    description: 'Modular wall attachments, battery docks, and jobsite organizers designed for compatible DeWalt 20V MAX tools.',
  },
]

export const DYSON_MODELS: DysonModel[] = [
  'All Models',
  'Dyson V15 Detect',
  'Dyson V11 Torque',
  'Dyson V10 Cyclone',
  'Dyson V8 / V7',
  'Dyson V12 Detect Slim',
  'Dyson Gen5detect',
  'Dyson Outsize',
]

export const MATERIALS: MaterialOption[] = [
  {
    id: 'pla',
    name: 'Indoor',
    code: 'PLA',
    description: 'Crafted from standard PLA for everyday indoor spaces. Smooth satin finish, crisp detail, and our most cost-efficient choice.',
    benefits: ['Most cost-efficient', 'Smooth layer finish', 'Clean dimensional detail'],
    recommendedFor: 'Desktop organizers, drawer grids & light clips',
    priceMultiplier: 0.9,
    durabilityRating: 3,
    flexibilityRating: 1,
  },
  {
    id: 'pla_plus',
    name: 'Indoor +',
    code: 'PLA+',
    description: 'Crafted from reinforced PLA+ for high-use indoor spots. Extra impact toughness and stiffer snap-fit durability for daily handling.',
    benefits: ['Balanced strength & price', 'Tight ±0.15mm dimensional tolerance', 'Impact & drop resistant'],
    recommendedFor: 'Trigger locks, headset cradles & daily caddies',
    priceMultiplier: 1.0,
    durabilityRating: 4,
    flexibilityRating: 2,
  },
  {
    id: 'petg',
    name: 'Outdoor',
    code: 'PETG',
    description: 'Crafted from weather- and heat-resistant PETG (up to 75°C). Built for hot cars, garages, workshops, and outdoor exposure.',
    benefits: ['Heat & UV resistant up to 75°C', 'Highest impact & flex toughness', 'Durable non-brittle snap clips'],
    recommendedFor: 'Car dash mounts, garages & heavy wall docks',
    priceMultiplier: 1.2,
    durabilityRating: 5,
    flexibilityRating: 3,
  },
]

export const FILAMENT_COLORS: FilamentColor[] = [
  {
    id: 'dyson-iron',
    name: 'Iron Grey',
    hex: '#374151',
    borderClass: 'border-zinc-600',
    bgClass: 'bg-zinc-700',
    dysonMatch: 'Factory Gunmetal / Iron Body',
  },
  {
    id: 'dyson-fuchsia',
    name: 'Signature Fuchsia',
    hex: '#db2777',
    borderClass: 'border-pink-500',
    bgClass: 'bg-pink-600',
    dysonMatch: 'Dyson Magenta & Accent Trim',
  },
  {
    id: 'dyson-cyan',
    name: 'Electric Cyan',
    hex: '#06b6d4',
    borderClass: 'border-cyan-500',
    bgClass: 'bg-cyan-500',
    dysonMatch: 'V15 Fluffy Optic / Laser Trim',
  },
  {
    id: 'dyson-copper',
    name: 'Sunset Copper',
    hex: '#ea580c',
    borderClass: 'border-orange-500',
    bgClass: 'bg-orange-600',
    dysonMatch: 'Gen5detect & V11 Outsize Trim',
  },
  {
    id: 'stealth-black',
    name: 'Matte Stealth Black',
    hex: '#18181b',
    borderClass: 'border-zinc-800',
    bgClass: 'bg-zinc-900',
    dysonMatch: 'Universal Minimalist Black',
  },
  {
    id: 'safety-purple',
    name: 'Royal Purple',
    hex: '#7c3aed',
    borderClass: 'border-purple-500',
    bgClass: 'bg-purple-600',
    dysonMatch: 'V10 Animal / Cyclone Purple',
  },
]

export const INFILL_OPTIONS: InfillOption[] = [
  {
    id: 'standard',
    name: 'Strong',
    percentage: 25,
    description: 'Lightweight 25% internal grid—ideal for everyday organizers, clips, and light mounts.',
    timeMultiplier: 1.0,
    priceOffset: 0,
  },
  {
    id: 'heavy',
    name: 'Stronger',
    percentage: 55,
    description: 'Dense 55% reinforced core with thicker walls for daily tool swapping, heavier loads, and high-stress snaps.',
    timeMultiplier: 1.35,
    priceOffset: 3.5,
  },
  {
    id: 'solid',
    name: 'Strongest',
    percentage: 100,
    description: 'Solid 100% continuous fill for maximum structural anchor strength and heavy-duty mounting.',
    timeMultiplier: 1.7,
    priceOffset: 7.0,
  },
]

export const PRODUCTS: Product[] = [
  // ==========================================
  // DEWALT 20V MAX / WORKSHOP COLLECTION
  // ==========================================
  {
    id: 'dewalt-quick-access-bit-companion',
    name: 'DeWalt 20V Quick-Access Drill Bit Companion',
    collection: 'Workshop',
    category: 'Power Tool Add-Ons',
    basePrice: 14.5,
    rating: 5.0,
    reviewsCount: 18,
    summary: 'Side-mounted quick-access bit caddy for cordless DeWalt 20V drills—keeps 1/4" hex drivers and a long drill bit right at your fingertips.',
    description: 'Bolts onto your DeWalt 20V MAX/XR belt-clip boss, holding five 1/4" hex bits plus a horizontal pass-through channel for long drill bits.',
    compatibleModels: ['DeWalt 20V MAX XR', 'DeWalt 20V Atomic', 'DeWalt Impact Driver (Left/Right)'],
    printSpecs: {
      weightGrams: 34,
      printTimeMinutes: 85,
      layerHeightMm: 0.16,
      recommendedMaterial: 'PETG',
    },
    badge: 'Maker Favorite',
    features: [
      'Mounts cleanly to factory belt-clip screw boss',
      '5× 1/4" hex sockets + horizontal long-bit pass-through',
      'Ribbed tactical grip texture for gloved hands',
      'Includes countersunk stainless mounting screw',
    ],
    iconType: 'rack',
    imageUrl: 'products/dewalt-drillbit-companion-1.jpg',
    images: [
      'products/dewalt-drillbit-companion-1.jpg',
      'products/dewalt-drillbit-companion-2.jpg',
      'products/dewalt-drillbit-companion-3.jpg',
    ],
  },
  {
    id: 'dewalt-jobsite-tool-caddy',
    name: 'DeWalt 20V Jobsite Battery & Bit Tool Caddy',
    collection: 'Workshop',
    category: 'Power Tool Add-Ons',
    basePrice: 38.0,
    rating: 5.0,
    reviewsCount: 14,
    summary: 'All-in-one grab-and-go jobsite caddy with slide-on DeWalt battery docks, 1/4" hex & drill bit banks, and a center well for 4" grinder blades.',
    description: 'Grab-and-go jobsite caddy holding charged DeWalt 18V/20V XR batteries, hex driver bits, full-length drill bits, and 4" grinder blades.',
    compatibleModels: ['DeWalt 20V MAX XR', 'DeWalt 18V XR', '4"–4.5" Grinder Discs'],
    printSpecs: {
      weightGrams: 310,
      printTimeMinutes: 340,
      layerHeightMm: 0.2,
      recommendedMaterial: 'PETG',
    },
    badge: 'Jobsite Ready',
    features: [
      'Slide-on rail docks for charged DeWalt 18V/20V XR batteries',
      'Perimeter banks for 1/4" hex drivers, nut setters & long drill bits',
      'Recessed center well sized for 4" grinder blades & flap discs',
      'Integrated heavy-duty top carry handle for one-hand transport',
    ],
    iconType: 'caddy',
    imageUrl: 'products/dewalt-jobsite-tool-caddy-1.jpg',
    images: [
      'products/dewalt-jobsite-tool-caddy-1.jpg',
      'products/dewalt-jobsite-tool-caddy-2.jpg',
    ],
  },
  {
    id: 'stackable-carpentry-setup-spacers',
    name: 'Stackable Carpentry & Router Setup Spacers (1/16"–1")',
    collection: 'Workshop',
    category: 'Jigs & Setup',
    basePrice: 18.0,
    rating: 4.9,
    reviewsCount: 27,
    summary: 'Precision, reusable stackable setup blocks from 1/16" to 1"—dial in saw blade heights, router bits, and drawer reveals in seconds.',
    description: 'Reusable stackable setup blocks from 1/16" to 1" dial in repeatable saw blade heights, router bit depths, and drawer reveals to ±0.15mm.',
    compatibleModels: ['Table Saws & Routers', 'Cabinetry & Drawer Installs', '1/16" to 1" Set'],
    printSpecs: {
      weightGrams: 115,
      printTimeMinutes: 155,
      layerHeightMm: 0.16,
      recommendedMaterial: 'PLA+',
    },
    badge: '±0.15mm Precision',
    features: [
      'Graduated stackable set covering 1/16" through 1" increments',
      'Fast, repeatable setup for blades, router bits & drawer reveals',
      'Reusable shop-tough polymer with crisp embossed size markings',
      'Replaces disposable scrap shims with ±0.15mm accuracy',
    ],
    iconType: 'grid',
    imageUrl: 'products/gallery-precision-calipers.jpg',
    images: [
      'products/gallery-precision-calipers.jpg',
      'products/gallery-workshop-lifestyle.jpg',
    ],
  },
  {
    id: 'dewalt-shopvac-adapter-set',
    name: 'DeWalt Shop-Vac Dust Collection Adapter Set (3-Pack)',
    collection: 'Workshop',
    category: 'Dust Collection',
    basePrice: 19.5,
    rating: 4.95,
    reviewsCount: 22,
    summary: 'Three-piece tapered hose adapter set built for DeWalt shop vacs—connects sanders, saws, and routers with an airtight friction fit.',
    description: 'Three stepped dust adapters link DeWalt shop-vac hoses to sanders, track saws, and routers with snug, tapered friction seals and zero wobble.',
    compatibleModels: ['DeWalt Shop-Vac 1-7/8" & 2-1/2"', 'DeWalt Sanders & Miter Saws', '3-Piece Adapter Set'],
    printSpecs: {
      weightGrams: 92,
      printTimeMinutes: 165,
      layerHeightMm: 0.2,
      recommendedMaterial: 'PETG',
    },
    badge: '3-Piece Kit',
    features: [
      'Includes 3 precision-tapered adapters for common DeWalt dust ports',
      'Snug friction-fit collars stay locked under high vacuum suction',
      'Smooth internal bore transitions minimize airflow turbulence',
      'Printed in durable, heat-resistant PETG for daily shop abuse',
    ],
    iconType: 'adapter',
    imageUrl: 'products/dewalt-shopvac-adapters.jpg',
    images: [
      'products/dewalt-shopvac-adapters.jpg',
      'products/gallery-workshop-lifestyle.jpg',
    ],
  },
]
