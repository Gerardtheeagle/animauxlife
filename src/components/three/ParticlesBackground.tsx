import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import * as THREE from 'three'

function makeSprite(): THREE.CanvasTexture {
  const size = 64
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  if (ctx) {
    const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
    g.addColorStop(0, 'rgba(255,255,255,1)')
    g.addColorStop(0.3, 'rgba(255,255,255,0.55)')
    g.addColorStop(1, 'rgba(255,255,255,0)')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, size, size)
  }
  return new THREE.CanvasTexture(canvas)
}

function Dust({ count }: { count: number }) {
  const ref = useRef<THREE.Points>(null)
  const sprite = useMemo(makeSprite, [])

  useEffect(() => () => sprite.dispose(), [sprite])

  const data = useMemo(() => {
    const positions = new Float32Array(count * 3)
    const colors = new Float32Array(count * 3)
    const speeds = new Float32Array(count)
    const phases = new Float32Array(count)
    const gold = new THREE.Color('#e8cf74')
    const aqua = new THREE.Color('#22e5ff')
    const green = new THREE.Color('#6fcf97')
    const c = new THREE.Color()

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 22
      positions[i * 3 + 1] = (Math.random() - 0.5) * 14
      positions[i * 3 + 2] = (Math.random() - 0.5) * 10 - 2
      const r = Math.random()
      c.copy(r < 0.6 ? gold : r < 0.85 ? aqua : green)
      colors[i * 3] = c.r
      colors[i * 3 + 1] = c.g
      colors[i * 3 + 2] = c.b
      speeds[i] = 0.05 + Math.random() * 0.2
      phases[i] = Math.random() * Math.PI * 2
    }
    return { positions, colors, speeds, phases }
  }, [count])

  useFrame((state, delta) => {
    const pts = ref.current
    if (!pts) return
    const attr = pts.geometry.getAttribute('position') as THREE.BufferAttribute
    const arr = attr.array as Float32Array
    const t = state.clock.elapsedTime

    for (let i = 0; i < count; i++) {
      const ix = i * 3
      arr[ix + 1] += data.speeds[i] * delta
      arr[ix] += Math.sin(t * 0.4 + data.phases[i]) * 0.0025
      if (arr[ix + 1] > 7) arr[ix + 1] = -7
    }
    attr.needsUpdate = true

    // Parallaxe douce liée au curseur
    pts.rotation.y = THREE.MathUtils.lerp(pts.rotation.y, state.pointer.x * 0.18, 0.04)
    pts.rotation.x = THREE.MathUtils.lerp(pts.rotation.x, -state.pointer.y * 0.1, 0.04)
  })

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={data.positions} itemSize={3} />
        <bufferAttribute attach="attributes-color" count={count} array={data.colors} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial
        map={sprite}
        size={0.14}
        vertexColors
        transparent
        opacity={0.85}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        sizeAttenuation
      />
    </points>
  )
}

export default function ParticlesBackground() {
  const count = typeof window !== 'undefined' && window.innerWidth < 768 ? 450 : 900

  return (
    <Canvas
      camera={{ position: [0, 0, 6], fov: 60 }}
      dpr={[1, 1.5]}
      gl={{ antialias: false, alpha: true, powerPreference: 'low-power' }}
      eventSource={document.body}
      eventPrefix="client"
      style={{ pointerEvents: 'none' }}
    >
      <Dust count={count} />
    </Canvas>
  )
}
