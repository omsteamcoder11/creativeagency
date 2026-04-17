// ─── PASTE THIS ENTIRE BLOCK INTO: src/scene/particle.js ─────────────────────

import * as THREE from 'three'
import { getScene } from './scene.js'
import { isMobile } from '../utils/helpers.js'

// ─────────────────────────────────────────────
// CONSTANTS
// ─────────────────────────────────────────────
const PARTICLE_COUNT_DESKTOP  = 3000
const PARTICLE_COUNT_MOBILE   = 1000
const GALAXY_COUNT_DESKTOP    = 1200
const GALAXY_COUNT_MOBILE     = 600   // FIX 3: mobile galaxy count
const GALAXY_OPACITY_SCALE    = 0.6   // FIX 7: named constant

const COLOR_PALETTE = [
  new THREE.Color(0x7b61ff),
  new THREE.Color(0x00d4ff),
  new THREE.Color(0xffffff),
  new THREE.Color(0x9d4edd),
  new THREE.Color(0x38bdf8),
]

// ─────────────────────────────────────────────
// SHADER: Per-point size + twinkle via time uniform
// ─────────────────────────────────────────────
const vertexShader = /* glsl */ `
  attribute float size;
  attribute float twinkleOffset;
  attribute vec3 color;

  uniform float uTime;
  uniform float uPixelRatio;

  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vColor = color;

    // Twinkle: each particle oscillates independently
    float twinkle = sin(uTime * 1.5 + twinkleOffset * 6.2831) * 0.5 + 0.5;
    vAlpha = mix(0.25, 1.0, twinkle);

    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = size * uPixelRatio * (200.0 / -mvPosition.z);
    gl_Position = projectionMatrix * mvPosition;
  }
`

const fragmentShader = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    // Soft circular point
    vec2 uv = gl_PointCoord - vec2(0.5);
    float dist = length(uv);
    if (dist > 0.5) discard;

    float alpha = smoothstep(0.5, 0.1, dist) * vAlpha;
    gl_FragColor = vec4(vColor, alpha);
  }
