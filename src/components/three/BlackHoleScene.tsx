import { OrbitControls, PerformanceMonitor } from '@react-three/drei'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Bloom, EffectComposer } from '@react-three/postprocessing'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Matrix4, ShaderMaterial, Vector3, type Mesh } from 'three'
import type { QualitySettings } from '../../lib/quality'
import { fragmentShader, vertexShader } from './blackHoleShader'
import { DEFAULT_DISTANCE, DISK_INNER, DISK_OUTER } from './sceneConfig'

interface BlackHoleSceneProps {
  quality: QualitySettings
  /** False when the visitor prefers reduced motion: the disk stops swirling and nothing auto-rotates. */
  animate: boolean
  autoRotate: boolean
  /** Where the camera should glide to, in horizon radii from the centre. */
  distance: number
  /** False while the scene is scrolled off screen, so it stops drawing. */
  active: boolean
  /** Called once the first frame is on screen. Building the shader takes a moment on first load. */
  onReady?: () => void
}

/** A full-screen quad whose shader draws the black hole for every pixel. */
function BlackHoleQuad({
  quality,
  animate,
  onReady,
}: Pick<BlackHoleSceneProps, 'quality' | 'animate' | 'onReady'>) {
  const material = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader,
        fragmentShader,
        defines: {
          MAX_STEPS: quality.maxSteps,
          STEP_SCALE: quality.stepScale.toFixed(2),
          OCTAVES: quality.octaves,
        },
        uniforms: {
          uTime: { value: 0 },
          uCamPos: { value: new Vector3() },
          uCamWorld: { value: new Matrix4() },
          uProjInv: { value: new Matrix4() },
          uDiskInner: { value: DISK_INNER },
          uDiskOuter: { value: DISK_OUTER },
          uExposure: { value: 1.15 },
        },
        depthTest: false,
        depthWrite: false,
        toneMapped: false,
      }),
    [quality],
  )

  const meshRef = useRef<Mesh>(null)
  const drawnRef = useRef(false)

  useEffect(() => () => material.dispose(), [material])

  // Shader values change every frame, so they are updated through the mesh ref, outside React's render.
  useFrame(({ camera }, delta) => {
    const mesh = meshRef.current
    if (!mesh) return
    const uniforms = (mesh.material as ShaderMaterial).uniforms
    if (animate) uniforms.uTime.value += Math.min(delta, 0.1)
    uniforms.uCamPos.value.copy(camera.position)
    uniforms.uCamWorld.value.copy(camera.matrixWorld)
    uniforms.uProjInv.value.copy(camera.projectionMatrixInverse)
    if (!drawnRef.current) {
      drawnRef.current = true
      onReady?.()
    }
  })

  return (
    <mesh ref={meshRef} frustumCulled={false} material={material}>
      <planeGeometry args={[2, 2]} />
    </mesh>
  )
}

/** Glides the camera toward the chosen distance, keeping the angle the visitor dragged to. */
function CameraDistance({ distance }: { distance: number }) {
  const invalidate = useThree((state) => state.invalidate)
  useFrame(({ camera }) => {
    const current = camera.position.length()
    if (Math.abs(current - distance) < 0.01) return
    camera.position.setLength(current + (distance - current) * 0.12)
    // In "demand" mode (reduced motion) frames only come when asked, so keep asking until we arrive.
    invalidate()
  })
  useEffect(() => invalidate(), [distance, invalidate])
  return null
}

/** The 3D black hole: drag to orbit, with adaptive resolution and optional glow. */
export default function BlackHoleScene({
  quality,
  animate,
  autoRotate,
  distance,
  active,
  onReady,
}: BlackHoleSceneProps) {
  const [dpr, setDpr] = useState(quality.dpr[1])

  return (
    <Canvas
      flat
      dpr={dpr}
      frameloop={!active ? 'never' : animate ? 'always' : 'demand'}
      camera={{ position: [0, 2.4, DEFAULT_DISTANCE], fov: 50, near: 0.1, far: 100 }}
      gl={{ antialias: false, alpha: false, powerPreference: 'high-performance' }}
      style={{ touchAction: 'pan-y' }}
    >
      <PerformanceMonitor
        onDecline={() => setDpr(quality.dpr[0])}
        onIncline={() => setDpr(quality.dpr[1])}
        flipflops={3}
        onFallback={() => setDpr(quality.dpr[0])}
      />
      <BlackHoleQuad quality={quality} animate={animate} onReady={onReady} />
      <CameraDistance distance={distance} />
      <OrbitControls
        enablePan={false}
        enableZoom={false}
        enableDamping
        dampingFactor={0.08}
        rotateSpeed={0.5}
        autoRotate={autoRotate && animate}
        autoRotateSpeed={0.35}
        minPolarAngle={0.15}
        maxPolarAngle={Math.PI - 0.15}
      />
      {quality.bloom && (
        <EffectComposer multisampling={0}>
          <Bloom intensity={0.9} luminanceThreshold={0.55} luminanceSmoothing={0.3} mipmapBlur />
        </EffectComposer>
      )}
    </Canvas>
  )
}
