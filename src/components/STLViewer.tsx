import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import type { StlSettings } from '../types'

interface Props {
  model: any | null
  settings: StlSettings
}

export function STLViewer({ model, settings }: Props) {
  const containerRef = useRef<HTMLDivElement>(null)
  const sceneRef = useRef<THREE.Scene | null>(null)
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null)
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null)
  const controlsRef = useRef<OrbitControls | null>(null)
  const groupRef = useRef<THREE.Group | null>(null)
  
  const [loading] = useState(false)
  const [error] = useState(false)

  // Initialize Three.js scene once
  useEffect(() => {
    if (!containerRef.current) return

    const container = containerRef.current
    const width = container.clientWidth
    const height = container.clientHeight

    const scene = new THREE.Scene()
    scene.background = new THREE.Color(0xf3f4f6) // tailwind gray-100

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000)
    camera.position.set(0, -100, 150)
    camera.up.set(0, 0, 1) // Z is up

    const renderer = new THREE.WebGLRenderer({ antialias: true })
    renderer.setSize(width, height)
    renderer.setPixelRatio(window.devicePixelRatio)
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    container.appendChild(renderer.domElement)

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6)
    scene.add(ambientLight)

    const dirLight = new THREE.DirectionalLight(0xffffff, 0.8)
    dirLight.position.set(50, 50, 100)
    dirLight.castShadow = true
    dirLight.shadow.mapSize.width = 1024
    dirLight.shadow.mapSize.height = 1024
    scene.add(dirLight)

    const fillLight = new THREE.DirectionalLight(0xe0e7ff, 0.4)
    fillLight.position.set(-50, -50, 50)
    scene.add(fillLight)

    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controls.dampingFactor = 0.05

    sceneRef.current = scene
    cameraRef.current = camera
    rendererRef.current = renderer
    controlsRef.current = controls

    // Grid helper
    const gridHelper = new THREE.GridHelper(200, 20)
    gridHelper.rotation.x = Math.PI / 2 // Align to XY plane
    gridHelper.position.z = -0.01 // Slightly below Z=0 to avoid z-fighting
    // @ts-ignore
    gridHelper.material.opacity = 0.2
    // @ts-ignore
    gridHelper.material.transparent = true
    scene.add(gridHelper)

    let animationFrameId: number

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate)
      controls.update()
      renderer.render(scene, camera)
    }
    animate()

    const handleResize = () => {
      if (!containerRef.current) return
      const w = containerRef.current.clientWidth
      const h = containerRef.current.clientHeight
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      renderer.setSize(w, h)
    }
    window.addEventListener('resize', handleResize)

    return () => {
      window.removeEventListener('resize', handleResize)
      cancelAnimationFrame(animationFrameId)
      controls.dispose()
      renderer.dispose()
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement)
      }
    }
  }, [])

  // Load STL / Model
  useEffect(() => {
    if (!model || !sceneRef.current) return

    const scene = sceneRef.current
    
    // Remove old group if exists
    if (groupRef.current) {
      scene.remove(groupRef.current)
      groupRef.current.children.forEach(child => {
        const mesh = child as THREE.Mesh
        mesh.geometry.dispose()
        ;(mesh.material as THREE.Material).dispose()
      })
    }

    const group = new THREE.Group()
    
    const colors = {
      base: settings.baseColor,
      qr: settings.qrColor,
      border: settings.borderColor,
      text: settings.textColor
    }

    let minX = Infinity, minY = Infinity, minZ = Infinity
    let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity

    for (const partName in model.parts) {
      const triangles = model.parts[partName]
      if (!triangles.length) continue
      
      const geometry = new THREE.BufferGeometry()
      const vertices = new Float32Array(triangles.length / 12 * 9)
      const normals = new Float32Array(triangles.length / 12 * 9)
      
      let vIdx = 0
      for (let i = 0; i < triangles.length; i += 12) {
        const nx = triangles[i], ny = triangles[i+1], nz = triangles[i+2]
        for (let j = 0; j < 3; j++) {
          const vx = triangles[i+3+j*3], vy = triangles[i+4+j*3], vz = triangles[i+5+j*3]
          vertices[vIdx] = vx; normals[vIdx] = nx; vIdx++
          vertices[vIdx] = vy; normals[vIdx] = ny; vIdx++
          vertices[vIdx] = vz; normals[vIdx] = nz; vIdx++
          
          minX = Math.min(minX, vx); maxX = Math.max(maxX, vx)
          minY = Math.min(minY, vy); maxY = Math.max(maxY, vy)
          minZ = Math.min(minZ, vz); maxZ = Math.max(maxZ, vz)
        }
      }
      
      geometry.setAttribute('position', new THREE.BufferAttribute(vertices, 3))
      geometry.setAttribute('normal', new THREE.BufferAttribute(normals, 3))
      
      const material = new THREE.MeshStandardMaterial({
        color: new THREE.Color((colors as any)[partName] || 0x3b82f6),
        roughness: 0.4,
        metalness: 0.1,
      })
      const mesh = new THREE.Mesh(geometry, material)
      mesh.castShadow = true
      mesh.receiveShadow = true
      group.add(mesh)
    }

    // Center geometry
    const cx = (minX + maxX) / 2
    const cy = (minY + maxY) / 2
    group.position.set(-cx, -cy, 0)
    
    scene.add(group)
    groupRef.current = group

    // Fit camera to object
    const maxDim = Math.max(maxX - minX, maxY - minY, maxZ - minZ)
    
    const camera = cameraRef.current!
    const controls = controlsRef.current!
    
    const fov = camera.fov * (Math.PI / 180)
    const distance = maxDim / (2 * Math.tan(fov / 2)) * 1.2 // 20% padding
    
    camera.position.set(0, -distance * 0.8, distance * 0.8)
    camera.lookAt(0, 0, 0)
    controls.target.set(0, 0, 0)
    controls.update()
  }, [model, settings])

  return (
    <div className="relative w-full h-[300px] rounded-lg overflow-hidden border border-[var(--border)] bg-gray-100 dark:bg-gray-800">
      <div ref={containerRef} className="absolute inset-0" />
      
      {!model && !loading && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <p className="text-[var(--text-muted)] text-sm">Update settings to view 3D model</p>
        </div>
      )}

      {loading && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/10 backdrop-blur-sm">
          <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
        </div>
      )}

      {error && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/10 backdrop-blur-sm">
          <p className="text-red-500 font-medium">Failed to render 3D preview</p>
        </div>
      )}
      
      {/* 3D controls hint */}
      <div className="absolute bottom-2 left-2 pointer-events-none opacity-50 text-[10px] text-[var(--text-muted)] font-medium">
        Left Click: Rotate | Right Click: Pan | Scroll: Zoom
      </div>
    </div>
  )
}
