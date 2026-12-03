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
    id: 'dewalt-black',
    name: 'Matte Black',
    hex: '#18181b',
    borderClass: 'border-zinc-800',
    bgClass: 'bg-zinc-900',
    dysonMatch: 'DeWalt Matte Black',
  },
  {
    id: 'dewalt-yellow',
    name: 'DeWalt Yellow',
    hex: '#eab308',
    borderClass: 'border-amber-500',
    bgClass: 'bg-amber-400',
    dysonMatch: 'DeWalt 20V MAX Yellow',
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
  {
    id: 'single-modular-wall-panel',
    sku: 'FM-PANEL-1',
    name: 'Single Modular Wall Base Panel',
    collection: 'Workshop',
    category: 'Wall System Expansion',
    basePrice: 14.5,
    rating: 4.95,
    reviewsCount: 15,
    summary: 'Individual square base panel with slightly rounded corners, ~1/2" wall clearance, and required structural mounting hardware to expand any Forma wall setup.',
    description: 'Expand your Forma modular tool wall one panel at a time. Each individual square base panel mounts independently to drywall or studs with ~1/2" standoff clearance and uses the standardized Forma attachment interface for all DeWalt 20V MAX holders and accessories. Includes required structural wall mounting hardware.',
    compatibleModels: ['DeWalt 20V MAX Ecosystem', '1 Independent Base Panel', 'Drywall & Stud Mounting'],
    printSpecs: {
      weightGrams: 190,
      printTimeMinutes: 110,
      layerHeightMm: 0.2,
      recommendedMaterial: 'PETG',
    },
    badge: 'Expansion Panel',
    features: [
      '1 independently mounted square base panel (no inter-panel joints)',
      'Clean matte finish with slightly rounded corners and ~1/2" wall clearance',
      'Standardized attachment interface compatible with all Forma DeWalt holders',
      'Includes required structural wall mounting hardware & standoffs',
    ],
    iconType: 'grid',
    imageUrl: 'products/single-wall-panel.jpg',
    images: [
      'products/single-wall-panel.jpg',
      'system/wall-system-small.jpg',
    ],
  },
]