`

// ─────────────────────────────────────────────
// STATE (encapsulated)
// ─────────────────────────────────────────────
let _state = null

// ─────────────────────────────────────────────
// MOUSE PARALLAX (desktop only)
// ─────────────────────────────────────────────
function createMouseTracker(enabled) {
  const mouse  = { x: 0, y: 0 }
  const target = { x: 0, y: 0 }

  // FIX 4: Only attach listener if not mobile
  const onMove = enabled
    ? (e) => {
        mouse.x = (e.clientX / window.innerWidth  - 0.5) * 2
        mouse.y = (e.clientY / window.innerHeight - 0.5) * 2
      }
    : null

  if (onMove) window.addEventListener('mousemove', onMove, { passive: true })

  return {
    update(delta) {
      if (!enabled) return
      const lerpSpeed = 1 - Math.pow(0.05, delta)
      target.x += (mouse.x - target.x) * lerpSpeed
      target.y += (mouse.y - target.y) * lerpSpeed
    },
    get x() { return target.x },
    get y() { return target.y },
    destroy() {
      if (onMove) window.removeEventListener('mousemove', onMove)
    },
  }
}

// ─────────────────────────────────────────────
// BUILD PARTICLE GEOMETRY
// ─────────────────────────────────────────────
function buildGeometry(count) {
  const positions     = new Float32Array(count * 3)
  const colors        = new Float32Array(count * 3)
  const sizes         = new Float32Array(count)
  const twinkleOffset = new Float32Array(count)

  for (let i = 0; i < count; i++) {
    const i3 = i * 3
    positions[i3]     = (Math.random() - 0.5) * 30
    positions[i3 + 1] = (Math.random() - 0.5) * 30
    positions[i3 + 2] = (Math.random() - 0.5) * 30

    const c = COLOR_PALETTE[Math.floor(Math.random() * COLOR_PALETTE.length)]
    colors[i3]     = c.r
    colors[i3 + 1] = c.g
    colors[i3 + 2] = c.b

    sizes[i]         = Math.random() * 1.8 + 0.4
    twinkleOffset[i] = Math.random()
  }

  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position',      new THREE.BufferAttribute(positions,     3))
  geo.setAttribute('color',         new THREE.BufferAttribute(colors,        3))
  geo.setAttribute('size',          new THREE.BufferAttribute(sizes,         1))
  geo.setAttribute('twinkleOffset', new THREE.BufferAttribute(twinkleOffset, 1))

  return geo
}

// ─────────────────────────────────────────────
// BUILD SHADER MATERIAL
// FIX 5: Single factory with pixelRatioScale param
// ─────────────────────────────────────────────
function buildMaterial(pixelRatioScale = 1.0) {
  return new THREE.ShaderMaterial({
    vertexShader,
    fragmentShader,
    uniforms: {
      uTime:       { value: 0 },
      uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) * pixelRatioScale },
    },
    transparent: true,
    depthWrite:  false,
    blending:    THREE.AdditiveBlending,
  })
}

// ─────────────────────────────────────────────
// GALAXY RING
// FIX 3: Respects mobile count
// ─────────────────────────────────────────────
function buildGalaxyRing(scene, mobile) {
  const count     = mobile ? GALAXY_COUNT_MOBILE : GALAXY_COUNT_DESKTOP
  const positions = new Float32Array(count * 3)
  const colors    = new Float32Array(count * 3)
  const sizes     = new Float32Array(count)
  const offsets   = new Float32Array(count)

  const cA = new THREE.Color(0x7b61ff)
  const cB = new THREE.Color(0x00d4ff)

  for (let i = 0; i < count; i++) {
    const i3     = i * 3
    const radius = Math.random() * 8 + 4
    const angle  = Math.random() * Math.PI * 2
    const spread = (Math.random() - 0.5) * 1.5

    positions[i3]     = Math.cos(angle) * radius + spread
    positions[i3 + 1] = (Math.random() - 0.5) * 1.5
    positions[i3 + 2] = Math.sin(angle) * radius + spread

    const mix = new THREE.Color().lerpColors(cA, cB, Math.random())
    colors[i3]     = mix.r
    colors[i3 + 1] = mix.g
    colors[i3 + 2] = mix.b

    sizes[i]   = Math.random() * 1.2 + 0.3
    offsets[i] = Math.random()
  }

  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position',      new THREE.BufferAttribute(positions, 3))
  geo.setAttribute('color',         new THREE.BufferAttribute(colors,    3))
  geo.setAttribute('size',          new THREE.BufferAttribute(sizes,     1))
  geo.setAttribute('twinkleOffset', new THREE.BufferAttribute(offsets,   1))

  // FIX 5 & 7: Use shared buildMaterial with named scale constant
  const mat  = buildMaterial(GALAXY_OPACITY_SCALE)
  const ring = new THREE.Points(geo, mat)
  ring.rotation.x = Math.PI * 0.15
  scene.add(ring)

  return { mesh: ring, material: mat, geometry: geo }
}

// ─────────────────────────────────────────────
// RESIZE HANDLER
// FIX 2: Update uPixelRatio on resize
// ─────────────────────────────────────────────
function createResizeHandler(materials) {
  const onResize = () => {
    const pr = Math.min(window.devicePixelRatio, 2)
    materials.forEach((mat, scale) => {
      mat.uniforms.uPixelRatio.value = pr * scale
    })
  }
  window.addEventListener('resize', onResize)
  return () => window.removeEventListener('resize', onResize)
}

// ─────────────────────────────────────────────
// PUBLIC API
// ─────────────────────────────────────────────

/**
 * initParticles()
 * Returns a controller with animate() and destroy() methods.
 */
export function initParticles() {
  // FIX 1: Guard against double-init
  if (_state) destroyParticles()

  const scene  = getScene()
  const mobile = isMobile()
  const count  = mobile ? PARTICLE_COUNT_MOBILE : PARTICLE_COUNT_DESKTOP

  const geometry = buildGeometry(count)
  const material = buildMaterial(1.0)
  const mesh     = new THREE.Points(geometry, material)
  scene.add(mesh)

  // FIX 4: Pass mobile flag — no listener added on mobile
  const mouse = createMouseTracker(!mobile)

  let galaxy = null
  if (!mobile) {
    galaxy = buildGalaxyRing(scene, mobile)
  }

  // FIX 2: Track materials with their pixel ratio scales for resize
  const materialScales = new Map([
    [material, 1.0],
    ...(galaxy ? [[galaxy.material, GALAXY_OPACITY_SCALE]] : []),
  ])
  const cleanupResize = createResizeHandler(materialScales)

  _state = { mesh, material, geometry, galaxy, mouse, scene, cleanupResize }

  return {
    animate: animateParticles,
    destroy: destroyParticles,
  }
}

/**
 * animateParticles(elapsed, delta)
 * @param {number} elapsed  — total seconds since start
 * @param {number} delta    — seconds since last frame
 */
export function animateParticles(elapsed, delta) {
  if (!_state) return

  const { mesh, material, galaxy, mouse } = _state

  mouse.update(delta)

  material.uniforms.uTime.value = elapsed
  if (galaxy) galaxy.material.uniforms.uTime.value = elapsed

  mesh.rotation.y += delta * 0.01
  mesh.rotation.x += delta * 0.005
  mesh.rotation.y += mouse.x * 0.0008
  mesh.rotation.x += mouse.y * 0.0004

  if (galaxy) {
    galaxy.mesh.rotation.y -= delta * 0.008
    galaxy.mesh.rotation.z += delta * 0.003
    galaxy.mesh.rotation.y -= mouse.x * 0.0004
  }
}

/**
 * destroyParticles()
 * Removes all objects from scene and frees GPU memory.
 */
export function destroyParticles() {
  if (!_state) return

  const { mesh, material, geometry, galaxy, mouse, scene, cleanupResize } = _state

  scene.remove(mesh)
  geometry.dispose()
  material.dispose()

  if (galaxy) {
    scene.remove(galaxy.mesh)
    galaxy.geometry.dispose()
    galaxy.material.dispose()
  }

  mouse.destroy()
  cleanupResize()   // FIX 2: remove resize listener

  _state = null
}