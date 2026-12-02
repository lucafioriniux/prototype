import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { Pause, Play } from 'lucide-react'

interface SceneMaterials {
  boardMat: THREE.MeshPhysicalMaterial
  holderMat: THREE.MeshPhysicalMaterial
  dewaltYellowMat: THREE.MeshPhysicalMaterial
  dewaltBlackMat: THREE.MeshPhysicalMaterial
  metalMat: THREE.MeshStandardMaterial
  edgeMat: THREE.LineBasicMaterial
}

function createRoundedRectShape(width: number, height: number, radius: number): THREE.Shape {
  const shape = new THREE.Shape()
  const x = -width / 2
  const y = -height / 2
  shape.moveTo(x + radius, y)
  shape.lineTo(x + width - radius, y)
  shape.quadraticCurveTo(x + width, y, x + width, y + radius)
  shape.lineTo(x + width, y + height - radius)
  shape.quadraticCurveTo(x + width, y + height, x + width - radius, y + height)
  shape.lineTo(x + radius, y + height)
  shape.quadraticCurveTo(x, y + height, x, y + height - radius)
  shape.lineTo(x, y + radius)
  shape.quadraticCurveTo(x, y, x + radius, y)
  return shape
}

function createSkadisSlotPath(cx: number, cy: number, slotW: number, slotH: number): THREE.Path {
  const path = new THREE.Path()
  const r = slotW / 2
  const straightH = Math.max(0.01, slotH - slotW)
  const topY = cy + straightH / 2
  const botY = cy - straightH / 2

  path.absarc(cx, topY, r, 0, Math.PI, false)
  path.lineTo(cx - r, botY)
  path.absarc(cx, botY, r, Math.PI, Math.PI * 2, false)
  path.lineTo(cx + r, topY)
  return path
}

