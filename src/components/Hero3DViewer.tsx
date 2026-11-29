import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { Layers, RotateCw, Box, Sparkles } from 'lucide-react'

type HeroModelId = 'dock' | 'hex' | 'coupler'
type SlicerMode = 'solid' | 'wireframe'

interface FilamentPreset {
  id: string
  name: string
  hex: string
  swatchClass: string
}

const HERO_FILAMENTS: FilamentPreset[] = [
  { id: 'obsidian', name: 'Matte Obsidian', hex: '#27272a', swatchClass: 'bg-zinc-800' },
  { id: 'iron', name: 'Iron Grey', hex: '#52525b', swatchClass: 'bg-zinc-600' },
  { id: 'cyan', name: 'Electric Cyan', hex: '#06b6d4', swatchClass: 'bg-cyan-500' },
  { id: 'fuchsia', name: 'Signature Fuchsia', hex: '#db2777', swatchClass: 'bg-pink-600' },
  { id: 'yellow', name: 'Workshop Yellow', hex: '#eab308', swatchClass: 'bg-yellow-500' },
]

const HERO_MODELS: { id: HeroModelId; label: string; spec: string }[] = [
  { id: 'dock', label: 'Dual Dock', spec: '±0.15mm Detent' },
  { id: 'hex', label: 'Hex Grid', spec: 'Modular Snap' },
  { id: 'coupler', label: 'Stepped Coupler', spec: 'Airtight Taper' },
]

function buildModelGeometry(modelId: HeroModelId, material: THREE.Material, edgeMaterial: THREE.LineBasicMaterial): THREE.Group {
  const group = new THREE.Group()

  const addMesh = (geo: THREE.BufferGeometry, pos: [number, number, number] = [0, 0, 0], rot: [number, number, number] = [0, 0, 0]) => {
    const mesh = new THREE.Mesh(geo, material)
    mesh.position.set(...pos)
    mesh.rotation.set(...rot)
    mesh.castShadow = true
    mesh.receiveShadow = true

    const edges = new THREE.EdgesGeometry(geo, 28)
    const line = new THREE.LineSegments(edges, edgeMaterial)
    mesh.add(line)

    group.add(mesh)
    return mesh
  }

  if (modelId === 'dock') {
    // Precision Backplate
    const backplateGeo = new THREE.BoxGeometry(3.2, 1.35, 0.24)
    addMesh(backplateGeo, [0, 0.72, -0.55])

    // Top & Bottom Chamfered Reinforcing Ribs
    const ribGeo = new THREE.BoxGeometry(3.2, 0.14, 0.36)
    addMesh(ribGeo, [0, 1.32, -0.49])
    addMesh(ribGeo, [0, 0.12, -0.49])

    // Countersunk Screw Bosses
    const bossGeo = new THREE.CylinderGeometry(0.14, 0.14, 0.28, 24)
    addMesh(bossGeo, [-1.25, 0.72, -0.53], [Math.PI / 2, 0, 0])
    addMesh(bossGeo, [1.25, 0.72, -0.53], [Math.PI / 2, 0, 0])

    // Twin Quick-Release Cylindrical Docking Collars
    const collarGeo = new THREE.CylinderGeometry(0.46, 0.5, 0.62, 32, 1, false)
    const innerRingGeo = new THREE.TorusGeometry(0.38, 0.06, 12, 32)
    const armGeo = new THREE.BoxGeometry(0.55, 0.42, 0.75)

    // Left Collar Assembly
    addMesh(armGeo, [-0.72, 0.68, -0.15])
    addMesh(collarGeo, [-0.72, 0.68, 0.35], [Math.PI / 2, 0, 0])
    addMesh(innerRingGeo, [-0.72, 0.68, 0.66])

    // Right Collar Assembly
    addMesh(armGeo, [0.72, 0.68, -0.15])
    addMesh(collarGeo, [0.72, 0.68, 0.35], [Math.PI / 2, 0, 0])
    addMesh(innerRingGeo, [0.72, 0.68, 0.66])
  } else if (modelId === 'hex') {
    // Interlocking 3-cell Honeycomb Modular Tray Cluster
    const hexPositions: [number, number][] = [
      [0, 0],
      [-1.12, 0.65],
      [1.12, 0.65],
      [0, 1.3],
    ]
    hexPositions.forEach(([x, z], idx) => {
      const outerGeo = new THREE.CylinderGeometry(0.66, 0.62, 0.56 + (idx === 0 ? 0.14 : 0), 6)
      addMesh(outerGeo, [x, 0.32 + (idx === 0 ? 0.07 : 0), z - 0.65])
      const rimGeo = new THREE.CylinderGeometry(0.69, 0.69, 0.08, 6)
      addMesh(rimGeo, [x, 0.58 + (idx === 0 ? 0.14 : 0), z - 0.65])
    })
  } else {
    // Stepped Universal Shop-Vac Coupler
    const tiers: [number, number, number, number][] = [
      [0.88, 0.92, 0.55, 0.28],
      [0.74, 0.78, 0.52, 0.80],
      [0.60, 0.64, 0.50, 1.30],
      [0.48, 0.50, 0.45, 1.76],
    ]
    tiers.forEach(([rTop, rBot, h, y]) => {
      const tierGeo = new THREE.CylinderGeometry(rTop, rBot, h, 36)
      addMesh(tierGeo, [0, y, 0])
      const collarRing = new THREE.TorusGeometry(rBot + 0.02, 0.035, 10, 36)
      addMesh(collarRing, [0, y - h / 2 + 0.04, 0], [Math.PI / 2, 0, 0])
    })
  }

  // Center the group nicely above the build plate
  const box = new THREE.Box3().setFromObject(group)
  const center = box.getCenter(new THREE.Vector3())
  group.position.x = -center.x
  group.position.z = -center.z
  group.position.y = -box.min.y + 0.04

  return group
}

