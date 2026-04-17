// ─── PASTE THIS ENTIRE BLOCK INTO: src/scene/controls.js ─────────────────────

import * as THREE from 'three'
import { getScene, getMouse } from './scene.js'
import { lerp, isMobile } from '../utils/helpers.js'

// ── FIX 3: Reset all globals on each init ────────────────────────────────────
let objects = []
let heroObject = null
let ring = null
let mobile = false // FIX 2: cached once

// Smooth mouse target variables
let currentX = 2.2
let currentY = 0

// ── FIX 10: Named speed constants ────────────────────────────────────────────
const SHAPE_CONFIGS = [
  { geo: () => new THREE.OctahedronGeometry(0.3),      pos: [-3.5,  2.0, -2], speed: 0.8 },
  { geo: () => new THREE.TetrahedronGeometry(0.25),    pos: [ 3.5, -2.5, -3], speed: 1.2 },
  { geo: () => new THREE.OctahedronGeometry(0.2),      pos: [-2.5, -2.0, -1], speed: 0.6 },
  { geo: () => new THREE.IcosahedronGeometry(0.22, 0), pos: [ 1.5,  2.5, -4], speed: 1.0 },
  { geo: () => new THREE.OctahedronGeometry(0.15),     pos: [-4.0,  0.5, -3], speed: 1.4 },
]

export function initControls() {
  // ── FIX 3: Clean up before re-init ───────────────────────────────────────
  destroyControls()

  const scene = getScene()

  // ── FIX 2: Cache isMobile once ───────────────────────────────────────────
  mobile = isMobile()

  // ── Hero 3D object - Icosahedron ──────────────────────────────────────────
  const heroGeo = new THREE.IcosahedronGeometry(mobile ? 0.7 : 0.9, 1)
  const heroMat = new THREE.MeshPhongMaterial({
    color: 0x7b61ff,
    emissive: 0x2a1f6e,
    specular: 0x00d4ff,
    shininess: 100,
    wireframe: false,
    transparent: true,
    opacity: 0.85,
  })
  heroObject = new THREE.Mesh(heroGeo, heroMat)
  heroObject.position.set(mobile ? 0 : 2.2, 0, -1)

  // ── FIX 5 & 9: Shadows on hero ───────────────────────────────────────────
  heroObject.castShadow = true
  heroObject.receiveShadow = true
  scene.add(heroObject)

  // ── Wireframe overlay ─────────────────────────────────────────────────────
  const wireMat = new THREE.MeshBasicMaterial({
    color: 0x00d4ff,
    wireframe: true,
    transparent: true,
    opacity: 0.2,
  })
  const wireObj = new THREE.Mesh(heroGeo, wireMat)
  heroObject.add(wireObj)

  // ── FIX 6: Reduce glow segments on mobile ────────────────────────────────
  const glowSegs = mobile ? 16 : 32

  // Nebula glow behind planet
  const glowGeo = new THREE.SphereGeometry(1.4, glowSegs, glowSegs)
  const glowMat = new THREE.MeshBasicMaterial({
    color: 0x7b61ff,
    transparent: true,
    opacity: 0.07,
    side: THREE.BackSide,
  })
  const glow = new THREE.Mesh(glowGeo, glowMat)
  heroObject.add(glow)

  // Second glow layer
  const glow2Geo = new THREE.SphereGeometry(1.8, glowSegs, glowSegs)
  const glow2Mat = new THREE.MeshBasicMaterial({
    color: 0x00d4ff,
    transparent: true,
    opacity: 0.04,
    side: THREE.BackSide,
  })
  const glow2 = new THREE.Mesh(glow2Geo, glow2Mat)
  heroObject.add(glow2)

  // ── FIX 8: Ring with reduced segments ────────────────────────────────────
  const ringGeo = new THREE.TorusGeometry(1.4, 0.015, 8, 64)
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0x00d4ff,
    transparent: true,
    opacity: 0.35,
  })
  ring = new THREE.Mesh(ringGeo, ringMat)
  ring.rotation.x = Math.PI * 0.4
  heroObject.add(ring)

  // ── Floating shapes (desktop only) ───────────────────────────────────────
  if (!mobile) {
    SHAPE_CONFIGS.forEach(({ geo, pos, speed }, i) => {
      const mat = new THREE.MeshPhongMaterial({
        color: 0x7b61ff,
        emissive: 0x1a0f4a,
        transparent: true,
        opacity: 0.5,
        wireframe: i % 2 === 0, // FIX 4: consistent, no Math.random()
      })
      const mesh = new THREE.Mesh(geo(), mat) // FIX 4: geo factory fn
      mesh.position.set(...pos)
      mesh.userData.speed = speed
      mesh.userData.initialY = pos[1]

      // FIX 5: Shadows on floating shapes
      mesh.castShadow = true

      scene.add(mesh)
      objects.push(mesh)
    })
  }
}

export function animateControls(elapsed, delta = 0.016) {
  const mouse = getMouse()

  if (heroObject) {
    heroObject.rotation.y = elapsed * 0.3
    heroObject.rotation.x = elapsed * 0.15

    if (!mobile) {
      const targetX = 2.2 + mouse.x * 0.15
      const targetY = mouse.y * 0.15

      // FIX 7: Delta-time aware lerp factor
      const lerpFactor = 1 - Math.pow(0.05, delta * 60)
      currentX = lerp(currentX, targetX, lerpFactor)
      currentY = lerp(currentY, targetY, lerpFactor)

      heroObject.position.x = currentX
      heroObject.position.y = currentY
    }
  }

  // Animate floating shapes
  objects.forEach((obj, i) => {
    obj.rotation.x += 0.005 * obj.userData.speed
    obj.rotation.y += 0.008 * obj.userData.speed
    obj.position.y = obj.userData.initialY + Math.sin(elapsed * 0.5 + i) * 0.3
  })
}

// ── FIX 1: Full dispose & cleanup ────────────────────────────────────────────
export function destroyControls() {
  const scene = getScene()
  if (!scene) return

  const dispose = (mesh) => {
    if (!mesh) return
    mesh.geometry?.dispose()
    if (Array.isArray(mesh.material)) mesh.material.forEach(m => m.dispose())
    else mesh.material?.dispose()
  }

  // Dispose hero and its children
  if (heroObject) {
    heroObject.traverse(child => dispose(child))
    scene.remove(heroObject)
    heroObject = null
  }

  // Dispose floating shapes
  objects.forEach(obj => {
    dispose(obj)
    scene.remove(obj)
  })

  objects = []
  ring = null
  currentX = 2.2
  currentY = 0
}