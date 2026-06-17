'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import * as THREE from 'three'
import { STLLoader } from 'three/examples/jsm/loaders/STLLoader.js'

export type PreviewStatus = 'loading' | 'ready' | 'error'

type STLViewerProps = {
  stlUrl: string
  className?: string
}

function normalizeGeometry(geo: THREE.BufferGeometry) {
  geo.center()
  geo.computeBoundingBox()
  const box = geo.boundingBox
  if (!box) return

  const size = new THREE.Vector3()
  box.getSize(size)
  const maxDim = Math.max(size.x, size.y, size.z)
  if (maxDim > 0) {
    const scale = 1.8 / maxDim
    geo.scale(scale, scale, scale)
  }
}

function StlMesh({
  stlUrl,
  onStatus,
}: {
  stlUrl: string
  onStatus: (status: PreviewStatus) => void
}) {
  const [geometry, setGeometry] = useState<THREE.BufferGeometry | null>(null)
  const meshRef = useRef<THREE.Mesh>(null)
  const material = useMemo(
    () => new THREE.MeshStandardMaterial({ color: 0x93c5fd, metalness: 0.2, roughness: 0.6 }),
    []
  )

  useEffect(() => {
    let cancelled = false
    onStatus('loading')

    const loader = new STLLoader()
    loader.load(
      stlUrl,
      (geo) => {
        if (cancelled) {
          geo.dispose()
          return
        }
        normalizeGeometry(geo)
        setGeometry(geo)
        onStatus('ready')
      },
      undefined,
      () => {
        if (!cancelled) onStatus('error')
      }
    )

    return () => {
      cancelled = true
      setGeometry((previous) => {
        previous?.dispose()
        return null
      })
    }
  }, [stlUrl, onStatus])

  useEffect(() => () => material.dispose(), [material])

  useFrame(() => {
    if (meshRef.current) {
      meshRef.current.rotation.y += 0.002
    }
  })

  if (!geometry) return null

  return <mesh ref={meshRef} geometry={geometry} material={material} castShadow receiveShadow />
}

function Lights() {
  const { scene } = useThree()
  useEffect(() => {
    scene.background = new THREE.Color('#0b1220')
  }, [scene])

  return (
    <>
      <ambientLight intensity={0.6} />
      <directionalLight position={[3, 5, 2]} intensity={1} castShadow />
      <directionalLight position={[-3, -4, -2]} intensity={0.3} />
    </>
  )
}

function ViewerScene({
  stlUrl,
  onStatus,
}: {
  stlUrl: string
  onStatus: (status: PreviewStatus) => void
}) {
  return (
    <Canvas shadows camera={{ position: [2.5, 2.5, 2.5], fov: 45 }}>
      <Lights />
      <StlMesh stlUrl={stlUrl} onStatus={onStatus} />
      <OrbitControls enablePan enableZoom />
    </Canvas>
  )
}

export function STLViewer({ stlUrl, className = '' }: STLViewerProps) {
  const [status, setStatus] = useState<PreviewStatus>('loading')
  const onStatus = useCallback((next: PreviewStatus) => setStatus(next), [])

  return (
    <div className={`relative w-full overflow-hidden rounded-xl border border-white/20 bg-[#0b1220] ${className}`}>
      <div className="h-[320px] w-full sm:h-[360px]">
        <ViewerScene stlUrl={stlUrl} onStatus={onStatus} />
      </div>
      {status === 'loading' && (
        <div
          className="absolute inset-0 flex items-center justify-center bg-[#0b1220]/80 text-sm text-white/70"
          aria-live="polite"
        >
          Loading 3D preview…
        </div>
      )}
      {status === 'error' && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#0b1220]/90 px-4 text-center text-sm text-red-200">
          Could not load the 3D preview. You can still download the STL file.
        </div>
      )}
      {status === 'ready' && (
        <p className="pointer-events-none absolute bottom-2 left-0 right-0 text-center text-xs text-white/50">
          Drag to rotate · scroll to zoom
        </p>
      )}
    </div>
  )
}

export default STLViewer
