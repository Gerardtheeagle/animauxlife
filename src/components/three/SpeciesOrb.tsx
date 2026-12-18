import { useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import * as THREE from 'three'

function Orb({ color }: { color: string }) {
  const group = useRef<THREE.Group>(null)
  const mesh = useRef<THREE.Mesh>(null)

  useFrame((state, delta) => {
    if (mesh.current) {
      mesh.current.rotation.y += delta * 0.35
      mesh.current.rotation.x += delta * 0.12
    }
    if (group.current) {
      group.current.rotation.y = THREE.MathUtils.lerp(group.current.rotation.y, state.pointer.x * 0.8, 0.05)
      group.current.rotation.x = THREE.MathUtils.lerp(group.current.rotation.x, -state.pointer.y * 0.6, 0.05)
    }
  })

  return (
    <group ref={group}>
      <mesh ref={mesh}>
        <icosahedronGeometry args={[1.5, 1]} />
        <meshStandardMaterial color={color} wireframe emissive={color} emissiveIntensity={0.9} />
      </mesh>
      <mesh>
        <sphereGeometry args={[0.9, 32, 32]} />
        <meshStandardMaterial
          color="#0b1a12"
          emissive={color}
          emissiveIntensity={0.25}
          roughness={0.3}
          metalness={0.6}
        />
      </mesh>
    </group>
  )
}

export default function SpeciesOrb({ color }: { color: string }) {
  return (
    <Canvas camera={{ position: [0, 0, 4.5], fov: 50 }} dpr={[1, 2]} gl={{ alpha: true }}>
      <ambientLight intensity={0.6} />
      <pointLight position={[4, 4, 4]} intensity={30} color="#e8cf74" />
      <pointLight position={[-4, -2, 3]} intensity={20} color="#22e5ff" />
      <Orb color={color} />
    </Canvas>
  )
}