function buildSkadisPegboardScene(mats: SceneMaterials): THREE.Group {
  const root = new THREE.Group()

  const addPart = (
    geo: THREE.BufferGeometry,
    mat: THREE.Material,
    pos: [number, number, number] = [0, 0, 0],
    rot: [number, number, number] = [0, 0, 0],
    parent: THREE.Object3D = root,
    edgeThreshold = 28
  ) => {
    const mesh = new THREE.Mesh(geo, mat)
    mesh.position.set(...pos)
    mesh.rotation.set(...rot)

    const edges = new THREE.EdgesGeometry(geo, edgeThreshold)
    const line = new THREE.LineSegments(edges, mats.edgeMat)
    mesh.add(line)

    parent.add(mesh)
    return mesh
  }

  // 1. Matte Black IKEA Skadis Pegboard with Staggered Capsule Slots
  const boardW = 2.86
  const boardH = 2.12
  const boardShape = createRoundedRectShape(boardW, boardH, 0.11)

  const cols = 11
  const rows = 7
  const spacingX = 0.22
  const spacingY = 0.24
  for (let r = 0; r < rows; r++) {
    const isOffset = r % 2 === 1
    const colCount = isOffset ? cols - 1 : cols
    for (let c = 0; c < colCount; c++) {
      const cx = (c - (colCount - 1) / 2) * spacingX
      const cy = (r - (rows - 1) / 2) * spacingY
      boardShape.holes.push(createSkadisSlotPath(cx, cy, 0.036, 0.115))
    }
  }

  const boardGeo = new THREE.ExtrudeGeometry(boardShape, {
    depth: 0.06,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.008,
    bevelSegments: 2,
  })
  addPart(boardGeo, mats.boardMat, [0, 0, -0.03], [0, 0, 0], root, 35)

  // 4 Rear Wall Standoffs (~1/2" clearance)
  const standoffOffsets: [number, number][] = [
    [-1.2, 0.85],
    [1.2, 0.85],
    [-1.2, -0.85],
    [1.2, -0.85],
  ]
  standoffOffsets.forEach(([sx, sy]) => {
    addPart(
      new THREE.CylinderGeometry(0.055, 0.055, 0.14, 16),
      mats.holderMat,
      [sx, sy, -0.105],
      [Math.PI / 2, 0, 0],
      root,
      30
    )
  })

  // Helper: Forma Modular Tool Holster + DeWalt Cordless Drill / Impact
  const addCordlessToolAssembly = (
    x: number,
    y: number,
    variant: 'drill' | 'impact'
  ) => {
    const toolGroup = new THREE.Group()
    toolGroup.position.set(x, y, 0.04)

    // Forma Modular Skadis Backplate + Cradle Arms
    addPart(new THREE.BoxGeometry(0.46, 0.36, 0.045), mats.holderMat, [0, 0.06, 0.02], [0, 0, 0], toolGroup)
    addPart(new THREE.BoxGeometry(0.11, 0.06, 0.28), mats.holderMat, [-0.14, 0.04, 0.16], [0, 0, 0], toolGroup)
    addPart(new THREE.BoxGeometry(0.11, 0.06, 0.28), mats.holderMat, [0.14, 0.04, 0.16], [0, 0, 0], toolGroup)
    addPart(new THREE.BoxGeometry(0.39, 0.05, 0.06), mats.holderMat, [0, 0.04, 0.29], [0, 0, 0], toolGroup)

    // DeWalt Tool (pointing slightly downward into the cradle)
    const tool = new THREE.Group()
    tool.position.set(0, 0.11, 0.18)
    tool.rotation.x = 0.12

    const bodyLen = variant === 'drill' ? 0.56 : 0.44
    // Main Yellow Motor Housing
    addPart(
      new THREE.CylinderGeometry(0.105, 0.115, bodyLen, 20),
      mats.dewaltYellowMat,
      [0, 0.14, 0.04],
      [Math.PI / 2, 0, 0],
      tool,
      35
    )
    // Black Rear Motor Cap
    addPart(
      new THREE.CylinderGeometry(0.102, 0.102, 0.1, 20),
      mats.dewaltBlackMat,
      [0, 0.14, -bodyLen / 2 + 0.02],
      [Math.PI / 2, 0, 0],
      tool,
      35
    )
    // Black Chuck / Front Collet
    addPart(
      new THREE.CylinderGeometry(0.065, 0.095, 0.16, 20),
      mats.dewaltBlackMat,
      [0, 0.14, bodyLen / 2 + 0.08],
      [Math.PI / 2, 0, 0],
      tool,
      35
    )
    // Steel Bit / Collet Ring
    addPart(
      new THREE.CylinderGeometry(0.022, 0.022, 0.18, 12),
      mats.metalMat,
      [0, 0.14, bodyLen / 2 + 0.22],
      [Math.PI / 2, 0, 0],
      tool,
      35
    )

    // Black Rubberized Handle
    addPart(
      new THREE.BoxGeometry(0.11, 0.38, 0.13),
      mats.dewaltBlackMat,
      [0, -0.09, -0.02],
      [-0.18, 0, 0],
      tool
    )
    // Yellow Trigger Accent
    addPart(
      new THREE.BoxGeometry(0.05, 0.09, 0.06),
      mats.dewaltYellowMat,
      [0, 0.02, 0.055],
      [0, 0, 0],
      tool
    )

    // DeWalt 20V XR Battery Pack at Base
    addPart(
      new THREE.BoxGeometry(0.24, 0.14, 0.34),
      mats.dewaltBlackMat,
      [0, -0.32, -0.02],
      [0, 0, 0],
      tool
    )
    addPart(
      new THREE.BoxGeometry(0.246, 0.055, 0.32),
      mats.dewaltYellowMat,
      [0, -0.26, -0.02],
      [0, 0, 0],
      tool
    )

    toolGroup.add(tool)
    root.add(toolGroup)
  }

  // Top-Left: DeWalt 20V Drill | Top-Right: DeWalt 20V Impact Driver
  addCordlessToolAssembly(-0.78, 0.48, 'drill')
  addCordlessToolAssembly(0.02, 0.48, 'impact')

  // 2. Top-Right: DeWalt 20V Cordless Orbital Sander on Custom Forma Ring Cradle
  const sanderGroup = new THREE.Group()
  sanderGroup.position.set(0.84, 0.45, 0.04)
  addPart(new THREE.BoxGeometry(0.46, 0.34, 0.045), mats.holderMat, [0, 0.05, 0.02], [0, 0, 0], sanderGroup)
  addPart(new THREE.BoxGeometry(0.46, 0.05, 0.28), mats.holderMat, [0, -0.09, 0.15], [0, 0, 0], sanderGroup)
  // Sander Black Sanding Pad
  addPart(new THREE.CylinderGeometry(0.2, 0.2, 0.045, 24), mats.dewaltBlackMat, [0, -0.04, 0.21], [0, 0, 0], sanderGroup, 35)
  // Sander Yellow Body
  addPart(new THREE.CylinderGeometry(0.14, 0.16, 0.16, 20), mats.dewaltYellowMat, [0, 0.06, 0.21], [0, 0, 0], sanderGroup, 35)
  // Sander Top Palm Grip (Black)
  addPart(new THREE.SphereGeometry(0.125, 18, 12), mats.dewaltBlackMat, [0, 0.17, 0.21], [0, 0, 0], sanderGroup, 40)
  // Rear 20V Battery Pack
  addPart(new THREE.BoxGeometry(0.18, 0.12, 0.2), mats.dewaltYellowMat, [0, 0.09, 0.06], [0, 0, 0], sanderGroup)
  root.add(sanderGroup)

  // 3. Bottom-Left: Twin Forma Slide-On Battery Docks + 2 Charged DeWalt 20V XR Packs
  const batteryOffsets = [-0.88, -0.38]
  batteryOffsets.forEach((bx) => {
    const batGroup = new THREE.Group()
    batGroup.position.set(bx, -0.46, 0.04)

    // Forma Wall Dock Rail
    addPart(new THREE.BoxGeometry(0.36, 0.34, 0.05), mats.holderMat, [0, 0, 0.025], [0, 0, 0], batGroup)
    addPart(new THREE.BoxGeometry(0.34, 0.06, 0.14), mats.holderMat, [0, -0.14, 0.09], [0, 0, 0], batGroup)

    // DeWalt 20V XR Battery Pack
    addPart(new THREE.BoxGeometry(0.26, 0.34, 0.18), mats.dewaltBlackMat, [0, 0.02, 0.15], [0, 0, 0], batGroup)
    addPart(new THREE.BoxGeometry(0.266, 0.22, 0.06), mats.dewaltYellowMat, [0, -0.02, 0.22], [0, 0, 0], batGroup)
    addPart(new THREE.BoxGeometry(0.14, 0.06, 0.04), mats.dewaltYellowMat, [0, 0.16, 0.23], [0, 0, 0], batGroup)

    root.add(batGroup)
  })

  // 4. Bottom-Right: Forma Modular Hex Bit & Drill Bit Organizer Rack
  const bitRack = new THREE.Group()
  bitRack.position.set(0.56, -0.44, 0.04)
  addPart(new THREE.BoxGeometry(0.96, 0.2, 0.045), mats.holderMat, [0, 0, 0.02], [0, 0, 0], bitRack)
  addPart(new THREE.BoxGeometry(0.96, 0.1, 0.2), mats.holderMat, [0, -0.05, 0.11], [0, 0, 0], bitRack)

  for (let i = 0; i < 8; i++) {
    const bitX = -0.37 + i * 0.105
    const bitH = i < 4 ? 0.18 : 0.28
    addPart(
      new THREE.CylinderGeometry(0.018, 0.018, bitH, 8),
      mats.metalMat,
      [bitX, bitH / 2, 0.14],
      [0, 0, 0],
      bitRack,
      35
    )
    // Yellow collar band on bits
    addPart(
      new THREE.CylinderGeometry(0.022, 0.022, 0.03, 8),
      mats.dewaltYellowMat,
      [bitX, 0.04, 0.14],
      [0, 0, 0],
      bitRack,
      35
    )
  }
  root.add(bitRack)

  // Center the entire pegboard assembly cleanly at the origin
  const box = new THREE.Box3().setFromObject(root)
  const center = box.getCenter(new THREE.Vector3())
  root.position.set(-center.x, -center.y, -center.z)

  return root
}

