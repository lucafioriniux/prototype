import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { Pause, Play } from 'lucide-react'

type HeroModelId = 'forma' | 'knot' | 'strata' | 'lattice'

const HERO_MODEL_IDS: HeroModelId[] = ['forma', 'knot', 'strata', 'lattice']

function pickHeroModel(): HeroModelId {
  try {
    const last = window.localStorage.getItem('forma_hero_last_model')
    const pool = HERO_MODEL_IDS.filter((id) => id !== last)
    const chosen = pool[Math.floor(Math.random() * pool.length)]
    window.localStorage.setItem('forma_hero_last_model', chosen)
    return chosen
  } catch {
    return HERO_MODEL_IDS[Math.floor(Math.random() * HERO_MODEL_IDS.length)]
  }
}

function applyDiagonalGradient(geo: THREE.BufferGeometry, startHex: string, endHex: string) {
  geo.computeBoundingBox()
  const box = geo.boundingBox!
  const pos = geo.attributes.position
  const colors = new Float32Array(pos.count * 3)
  const cStart = new THREE.Color(startHex)
  const cEnd = new THREE.Color(endHex)
  const cTmp = new THREE.Color()
  const spanX = Math.max(box.max.x - box.min.x, 0.0001)
  const spanY = Math.max(box.max.y - box.min.y, 0.0001)

  for (let i = 0; i < pos.count; i++) {
    const nx = (pos.getX(i) - box.min.x) / spanX
    const ny = 1 - (pos.getY(i) - box.min.y) / spanY
    const t = Math.min(1, Math.max(0, (nx + ny) * 0.5))
    cTmp.copy(cStart).lerp(cEnd, t)
    colors[i * 3] = cTmp.r
    colors[i * 3 + 1] = cTmp.g
    colors[i * 3 + 2] = cTmp.b
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3))
}