export const WALL_SYSTEM_KITS: Product[] = [
  {
    id: 'wall-system-kit-small',
    sku: 'FM-KIT-SM-4',
    name: 'Small Wall System Kit (4 Panels)',
    collection: 'Workshop',
    subCollection: 'Entry-level starter',
    category: 'Wall System Kits',
    basePrice: 49.99,
    rating: 4.9,
    reviewsCount: 19,
    summary: '4 Panels · Entry-level starter ($12.50 / panel). Includes independent base panels, structural wall mounting hardware, and 2 spare non-structural attachment parts.',
    description:
      'Start with the space you have. The Small Wall System Kit includes 4 independently mounted matte-black base panels with slightly rounded corners, ~1/2" wall clearance, required structural mounting hardware, and 2 spare non-structural attachment components. Standardized across the Forma DeWalt 20V MAX ecosystem so you can expand anytime.',
    compatibleModels: ['DeWalt 20V MAX Ecosystem', '4 Independent Base Panels', 'Drywall & Stud Mounting'],
    printSpecs: {
      weightGrams: 760,
      printTimeMinutes: 420,
      layerHeightMm: 0.2,
      recommendedMaterial: 'PETG',
    },
    badge: '4 Panels',
    features: [
      '4 independently mounted square base panels (no inter-panel joints)',
      'Clean matte finish with slightly rounded corners and ~1/2" wall clearance',
      'Includes required structural wall mounting hardware',
      'Includes 2 spare non-structural attachment components ($12.50 / panel)',
    ],
    iconType: 'grid',
    imageUrl: 'system/wall-system-small.jpg',
    images: [
      'system/wall-system-small.jpg',
      'system/wall-system-medium.jpg',
    ],
  },
  {
    id: 'wall-system-kit-medium',
    sku: 'FM-KIT-MD-6',
    name: 'Medium Wall System Kit (6 Panels)',
    collection: 'Workshop',
    subCollection: 'Best overall value',
    category: 'Wall System Kits',
    basePrice: 69.99,
    rating: 4.95,
    reviewsCount: 34,
    summary: '6 Panels · Best overall value ($11.67 / panel). Balanced 6-panel layout with structural mounting hardware and 2 spare non-structural attachment parts.',
    description:
      'Our most popular workshop foundation. The Medium Wall System Kit gives you 6 independently mounted square base panels to organize core DeWalt 20V MAX drills, drivers, batteries, and chargers in a cohesive layout, complete with structural wall mounting hardware and 2 spare non-structural attachment components.',
    compatibleModels: ['DeWalt 20V MAX Ecosystem', '6 Independent Base Panels', 'Drywall & Stud Mounting'],
    printSpecs: {
      weightGrams: 1140,
      printTimeMinutes: 610,
      layerHeightMm: 0.2,
      recommendedMaterial: 'PETG',
    },
    badge: 'Best Overall Value',
    features: [
      '6 independently mounted square base panels for a balanced tool wall',
      'Standardized attachment interface compatible with all Forma tool holders',
      'Includes required structural wall mounting hardware',
      'Includes 2 spare non-structural attachment components ($11.67 / panel)',
    ],
    iconType: 'grid',
    imageUrl: 'system/wall-system-medium.jpg',
    images: [
      'system/wall-system-medium.jpg',
      'system/wall-system-large.jpg',
    ],
  },
  {
    id: 'wall-system-kit-large',
    sku: 'FM-KIT-LG-8',
    name: 'Large Wall System Kit (8 Panels)',
    collection: 'Workshop',
    subCollection: 'Expanded workshop',
    category: 'Wall System Kits',
    basePrice: 89.99,
    rating: 4.92,
    reviewsCount: 23,
    summary: '8 Panels · Expanded workshop ($11.25 / panel). Built for growing DeWalt tool walls with structural mounting hardware and 2 spare non-structural attachment parts.',
    description:
      'Designed for active woodworking shops and multi-tool setups. The Large Wall System Kit delivers 8 independently mounted base panels with ~1/2" wall standoff clearance, required structural wall mounting hardware, and 2 spare non-structural attachment components.',
    compatibleModels: ['DeWalt 20V MAX Ecosystem', '8 Independent Base Panels', 'Drywall & Stud Mounting'],
    printSpecs: {
      weightGrams: 1520,
      printTimeMinutes: 800,
      layerHeightMm: 0.2,
      recommendedMaterial: 'PETG',
    },
    badge: '8 Panels',
    features: [
      '8 independently mounted square base panels for expanded tool capacity',
      'Arrange horizontally, vertically, or in split zones with zero inter-panel stress',
      'Includes required structural wall mounting hardware',
      'Includes 2 spare non-structural attachment components ($11.25 / panel)',
    ],
    iconType: 'grid',
    imageUrl: 'system/wall-system-large.jpg',
    images: [
      'system/wall-system-large.jpg',
      'system/wall-system-xl.jpg',
    ],
  },
  {
    id: 'wall-system-kit-xl',
    sku: 'FM-KIT-XL-12',
    name: 'Extra Large Wall System Kit (12 Panels)',
    collection: 'Workshop',
    subCollection: 'Complete wall setup',
    category: 'Wall System Kits',
    basePrice: 119.99,
    rating: 5.0,
    reviewsCount: 16,
    summary: '12 Panels · Complete wall setup ($10.00 / panel). Full-wall modular coverage with structural mounting hardware and 2 spare non-structural attachment parts.',
    description:
      'Complete wall coverage for serious makers and tradespeople. The Extra Large Wall System Kit includes 12 independently mounted square base panels at our lowest per-panel cost ($10.00 / panel), along with required structural wall mounting hardware and 2 spare non-structural attachment components.',
    compatibleModels: ['DeWalt 20V MAX Ecosystem', '12 Independent Base Panels', 'Drywall & Stud Mounting'],
    printSpecs: {
      weightGrams: 2280,
      printTimeMinutes: 1180,
      layerHeightMm: 0.2,
      recommendedMaterial: 'PETG',
    },
    badge: '12 Panels · $10/panel',
    features: [
      '12 independently mounted square base panels for a complete workshop wall',
      'Lowest per-panel cost in the Forma lineup ($10.00 / panel)',
      'Includes required structural wall mounting hardware',
      'Includes 2 spare non-structural attachment components',
    ],
    iconType: 'grid',
    imageUrl: 'system/wall-system-xl.jpg',
    images: [
      'system/wall-system-xl.jpg',
      'system/wall-system-large.jpg',
    ],
  },
]
