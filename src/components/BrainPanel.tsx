import { useRef, useEffect } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls, Html } from '@react-three/drei'
import { EffectComposer, Bloom, ChromaticAberration, Vignette } from '@react-three/postprocessing'
import { BlendFunction } from 'postprocessing'
import * as THREE from 'three'
import gsap from 'gsap'
import type { BrainState } from '../types/BrainState'

// MNI-inspired positions, scaled to [-1.2, 1.2]
const REGION_DEFS: Record<string, { pos: [number,number,number]; scale: [number,number,number]; color: string }> = {
  prefrontal_dlpfc:    { pos: [-0.35, 0.75, 0.65],  scale: [0.28,0.22,0.22], color: '#00f7ff' },
  prefrontal_vmpfc:    { pos: [0.0,   0.65, 0.80],  scale: [0.22,0.18,0.18], color: '#00f7ff' },
  anterior_cingulate:  { pos: [0.0,   0.55, 0.35],  scale: [0.16,0.28,0.16], color: '#c0ff00' },
  insula:              { pos: [-0.65, 0.25, 0.15],   scale: [0.18,0.22,0.14], color: '#ff9900' },
  hippocampus:         { pos: [-0.52, -0.12, -0.18], scale: [0.28,0.14,0.14], color: '#00ffd5' },
  amygdala:            { pos: [-0.48, -0.05, 0.08],  scale: [0.15,0.13,0.13], color: '#ff00f7' },
  nucleus_accumbens:   { pos: [-0.18, 0.08, 0.38],  scale: [0.13,0.12,0.12], color: '#00f7ff' },
  basal_ganglia:       { pos: [-0.25, 0.18, 0.12],  scale: [0.22,0.20,0.18], color: '#c0ff00' },
  thalamus:            { pos: [0.0,   0.08, -0.05],  scale: [0.22,0.18,0.20], color: '#ff9900' },
  default_mode_network:{ pos: [0.0,   0.42, -0.55],  scale: [0.28,0.20,0.20], color: '#818cf8' },
  temporal_association:{ pos: [-0.72, 0.05, -0.15],  scale: [0.28,0.18,0.18], color: '#00f7ff' },
  parietal:            { pos: [0.0,   0.78, -0.15],  scale: [0.32,0.24,0.22], color: '#c0ff00' },
  cerebellum:          { pos: [0.0,  -0.65, -0.45],  scale: [0.38,0.24,0.28], color: '#00ffd5' },
  brainstem:           { pos: [0.0,  -0.45, -0.08],  scale: [0.12,0.28,0.14], color: '#ff9900' },
  locus_coeruleus:     { pos: [0.12, -0.52, -0.12],  scale: [0.10,0.10,0.10], color: '#00f7ff' },
  occipital:           { pos: [0.0,   0.22, -0.88],  scale: [0.28,0.22,0.18], color: '#444455' },
}

function RegionMesh({ regionId, activation, dormant }: { regionId: string; activation: number; dormant: boolean }) {
  const meshRef = useRef<THREE.Mesh>(null)
  const matRef = useRef<THREE.MeshStandardMaterial>(null)
  const def = REGION_DEFS[regionId]

  const isOccipital = regionId === 'occipital'
  const targetIntensity = isOccipital ? 0 : (dormant ? Math.min(activation, 0.05) : activation)

  useEffect(() => {
    if (!matRef.current) return
    gsap.to(matRef.current, {
      emissiveIntensity: targetIntensity,
      duration: 0.6,
      ease: 'power2.out',
    })
  }, [targetIntensity])

  if (!def) return null

  return (
    <mesh ref={meshRef} position={def.pos} scale={def.scale}>
      <sphereGeometry args={[1, 16, 12]} />
      <meshStandardMaterial
        ref={matRef}
        color={isOccipital ? '#222233' : def.color}
        emissive={isOccipital ? '#000000' : def.color}
        emissiveIntensity={0}
        transparent
        opacity={isOccipital ? 0.25 : 0.75}
        roughness={0.4}
        metalness={0.1}
      />
    </mesh>
  )
}

function BrainGroup({ state }: { state: BrainState | null }) {
  const groupRef = useRef<THREE.Group>(null)
  const dormant = state?.s0.dormant ?? false

  useFrame((_, delta) => {
    if (!groupRef.current) return
    const speed = dormant ? 0.02 : 0.08
    groupRef.current.rotation.y += delta * speed
  })

  return (
    <group ref={groupRef}>
      {Object.entries(REGION_DEFS).map(([id]) => (
        <RegionMesh
          key={id}
          regionId={id}
          activation={state?.regions[id]?.activation ?? 0}
          dormant={dormant}
        />
      ))}
    </group>
  )
}

function Lighting({ dormant }: { dormant: boolean }) {
  return (
    <>
      <ambientLight intensity={0.15} color={dormant ? '#334499' : '#ffffff'} />
      <directionalLight position={[2, 3, 2]} intensity={0.6} color="#ffffff" />
      <pointLight position={[-0.52, -0.12, -0.18]} intensity={0.4} color="#00ffd5" distance={1.2} />
      <pointLight position={[-0.18, 0.08, 0.38]} intensity={0.3} color="#00f7ff" distance={0.8} />
    </>
  )
}

interface Props {
  state: BrainState | null
}

export default function BrainPanel({ state }: Props) {
  const dormant = state?.s0.dormant ?? false

  return (
    <div className="relative w-full h-full min-h-0">
      <Canvas
        camera={{ position: [0, 0, 3.2], fov: 45 }}
        gl={{ antialias: true, alpha: true }}
        style={{ background: 'transparent' }}
      >
        <Lighting dormant={dormant} />
        <BrainGroup state={state} />
        <OrbitControls enablePan={false} enableZoom={false} autoRotate={false} />
        <EffectComposer>
          <Bloom luminanceThreshold={0.25} luminanceSmoothing={0.9} intensity={1.2} />
          <ChromaticAberration offset={new THREE.Vector2(0.002, 0.002)} radialModulation={false} modulationOffset={0} />
          <Vignette darkness={0.6} offset={0.3} />
        </EffectComposer>
      </Canvas>
      {/* Occipital note */}
      <div className="absolute bottom-2 left-1/2 -translate-x-1/2 text-[9px] text-gray-600 font-mono">
        occipital always dark — vision not built
      </div>
    </div>
  )
}
