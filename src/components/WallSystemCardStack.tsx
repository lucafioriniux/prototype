import { useRef, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'

export interface WallSystemSlide {
  id: 'small' | 'medium' | 'large' | 'xl'
  label: string
  panels: string
  subtitle: string
  imageUrl: string
}

const SLIDES: WallSystemSlide[] = [
  {
    id: 'small',
    label: 'Small',
    panels: '4 Panels (2×2)',
    subtitle: 'Compact starter footprint for daily drills, drivers, and battery packs above your bench.',
    imageUrl: 'system/wall-system-small.jpg',
  },
  {
    id: 'medium',
    label: 'Medium',
    panels: '6 Panels (3×2)',
    subtitle: 'Balanced 6-panel arrangement adding sander, bit racks, and expanded battery storage.',
    imageUrl: 'system/wall-system-medium.jpg',
  },
  {
    id: 'large',
    label: 'Large',
    panels: '8 Panels (4×2)',
    subtitle: 'Full workbench span with dedicated holders for saws, sanders, and a 6-battery bank.',
    imageUrl: 'system/wall-system-large.jpg',
  },
  {
    id: 'xl',
    label: 'Extra Large',
    panels: '12 Panels (4×3)',
    subtitle: 'Complete feature-wall workshop system built for your entire DeWalt 20V MAX ecosystem.',
    imageUrl: 'system/wall-system-xl.jpg',
  },
]

export function WallSystemCardStack() {
  const [activeIndex, setActiveIndex] = useState(0)
  const [dragOffsetX, setDragOffsetX] = useState(0)
  const dragStartXRef = useRef<number | null>(null)
  const wheelLockRef = useRef<number>(0)
  const wheelAccumRef = useRef<number>(0)

  const goNext = () => setActiveIndex((prev) => (prev + 1) % SLIDES.length)
  const goPrev = () => setActiveIndex((prev) => (prev - 1 + SLIDES.length) % SLIDES.length)

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    // Only intercept horizontal trackpad swipes so vertical page scroll stays untouched
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) || Math.abs(e.deltaX) < 4) return
    e.preventDefault()

    const now = Date.now()
    if (now - wheelLockRef.current < 320) return

    wheelAccumRef.current += e.deltaX
    if (wheelAccumRef.current > 36) {
      wheelLockRef.current = now
      wheelAccumRef.current = 0
      goNext()
    } else if (wheelAccumRef.current < -36) {
      wheelLockRef.current = now
      wheelAccumRef.current = 0
      goPrev()
    }
  }

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    dragStartXRef.current = e.clientX
    setDragOffsetX(0)
  }

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStartXRef.current === null) return
    setDragOffsetX(e.clientX - dragStartXRef.current)
  }

  const handlePointerUp = () => {
    if (dragStartXRef.current === null) return
    if (dragOffsetX < -45) goNext()
    else if (dragOffsetX > 45) goPrev()
    dragStartXRef.current = null
    setDragOffsetX(0)
  }

  const activeSlide = SLIDES[activeIndex]

  return (
    <div className="space-y-4">
      {/* Top Kit Scale Tabs & Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Wall system kit sizes">
          {SLIDES.map((slide, idx) => {
            const isActive = idx === activeIndex
            return (
              <button
                key={slide.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveIndex(idx)}
                className={`px-3 py-1.5 rounded-full text-xs font-bold transition cursor-pointer ${
                  isActive
                    ? 'bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 shadow-sm'
                    : 'bg-zinc-100 dark:bg-zinc-800/80 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
                }`}
              >
                {slide.label} · {slide.panels.split(' ')[0]} {slide.panels.split(' ')[1]}
              </button>
            )
          })}
        </div>

        <div className="flex items-center gap-2">
          <span className="hidden sm:inline text-[11px] text-zinc-500 dark:text-zinc-400">
            Swipe with trackpad or drag
          </span>
          <button
            type="button"
            onClick={goPrev}
            aria-label="Previous configuration"
            className="p-2 rounded-full border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={goNext}
            aria-label="Next configuration"
            className="p-2 rounded-full border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Interactive Stacked Photo Deck */}
      <div
        onWheel={handleWheel}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className="relative h-[300px] sm:h-[420px] lg:h-[480px] w-full select-none touch-pan-y cursor-grab active:cursor-grabbing pr-4 sm:pr-8 pb-4"
      >
        {SLIDES.map((slide, idx) => {
          const offset = (idx - activeIndex + SLIDES.length) % SLIDES.length
          const isFront = offset === 0
          const translateX = isFront ? dragOffsetX * 0.45 : offset * 14
          const translateY = offset * 8
          const scale = 1 - offset * 0.035
          const zIndex = SLIDES.length - offset
          const opacity = offset === 0 ? 1 : offset === 1 ? 0.85 : offset === 2 ? 0.65 : 0.45

          return (
            <div
              key={slide.id}
              onClick={() => {
                if (!isFront) setActiveIndex(idx)
              }}
              style={{
                zIndex,
                opacity,
                transform: `translate3d(${translateX}px, ${translateY}px, 0) scale(${scale})`,
              }}
              className={`absolute inset-0 right-4 sm:right-8 bottom-4 rounded-2xl overflow-hidden border shadow-2xl transition-all duration-300 ease-out ${
                isFront
                  ? 'border-zinc-300 dark:border-zinc-700 ring-1 ring-black/5 dark:ring-white/10'
                  : 'border-zinc-300/70 dark:border-zinc-800 cursor-pointer'
              }`}
            >
              <img
                src={slide.imageUrl}
                alt={`${slide.label} ${slide.panels} Forma Modular Wall System in a woodworking shop`}
                draggable={false}
                className="w-full h-full object-cover"
              />
              {/* Bottom Gradient Caption Overlay on Front Card */}
              {isFront && (
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-zinc-950/90 via-zinc-950/55 to-transparent p-5 sm:p-7 flex flex-col sm:flex-row sm:items-end justify-between gap-2">
                  <div>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-400/20 border border-amber-400/40 text-amber-300 text-[11px] font-bold uppercase tracking-wider">
                      {slide.label} · {slide.panels}
                    </span>
                    <p className="text-xs sm:text-sm text-zinc-200 mt-1.5 max-w-2xl">
                      {slide.subtitle}
                    </p>
                  </div>
                  <span className="text-[11px] font-mono text-zinc-400 shrink-0">
                    {activeIndex + 1} / {SLIDES.length}
                  </span>
                </div>
              )}
            </div>
          )
        })}
      </div>

      {/* Subtle Active Caption (for screen readers & extra clarity) */}
      <p className="sr-only" aria-live="polite">
        Showing {activeSlide.label} configuration: {activeSlide.panels}. {activeSlide.subtitle}
      </p>
    </div>
  )
}