export function Hero3DViewer({ onQuickCustomize }: { onQuickCustomize?: () => void }) {
  const mountRef = useRef<HTMLDivElement | null>(null)
  const [activeModel, setActiveModel] = useState<HeroModelId>('dock')
  const [activeFilament, setActiveFilament] = useState<FilamentPreset>(HERO_FILAMENTS[0])
  const [slicerMode, setSlicerMode] = useState<SlicerMode>('solid')
  const [isAutoRotate, setIsAutoRotate] = useState(true)

  // Refs for live updates without tearing down WebGL context
  const materialRef = useRef<THREE.MeshPhysicalMaterial | null>(null)
  const edgeMaterialRef = useRef<THREE.LineBasicMaterial | null>(null)
  const modelGroupRef = useRef<THREE.Group | null>(null)
  const sceneRef = useRef<THREE.Scene | null>(null)
  const scanPlaneRef = useRef<THREE.Mesh | null>(null)
  const autoRotateRef = useRef(isAutoRotate)
  const slicerModeRef = useRef(slicerMode)

  useEffect(() => {
    autoRotateRef.current = isAutoRotate
  }, [isAutoRotate])

  useEffect(() => {
    slicerModeRef.current = slicerMode
    if (materialRef.current && edgeMaterialRef.current) {
      if (slicerMode === 'wireframe') {
        materialRef.current.wireframe = true
        materialRef.current.opacity = 0.45
        materialRef.current.transparent = true
        edgeMaterialRef.current.opacity = 0.85
      } else {
        materialRef.current.wireframe = false
        materialRef.current.opacity = 1
        materialRef.current.transparent = false
        edgeMaterialRef.current.opacity = 0.22
      }
      materialRef.current.needsUpdate = true
    }
    if (scanPlaneRef.current) {
      scanPlaneRef.current.visible = slicerMode === 'wireframe'
    }
  }, [slicerMode])

  useEffect(() => {
    if (materialRef.current) {
      materialRef.current.color.set(activeFilament.hex)
      materialRef.current.emissive.set(slicerMode === 'wireframe' ? activeFilament.hex : '#000000')
      materialRef.current.emissiveIntensity = slicerMode === 'wireframe' ? 0.25 : 0
    }
    if (edgeMaterialRef.current) {
      edgeMaterialRef.current.color.set(slicerMode === 'wireframe' ? '#22d3ee' : '#ffffff')
    }
  }, [activeFilament, slicerMode])

  // Rebuild geometry when switching 3D part
  useEffect(() => {
    if (!sceneRef.current || !materialRef.current || !edgeMaterialRef.current) return
    if (modelGroupRef.current) {
      sceneRef.current.remove(modelGroupRef.current)
      modelGroupRef.current.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.LineSegments) {
          obj.geometry.dispose()
        }
      })
    }
    const nextGroup = buildModelGeometry(activeModel, materialRef.current, edgeMaterialRef.current)
    modelGroupRef.current = nextGroup
    sceneRef.current.add(nextGroup)
  }, [activeModel])

  useEffect(() => {
    const container = mountRef.current
    if (!container) return

    const scene = new THREE.Scene()
    sceneRef.current = scene

    const width = container.clientWidth || 500
    const height = container.clientHeight || 400

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100)
    camera.position.set(3.4, 2.5, 4.1)

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' })
    renderer.setSize(width, height)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.shadowMap.enabled = false
    container.appendChild(renderer.domElement)

    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controls.dampingFactor = 0.06
    controls.enableZoom = false
    controls.enablePan = false
    controls.maxPolarAngle = Math.PI - 0.1
    controls.minPolarAngle = 0.1
    controls.target.set(0, 0.72, 0)

    // Dramatic Studio Lighting Rig (Resend-inspired dark specular contrast)
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.55)
    scene.add(ambientLight)

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.4)
    keyLight.position.set(4.5, 7, 5)
    scene.add(keyLight)

    const rimLight = new THREE.DirectionalLight(0xe4e4e7, 1.35)
    rimLight.position.set(-5, 4, -4)
    scene.add(rimLight)

    const accentRim = new THREE.DirectionalLight(0x22d3ee, 0.65)
    accentRim.position.set(-3, -2, 4)
    scene.add(accentRim)

    const fillLight = new THREE.PointLight(0xffffff, 0.7, 14)
    fillLight.position.set(3, 1.2, -3)
    scene.add(fillLight)

    // Slicer Z-Layer Scan Plane
    const scanGeo = new THREE.PlaneGeometry(3.8, 3.8)
    const scanMat = new THREE.MeshBasicMaterial({
      color: 0x22d3ee,
      transparent: true,
      opacity: 0.14,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
    const scanPlane = new THREE.Mesh(scanGeo, scanMat)
    scanPlane.rotation.x = Math.PI / 2
    scanPlane.position.y = 0.75
    scanPlane.visible = slicerModeRef.current === 'wireframe'
    scanPlaneRef.current = scanPlane
    scene.add(scanPlane)

    // Filament Material
    const material = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(HERO_FILAMENTS[0].hex),
      roughness: 0.34,
      metalness: 0.18,
      clearcoat: 0.32,
      clearcoatRoughness: 0.28,
    })
    materialRef.current = material

    const edgeMaterial = new THREE.LineBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.18,
    })
    edgeMaterialRef.current = edgeMaterial

    // Initial 3D Part
    const initialGroup = buildModelGeometry('dock', material, edgeMaterial)
    modelGroupRef.current = initialGroup
    scene.add(initialGroup)

    // Animation Loop
    let frameId = 0
    const clock = new THREE.Clock()

    const animate = () => {
      frameId = requestAnimationFrame(animate)
      const dt = Math.min(clock.getDelta(), 0.05)
      const elapsed = clock.elapsedTime

      if (autoRotateRef.current && modelGroupRef.current) {
        // Weightless, ultra-slow multi-axis drift so the model feels suspended in space
        modelGroupRef.current.rotation.y += dt * 0.085
        modelGroupRef.current.rotation.x =
          Math.sin(elapsed * 0.23) * 0.22 + Math.cos(elapsed * 0.11) * 0.09
        modelGroupRef.current.rotation.z =
          Math.cos(elapsed * 0.19) * 0.16 + Math.sin(elapsed * 0.09) * 0.07
        modelGroupRef.current.position.y = 0.04 + Math.sin(elapsed * 0.62) * 0.065
        modelGroupRef.current.position.x = Math.cos(elapsed * 0.39) * 0.03
      }
      if (scanPlaneRef.current && scanPlaneRef.current.visible) {
        scanPlaneRef.current.position.y = 0.75 + Math.sin(elapsed * 2.2) * 0.65
      }

      controls.update()
      renderer.render(scene, camera)
    }
    animate()

    // Resize Observer
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = entry.contentRect.width
        const h = entry.contentRect.height
        if (w > 0 && h > 0) {
          camera.aspect = w / h
          camera.updateProjectionMatrix()
          renderer.setSize(w, h)
        }
      }
    })
    resizeObserver.observe(container)

    return () => {
      cancelAnimationFrame(frameId)
      resizeObserver.disconnect()
      controls.dispose()
      scanGeo.dispose()
      scanMat.dispose()
      material.dispose()
      edgeMaterial.dispose()
      if (modelGroupRef.current) {
        modelGroupRef.current.traverse((obj) => {
          if (obj instanceof THREE.Mesh || obj instanceof THREE.LineSegments) {
            obj.geometry.dispose()
          }
        })
      }
      renderer.dispose()
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement)
      }
    }
  }, [])

  const currentModelInfo = HERO_MODELS.find((m) => m.id === activeModel)!

  return (
    <div className="relative flex flex-col items-center">
      {/* Subtle Ambient Glow Behind Floating 3D Model */}
      <div
        className="pointer-events-none absolute inset-8 rounded-full bg-radial from-white/[0.06] via-cyan-500/[0.04] to-transparent blur-3xl"
        aria-hidden="true"
      />

      {/* Frameless Floating 3D WebGL Viewport */}
      <div className="relative h-[340px] sm:h-[420px] lg:h-[470px] w-full cursor-grab active:cursor-grabbing">
        <div ref={mountRef} className="w-full h-full" />
      </div>

      {/* Minimal Floating Control Pill */}
      <div className="relative z-10 -mt-3 inline-flex flex-wrap items-center justify-center gap-3 px-3.5 py-2 rounded-full border border-white/10 bg-zinc-950/70 backdrop-blur-md shadow-xl">
        {/* Model Switcher */}
        <div className="flex items-center gap-1" role="tablist" aria-label="Select 3D preview model">
          {HERO_MODELS.map((m) => (
            <button
              key={m.id}
              type="button"
              role="tab"
              aria-selected={activeModel === m.id}
              onClick={() => setActiveModel(m.id)}
              className={`px-2.5 py-1 rounded-full text-[11px] font-medium transition cursor-pointer ${
                activeModel === m.id
                  ? 'bg-white text-zinc-950'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        <span className="h-3.5 w-px bg-white/10" aria-hidden="true" />

        {/* Filament Swatches */}
        <div className="flex items-center gap-1.5" role="radiogroup" aria-label="Preview filament color">
          {HERO_FILAMENTS.map((fil) => {
            const isSelected = activeFilament.id === fil.id
            return (
              <button
                key={fil.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                aria-label={fil.name}
                title={fil.name}
                onClick={() => setActiveFilament(fil)}
                className={`w-3.5 h-3.5 rounded-full ${fil.swatchClass} transition-transform cursor-pointer border border-white/20 ${
                  isSelected
                    ? 'ring-2 ring-white/90 ring-offset-2 ring-offset-zinc-950 scale-110'
                    : 'opacity-70 hover:opacity-100 hover:scale-110'
                }`}
              />
            )
          })}
        </div>

        <span className="h-3.5 w-px bg-white/10 hidden sm:inline-block" aria-hidden="true" />

        {/* Slicer & Rotation Toggles */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setSlicerMode(slicerMode === 'solid' ? 'wireframe' : 'solid')}
            className={`flex items-center gap-1 px-2 py-1 rounded-full text-[11px] font-medium transition cursor-pointer ${
              slicerMode === 'wireframe'
                ? 'bg-cyan-500/20 text-cyan-300'
                : 'text-zinc-400 hover:text-white'
            }`}
            title="Toggle Solid Print / Slicer Toolpath"
          >
            {slicerMode === 'wireframe' ? (
              <Layers className="w-3 h-3 text-cyan-400" aria-hidden="true" />
            ) : (
              <Box className="w-3 h-3" aria-hidden="true" />
            )}
            <span className="hidden sm:inline">{slicerMode === 'wireframe' ? 'Slicer' : 'Solid'}</span>
          </button>

          <button
            type="button"
            onClick={() => setIsAutoRotate(!isAutoRotate)}
            aria-label={isAutoRotate ? 'Pause rotation' : 'Resume rotation'}
            className={`p-1 rounded-full transition cursor-pointer ${
              isAutoRotate ? 'text-zinc-300 hover:text-white' : 'text-zinc-600 hover:text-zinc-300'
            }`}
            title={isAutoRotate ? 'Pause auto-orbit' : 'Resume auto-orbit'}
          >
            <RotateCw
              className={`w-3 h-3 ${isAutoRotate ? 'animate-spin' : ''}`}
              style={{ animationDuration: '8s' }}
              aria-hidden="true"
            />
          </button>

          {onQuickCustomize && (
            <button
              type="button"
              onClick={onQuickCustomize}
              className="hidden md:inline-flex items-center gap-1 pl-2 pr-1 py-1 text-[11px] font-medium text-zinc-300 hover:text-white transition cursor-pointer"
              title={`Customize ${currentModelInfo.label} (${currentModelInfo.spec})`}
            >
              <Sparkles className="w-3 h-3 text-cyan-400" aria-hidden="true" />
              <span>Customize</span>
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
