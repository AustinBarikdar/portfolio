import { Suspense, useEffect, useMemo, useRef, useSyncExternalStore } from 'react'
import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'

// Modelled in Blender: scripts/make-solar-system.py -> public/models/solar-system.glb
const MODEL = '/models/solar-system.glb'
// Orbit distances from that script; a planet's speed falls off with distance (Kepler: r^-1.5).
const ORBITS = { Mercury: 0.56, Venus: 0.76, Earth: 0.98, Mars: 1.2, Jupiter: 1.56, Saturn: 1.94, Uranus: 2.24, Neptune: 2.5 }

const REDUCED_QUERY = '(prefers-reduced-motion: reduce)'
const STAR_COUNT = 600 // per layer; two layers fade against each other so the sky twinkles
const VIOLET = '#a78bfa'
const SKY = '#38bdf8'
const { damp } = THREE.MathUtils

function subscribeReducedMotion(onChange: () => void) {
  const mq = window.matchMedia(REDUCED_QUERY)
  mq.addEventListener('change', onChange)
  return () => mq.removeEventListener('change', onChange)
}

function usePrefersReducedMotion() {
  return useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia(REDUCED_QUERY).matches,
    () => false,
  )
}

function buildStars() {
  const positions = new Float32Array(STAR_COUNT * 3)
  const colors = new Float32Array(STAR_COUNT * 3)
  const color = new THREE.Color()
  for (let i = 0; i < STAR_COUNT; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 30
    positions[i * 3 + 1] = (Math.random() - 0.5) * 18
    positions[i * 3 + 2] = -2 - Math.random() * 14
    const tint = Math.random()
    if (tint < 0.1) color.set(VIOLET)
    else if (tint < 0.2) color.set(SKY)
    else color.setScalar(0.45 + Math.random() * 0.55)
    color.toArray(colors, i * 3)
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))
  return geometry
}

// Soft fill so the night side of each planet isn't pure black.
function Environment({ intensity }: { intensity: number }) {
  const gl = useThree((s) => s.gl)
  const scene = useThree((s) => s.scene)
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl)
    const room = new RoomEnvironment()
    const env = pmrem.fromScene(room, 0.04).texture
    scene.environment = env
    return () => {
      scene.environment = null
      env.dispose()
      room.dispose()
      pmrem.dispose()
    }
  }, [gl, scene])
  useEffect(() => {
    scene.environmentIntensity = intensity
  }, [scene, intensity])
  return null
}