export function Hero3DViewer() {
  const mountRef = useRef<HTMLDivElement | null>(null)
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
    camera.position.set(1.15, 0.45, 4.35)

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

    // Dramatic Studio Lighting Rig (Obsidian + DeWalt Yellow Contrast)
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.65)
    scene.add(ambientLight)

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.3)
    keyLight.position.set(4.5, 6.5, 5.5)
    scene.add(keyLight)

    const rimLight = new THREE.DirectionalLight(0xe4e4e7, 1.3)
    rimLight.position.set(-5, 4, -4)
    scene.add(rimLight)

    const accentRim = new THREE.DirectionalLight(0xfacc15, 0.45)
    accentRim.position.set(-3.5, -2, 3.5)
    scene.add(accentRim)

    const fillLight = new THREE.PointLight(0xffffff, 0.65, 14)
    fillLight.position.set(3, 1.2, -3)
    scene.add(fillLight)

    // Materials
    const boardMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#141418'),
      roughness: 0.55,
      metalness: 0.12,
      clearcoat: 0.18,
      clearcoatRoughness: 0.4,
    })

    const holderMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#27272a'),
      roughness: 0.42,
      metalness: 0.18,
      clearcoat: 0.24,
      clearcoatRoughness: 0.35,
    })

    const dewaltYellowMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#facc15'),
      roughness: 0.3,
      metalness: 0.08,
      clearcoat: 0.42,
      clearcoatRoughness: 0.22,
    })

    const dewaltBlackMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#18181b'),
      roughness: 0.62,
      metalness: 0.08,
    })

    const metalMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#a1a1aa'),
      roughness: 0.28,
      metalness: 0.85,
    })

    const edgeMat = new THREE.LineBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.12,
    })

    const pegboardGroup = buildSkadisPegboardScene({
      boardMat,
      holderMat,
      dewaltYellowMat,
      dewaltBlackMat,
      metalMat,
      edgeMat,
    })
    scene.add(pegboardGroup)

    // Subtle Light-Reactive Atmospheric Dust Motes (independent of OrbitControls)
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
          vec3 baseCol = mix(vec3(0.88, 0.90, 0.94), vec3(0.98, 0.84, 0.35), clamp(vRim * 0.65, 0.0, 0.45));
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
        // Gentle, weightless showcase drift keeping the pegboard & tools cleanly readable
        pegboardGroup.rotation.y = Math.sin(elapsed * 0.24) * 0.34 - 0.14
        pegboardGroup.rotation.x = Math.sin(elapsed * 0.17) * 0.09
        pegboardGroup.rotation.z = Math.cos(elapsed * 0.14) * 0.04
        pegboardGroup.position.y = Math.sin(elapsed * 0.55) * 0.045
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
      boardMat.dispose()
      holderMat.dispose()
      dewaltYellowMat.dispose()
      dewaltBlackMat.dispose()
      metalMat.dispose()
      edgeMat.dispose()
      pegboardGroup.traverse((obj) => {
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
      {/* Subtle Ambient Glow Behind Floating 3D Pegboard */}
      <div
        className="pointer-events-none absolute inset-8 rounded-full bg-radial from-white/[0.06] via-amber-400/[0.04] to-transparent blur-3xl"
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
          className="absolute bottom-3 right-3 z-10 p-2.5 rounded-full border border-white/10 bg-zinc-950/60 hover:bg-zinc-900/80 text-zinc-400 hover:text-white backdrop-blur-md transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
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