function buildModelGeometry(
  modelId: HeroModelId,
  material: THREE.Material,
  edgeMaterial: THREE.LineBasicMaterial,
  formaMaterial?: THREE.Material
): THREE.Group {
  const group = new THREE.Group()

  const addMesh = (
    geo: THREE.BufferGeometry,
    pos: [number, number, number] = [0, 0, 0],
    rot: [number, number, number] = [0, 0, 0],
    edgeThreshold = 24,
    customMat?: THREE.Material
  ) => {
    const mesh = new THREE.Mesh(geo, customMat || material)
    mesh.position.set(...pos)
    mesh.rotation.set(...rot)

    const edges = new THREE.EdgesGeometry(geo, edgeThreshold)
    const line = new THREE.LineSegments(edges, edgeMaterial)
    mesh.add(line)

    group.add(mesh)
    return mesh
  }

  const addWireCage = (geo: THREE.BufferGeometry, edgeThreshold = 1) => {
    const edges = new THREE.EdgesGeometry(geo, edgeThreshold)
    const line = new THREE.LineSegments(edges, edgeMaterial)
    group.add(line)
    geo.dispose()
    return line
  }

  if (modelId === 'forma') {
    // 3D Extrusion of the Forma interlocking geometric emblem from Logo.tsx
    const s = 0.066
    const toShape = (pts: [number, number][]) => {
      const shape = new THREE.Shape()
      pts.forEach(([x, y], idx) => {
        const vx = (x - 24) * s
        const vy = (24 - y) * s
        if (idx === 0) shape.moveTo(vx, vy)
        else shape.lineTo(vx, vy)
      })
      shape.closePath()
      return shape
    }

    // Form Piece: Structural Top & Spine
    const formShape = toShape([
      [24, 7.5],
      [38.5, 15.5],
      [33, 18.5],
      [24, 13.5],
      [14.5, 18.8],
      [14.5, 36.5],
      [9.5, 33.8],
      [9.5, 15.5],
    ])
    const formGeo = new THREE.ExtrudeGeometry(formShape, {
      depth: 0.44,
      bevelEnabled: true,
      bevelThickness: 0.045,
      bevelSize: 0.035,
      bevelSegments: 3,
    })
    applyDiagonalGradient(formGeo, '#22d3ee', '#0891b2')
    addMesh(formGeo, [0, 0, -0.26], [0, 0, 0], 22, formaMaterial)

    // Function Piece: Interlocking Cantilever & Base Key (subtle forward relief)
    const funcShape = toShape([
      [18, 23.5],
      [31.5, 16],
      [37, 19],
      [23.5, 26.5],
      [23.5, 32],
      [35, 25.5],
      [38.5, 27.5],
      [38.5, 33.5],
      [24, 41.5],
      [18, 38.2],
    ])
    const funcGeo = new THREE.ExtrudeGeometry(funcShape, {
      depth: 0.44,
      bevelEnabled: true,
      bevelThickness: 0.045,
      bevelSize: 0.035,
      bevelSegments: 3,
    })
    applyDiagonalGradient(funcGeo, '#3b82f6', '#ec4899')
    addMesh(funcGeo, [0, 0, -0.14], [0, 0, 0], 22, formaMaterial)

    // Subtle Isometric Hexagonal Datum Frame
    const hexFrameGeo = new THREE.CylinderGeometry(1.34, 1.34, 0.78, 6, 1, true)
    hexFrameGeo.rotateX(Math.PI / 2)
    addWireCage(hexFrameGeo, 12)
  } else if (modelId === 'knot') {
    // Continuous sculptural polymer trefoil knot + subtle geometric datum cage
    const knotGeo = new THREE.TorusKnotGeometry(0.86, 0.24, 180, 28, 2, 3)
    addMesh(knotGeo, [0, 0, 0], [0, 0, 0], 32)

    // Faint outer octahedral precision datum frame
    addWireCage(new THREE.OctahedronGeometry(1.58, 0), 1)
  } else if (modelId === 'strata') {
    // Architectural twisted loft of 14 stacked polymer slices (additive layer study)
    const layers = 14
    const sliceHeight = 0.085
    const gap = 0.055
    const totalHeight = layers * (sliceHeight + gap)
    for (let i = 0; i < layers; i++) {
      const t = i / (layers - 1)
      const radius = 0.72 + Math.sin(t * Math.PI) * 0.42
      const y = -totalHeight / 2 + i * (sliceHeight + gap)
      const twist = i * 0.14
      const sliceGeo = new THREE.CylinderGeometry(radius, radius * 0.96, sliceHeight, 6)
      addMesh(sliceGeo, [0, y, 0], [0, twist, 0], 20)
    }
  } else {
    // Interlocking gyroscopic polymer rings + faceted core + geodesic shell
    const ringGeo1 = new THREE.TorusGeometry(1.02, 0.11, 20, 64)
    const ringGeo2 = new THREE.TorusGeometry(0.78, 0.095, 20, 56)
    addMesh(ringGeo1, [0, 0, 0], [Math.PI / 5, 0, 0], 35)
    addMesh(ringGeo2, [0, 0, 0], [-Math.PI / 4, Math.PI / 3, 0], 35)

    // Faceted octahedral core
    const coreGeo = new THREE.OctahedronGeometry(0.46, 0)
    addMesh(coreGeo, [0, 0, 0], [0, Math.PI / 4, 0], 15)

    // Outer icosahedral lattice frame
    addWireCage(new THREE.IcosahedronGeometry(1.36, 1), 1)
  }

  // Center the sculpture at the origin so it tumbles cleanly in zero-g space
  const box = new THREE.Box3().setFromObject(group)
  const center = box.getCenter(new THREE.Vector3())
  group.position.set(-center.x, -center.y, -center.z)

  return group
}