// Soft halo around the sun: a radial gradient drawn once to a canvas, shown as an additive sprite.
function buildGlow() {
  const size = 256
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const ctx = canvas.getContext('2d')!
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
  g.addColorStop(0, 'rgba(255, 226, 170, 1)')
  g.addColorStop(0.1, 'rgba(255, 180, 90, 0.8)')
  g.addColorStop(0.25, 'rgba(255, 130, 45, 0.32)')
  g.addColorStop(0.55, 'rgba(255, 100, 30, 0.08)')
  g.addColorStop(1, 'rgba(255, 90, 20, 0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, size, size)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

function SolarSystem({ reduced }: { reduced: boolean }) {
  const { scene } = useLoader(GLTFLoader, MODEL)
  const parts = useMemo(
    () => ({
      // Each planet hangs off an empty at the sun's centre; turning the empty moves it along its orbit.
      orbits: Object.entries(ORBITS).map(([name, r]) => ({
        pivot: scene.getObjectByName(`Orbit_${name}`),
        planet: scene.getObjectByName(name),
        speed: 0.22 * Math.pow(r, -1.5),
      })),
      sun: scene.getObjectByName('Sun'),
    }),
    [scene],
  )
  useEffect(() => {
    // Blender's emission strength is tuned for its renderer; here it clips to white, so tone it down.
    const mat = (parts.sun as THREE.Mesh | undefined)?.material
    if (mat instanceof THREE.MeshStandardMaterial) {
      mat.emissive.set('#ff9d2e')
      mat.emissiveIntensity = 2.2
    }
  }, [parts])
  const grow = useRef<THREE.Group>(null)
  const glow = useMemo(buildGlow, [])
  useEffect(() => () => glow.dispose(), [glow])
  useFrame((_, delta) => {
    if (reduced) return
    // Swell up from nothing once the model has loaded.
    grow.current?.scale.setScalar(damp(grow.current.scale.x, 1, 2.2, delta))
    parts.sun?.rotateY(delta * 0.05)
    for (const { pivot, planet, speed } of parts.orbits) {
      pivot?.rotateY(delta * speed)
      planet?.rotateY(delta * 0.6)
    }
  })
  return (
    <group ref={grow} scale={reduced ? 1 : 0.001}>
      <primitive object={scene} />
      {/* Wide bloom, then a thin horizontal streak across it, like glare in a camera lens. */}
      <sprite scale={5.6}>
        <spriteMaterial map={glow} blending={THREE.AdditiveBlending} depthWrite={false} transparent />
      </sprite>
      <sprite scale={[9, 0.3, 1]}>
        <spriteMaterial map={glow} blending={THREE.AdditiveBlending} depthWrite={false} transparent opacity={0.55} />
      </sprite>
      {/* The sun is the light source. decay=0 keeps the outer planets as bright as the inner ones. */}
      <pointLight color="#fff1e0" intensity={2.6} decay={0} />
    </group>
  )
}

function SceneContents({ reduced }: { reduced: boolean }) {
  const viewportWidth = useThree((s) => s.viewport.width)
  const narrow = useThree((s) => s.size.width < 1024)

  const rig = useRef<THREE.Group>(null)
  const spin = useRef<THREE.Group>(null)
  const stars = useRef<THREE.Group>(null)
  const pointer = useRef({ x: 0, y: 0 })

  const geo = useMemo(() => {
    return { stars: buildStars(), stars2: buildStars() }
  }, [])

  useEffect(
    () => () => {
      // three re-uploads a disposed geometry if it is rendered again (StrictMode remount)
      Object.values(geo).forEach((g) => g.dispose())
    },
    [geo],
  )

  useEffect(() => {
    if (reduced) return
    const onMove = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [reduced])

  // Right of centre on wide screens; centred, smaller and dimmer on narrow ones.
  const baseX = narrow ? 0 : viewportWidth * 0.23
  const baseY = narrow ? 0.35 : 0
  const scale = narrow ? Math.min(0.6, viewportWidth * 0.2) : 0.8

  useFrame((state, delta) => {
    if (reduced || !rig.current || !spin.current || !stars.current) return
    const { x: px, y: py } = pointer.current
    const scroll = window.scrollY / window.innerHeight


    const r = rig.current
    r.position.x = damp(r.position.x, baseX + px * 0.25, 3, delta)
    r.position.y = damp(r.position.y, baseY - py * 0.2 + scroll * 1.4, 3, delta)
    r.rotation.y = damp(r.rotation.y, px * 0.3 + scroll * 0.9, 3, delta)
    r.rotation.x = damp(r.rotation.x, py * 0.2 + scroll * 0.3, 3, delta)

    const s = stars.current
    // bounded sway: an unbounded spin would swing the star slab out of frame
    s.rotation.y = Math.sin(state.clock.elapsedTime * 0.05) * 0.06
    s.rotation.x = damp(s.rotation.x, py * 0.03, 2, delta)
    s.position.x = damp(s.position.x, -px * 0.3, 2, delta)
    s.position.y = damp(s.position.y, scroll * 0.6, 2, delta)
    s.children.forEach((layer, i) => {
      const mat = (layer as THREE.Points).material as THREE.PointsMaterial
      mat.opacity = 0.55 + 0.3 * Math.sin(state.clock.elapsedTime * 0.9 + i * Math.PI)
    })
  })

  return (
    <>
      <Environment intensity={0.12} />

      <group ref={stars}>
        {[geo.stars, geo.stars2].map((g, i) => (
          <points key={i} geometry={g}>
            <pointsMaterial size={0.04} sizeAttenuation vertexColors transparent opacity={0.6} depthWrite={false} />
          </points>
        ))}
      </group>

      <group ref={rig} position={[baseX, baseY, 0]} scale={scale}>
        <group ref={spin} rotation={[0.5, 0, -0.18]}>
          <Suspense fallback={null}>
            <SolarSystem reduced={reduced} />
          </Suspense>
        </group>
      </group>
    </>
  )
}

export default function Scene() {
  const reduced = usePrefersReducedMotion()
  return (
    <Canvas
      aria-hidden
      dpr={[1, 2]}
      gl={{ alpha: true, antialias: true }}
      camera={{ position: [0, 0, 6], fov: 45 }}
      frameloop={reduced ? 'demand' : 'always'}
    >
      <SceneContents reduced={reduced} />
    </Canvas>
  )
}
