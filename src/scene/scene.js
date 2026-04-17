// ─── PASTE THIS ENTIRE BLOCK INTO: src/scene/scene.js ────────────────────────

import * as THREE from 'three'

let scene, camera, renderer
let mouseX = 0, mouseY = 0
let resizeTimer = null
const cleanupFns = []

export function initScene() {
  // ── FIX 3: Guard against double-init ──────────────────────────────────────
  if (renderer) destroyScene()

  // ── Scene ─────────────────────────────────────────────────────────────────
  scene = new THREE.Scene()

  // ── FIX 8: Better FOV for UI scenes ───────────────────────────────────────
  camera = new THREE.PerspectiveCamera(62, window.innerWidth / window.innerHeight, 0.1, 1000)
  camera.position.z = 3

  // ── Renderer ──────────────────────────────────────────────────────────────
  const canvas = document.getElementById('bg-canvas')
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true })
  renderer.setSize(window.innerWidth, window.innerHeight)
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))

  // ── FIX 4: Shadow support ─────────────────────────────────────────────────
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap

  // ── FIX 5: Tone mapping & color space for better visuals ──────────────────
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.2
  renderer.outputColorSpace = THREE.SRGBColorSpace

  // ── Lighting ──────────────────────────────────────────────────────────────
  const ambientLight = new THREE.AmbientLight(0x7b61ff, 0.5)
  scene.add(ambientLight)

  const pointLight1 = new THREE.PointLight(0x7b61ff, 2, 100)
  pointLight1.position.set(5, 5, 5)
  pointLight1.castShadow = true
  scene.add(pointLight1)

  const pointLight2 = new THREE.PointLight(0x00d4ff, 2, 100)
  pointLight2.position.set(-5, -5, -5)
  scene.add(pointLight2)

  // ── FIX 6: Mouse tracking on canvas only ──────────────────────────────────
  const handleMouseMove = (e) => {
    const rect = canvas.getBoundingClientRect()
    mouseX = ((e.clientX - rect.left) / rect.width - 0.5) * 2
    mouseY = -((e.clientY - rect.top) / rect.height - 0.5) * 2
  }
  canvas.addEventListener('mousemove', handleMouseMove)
  cleanupFns.push(() => canvas.removeEventListener('mousemove', handleMouseMove))

  // ── FIX 7: Debounced resize ───────────────────────────────────────────────
  const handleResize = () => {
    clearTimeout(resizeTimer)
    resizeTimer = setTimeout(() => {
      camera.aspect = window.innerWidth / window.innerHeight
      camera.updateProjectionMatrix()
      renderer.setSize(window.innerWidth, window.innerHeight)
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    }, 150)
  }
  window.addEventListener('resize', handleResize)
  cleanupFns.push(() => {
    window.removeEventListener('resize', handleResize)
    clearTimeout(resizeTimer)
  })

  return { scene, camera, renderer }
}

// ── FIX 1 & 2: Full cleanup & dispose ─────────────────────────────────────
export function destroyScene() {
  cleanupFns.forEach(fn => fn())
  cleanupFns.length = 0

  if (renderer) {
    renderer.dispose()
    renderer = null
  }

  if (scene) {
    scene.traverse(obj => {
      if (obj.geometry) obj.geometry.dispose()
      if (obj.material) {
        if (Array.isArray(obj.material)) obj.material.forEach(m => m.dispose())
        else obj.material.dispose()
      }
    })
    scene = null
  }

  camera = null
  mouseX = 0
  mouseY = 0
}

export function getScene()    { return scene }
export function getCamera()   { return camera }
export function getRenderer() { return renderer }
export function getMouse()    { return { x: mouseX, y: mouseY } }