export function Hero3DViewer() {
  const mountRef = useRef<HTMLDivElement | null>(null)
  const initialModelRef = useRef<HeroModelId>(pickHeroModel())
  const [isAutoRotate, setIsAutoRotate] = useState(true)

  const autoRotateRef = useRef(isAutoRotate)

  useEffect(() => {
    autoRotateRef.current = isAutoRotate
  }, [isAutoRotate])

  useEffect(() => {
    const container = mountRef.current
    if (!container) return

    const scene = new THREE.Scene()

    const width = container.clientWidth || 500
    const height = container.clientHeight || 400

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100)
    camera.position.set(2.9, 1.8, 3.6)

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
    controls.target.set(0, 0, 0)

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

    // Filament Material (sleek matte obsidian for sculptural forms)
    const material = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#27272a'),
      roughness: 0.34,
      metalness: 0.18,
      clearcoat: 0.32,
      clearcoatRoughness: 0.28,
    })

    // Full-Color Brand Gradient Material for Forma Mark
    const formaMaterial = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      vertexColors: true,
      roughness: 0.32,
      metalness: 0.16,
      clearcoat: 0.36,
      clearcoatRoughness: 0.24,
    })

    const edgeMaterial = new THREE.LineBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.18,
    })

    // Initial 3D Sculpture (chosen once per load/visit)
    const modelGroup = buildModelGeometry(initialModelRef.current, material, edgeMaterial, formaMaterial)
    scene.add(modelGroup)

    // Subtle Light-Reactive Atmospheric Dust Motes (rendered on a fixed camera independent of OrbitControls)
    const dustScene = new THREE.Scene()
    const dustCamera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100)
    dustCamera.position.set(0, 0, 4.9)

    const dustCount = 210
    const dustPositions = new Float32Array(dustCount * 3)
    const dustPhases = new Float32Array(dustCount)
    const dustSizes = new Float32Array(dustCount)

    for (let i = 0; i < dustCount; i++) {
      const r = 1.2 + Math.random() * 2.35
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(2 * Math.random() - 1)
      dustPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta) * 1.15
      dustPositions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta) * 0.9
      dustPositions[i * 3 + 2] = r * Math.cos(phi)
      dustPhases[i] = Math.random() * Math.PI * 2
      dustSizes[i] = 1.8 + Math.random() * 2.6
    }

    const dustGeo = new THREE.BufferGeometry()
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3))
    dustGeo.setAttribute('aPhase', new THREE.BufferAttribute(dustPhases, 1))
    dustGeo.setAttribute('aSize', new THREE.BufferAttribute(dustSizes, 1))

    const dustMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
        uKeyDir: { value: new THREE.Vector3(4.5, 7, 5).normalize() },
        uRimDir: { value: new THREE.Vector3(-3, -2, 4).normalize() },
      },
      vertexShader: `
        attribute float aPhase;
        attribute float aSize;
        uniform float uTime;
        uniform float uPixelRatio;
        uniform vec3 uKeyDir;
        uniform vec3 uRimDir;
        varying float vLight;
        varying float vRim;

        void main() {
          vec3 pos = position;
          pos.x += sin(uTime * 0.14 + aPhase) * 0.12;
          pos.y += cos(uTime * 0.11 + aPhase * 1.3) * 0.14;
          pos.z += sin(uTime * 0.12 + aPhase * 0.7) * 0.12;

          vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
          gl_Position = projectionMatrix * mvPosition;
          gl_PointSize = aSize * uPixelRatio * (4.2 / -mvPosition.z);

          vec3 dir = normalize(pos);
          float keyCatch = max(0.0, dot(dir, uKeyDir));
          float rimCatch = max(0.0, dot(dir, uRimDir));
          float shimmer = 0.45 + 0.55 * sin(uTime * 0.45 + aPhase * 2.1);

          vLight = (0.18 + 0.82 * pow(keyCatch, 1.4)) * shimmer;
          vRim = pow(rimCatch, 2.0) * shimmer;
        }
      `,
      fragmentShader: `
        varying float vLight;
        varying float vRim;

        void main() {
          float dist = length(gl_PointCoord - vec2(0.5));
          if (dist > 0.5) discard;
          float soft = smoothstep(0.5, 0.05, dist);
          vec3 baseCol = mix(vec3(0.88, 0.90, 0.94), vec3(0.42, 0.88, 0.96), clamp(vRim * 0.85, 0.0, 0.65));
          float alpha = soft * (0.08 + vLight * 0.28 + vRim * 0.16);
          gl_FragColor = vec4(baseCol, alpha);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })

    const dustPoints = new THREE.Points(dustGeo, dustMat)
    dustScene.add(dustPoints)

    renderer.autoClear = false

    // Animation Loop
    let frameId = 0
    const clock = new THREE.Clock()

    const animate = () => {
      frameId = requestAnimationFrame(animate)
      const dt = Math.min(clock.getDelta(), 0.05)
      const elapsed = clock.elapsedTime

      dustMat.uniforms.uTime.value = elapsed
      dustPoints.rotation.y += dt * 0.012

      if (autoRotateRef.current) {
        // Weightless, ultra-slow multi-axis drift so the model feels suspended in space
        modelGroup.rotation.y += dt * 0.085
        modelGroup.rotation.x =
          Math.sin(elapsed * 0.23) * 0.22 + Math.cos(elapsed * 0.11) * 0.09
        modelGroup.rotation.z =
          Math.cos(elapsed * 0.19) * 0.16 + Math.sin(elapsed * 0.09) * 0.07
        modelGroup.position.y = Math.sin(elapsed * 0.62) * 0.065
        modelGroup.position.x = Math.cos(elapsed * 0.39) * 0.03
      }

      controls.update()
      renderer.clear()
      renderer.render(scene, camera)
      renderer.render(dustScene, dustCamera)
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
          dustCamera.aspect = w / h
          dustCamera.updateProjectionMatrix()
          renderer.setSize(w, h)
        }
      }
    })
    resizeObserver.observe(container)

    return () => {
      cancelAnimationFrame(frameId)
      resizeObserver.disconnect()
      controls.dispose()
      dustGeo.dispose()
      dustMat.dispose()
      material.dispose()
      formaMaterial.dispose()
      edgeMaterial.dispose()
      modelGroup.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.LineSegments) {
          obj.geometry.dispose()
        }
      })
      renderer.dispose()
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement)
      }
    }
  }, [])

  return (
    <div className="relative flex flex-col items-center">
      {/* Subtle Ambient Glow Behind Floating 3D Model */}
      <div
        className="pointer-events-none absolute inset-8 rounded-full bg-radial from-white/[0.06] via-cyan-500/[0.04] to-transparent blur-3xl"
        aria-hidden="true"
      />

      {/* Frameless Floating 3D WebGL Viewport */}
      <div className="relative h-[360px] sm:h-[430px] lg:h-[480px] w-full cursor-grab active:cursor-grabbing">
        <div ref={mountRef} className="w-full h-full" />

        {/* Single Minimal Pause / Play Animation Button */}
        <button
          type="button"
          onClick={() => setIsAutoRotate(!isAutoRotate)}
          aria-label={isAutoRotate ? 'Pause animation' : 'Play animation'}
          title={isAutoRotate ? 'Pause animation' : 'Play animation'}
          className="absolute bottom-3 right-3 z-10 p-2.5 rounded-full border border-white/10 bg-zinc-950/60 hover:bg-zinc-900/80 text-zinc-400 hover:text-white backdrop-blur-md transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
        >
          {isAutoRotate ? (
            <Pause className="w-3.5 h-3.5" aria-hidden="true" />
          ) : (
            <Play className="w-3.5 h-3.5 translate-x-[0.5px]" aria-hidden="true" />
          )}
        </button>
      </div>
    </div>
  )
}
