import { Component, Suspense, type ReactNode } from 'react'
import { useGLTF } from '@react-three/drei'

interface ModelProps {
  url: string
  fallback: ReactNode
  position?: [number, number, number]
  rotation?: [number, number, number]
  scale?: number
}

class ModelErrorBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { hasError: boolean }> {
  state = { hasError: false }
  static getDerivedStateFromError() { return { hasError: true } }
  render() { return this.state.hasError ? this.props.fallback : this.props.children }
}

function GLTFModel({ url }: { url: string }) {
  const { scene } = useGLTF(url)
  return <primitive object={scene.clone()} />
}

/**
 * Loader model .glb/.gltf. Taruh file di public/models/ lalu pakai:
 * <Model url="/models/mesin.glb" fallback={<MesinPrimitif />} />
 * Jika file tidak ada, fallback primitif otomatis tampil.
 */
export function Model({ url, fallback, position, rotation, scale = 1 }: ModelProps) {
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <ModelErrorBoundary fallback={fallback}>
        <Suspense fallback={fallback}>
          <GLTFModel url={url} />
        </Suspense>
      </ModelErrorBoundary>
    </group>
  )
}
