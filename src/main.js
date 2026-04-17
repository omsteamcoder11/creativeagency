// main.js

import './style.css'
import { initScene, getCamera, getRenderer } from './scene/scene.js'
import { initParticles, animateParticles } from './scene/particles.js'
import { initControls, animateControls } from './scene/controls.js'
import { initNavbar } from './components/navbar.js'
import { initLoader } from './components/loader.js'
import { initHero } from './components/hero.js'
import { initCursor } from './components/cursor.js'
import { initAnimations } from './utils/animations.js'

// Initialize UI first
initCursor()
initNavbar()
initHero()

// Initialize Three.js scene
const { scene } = initScene()
initParticles()
initControls()

// Initialize scroll animations AFTER scene is ready
initAnimations()

// Hide loader only after everything is set up
initLoader()

// ============================================================
// FAQ Toggle — event delegation (works with ES modules)
// ============================================================
document.addEventListener('click', (e) => {
  const btn = e.target.closest('.faq-question')
  if (!btn) return

  const answer = btn.nextElementSibling
  const isOpen = answer.classList.contains('open')

  document.querySelectorAll('.faq-answer.open').forEach(a => a.classList.remove('open'))
  document.querySelectorAll('.faq-question.active').forEach(b => b.classList.remove('active'))

  if (!isOpen) {
    answer.classList.add('open')
    btn.classList.add('active')
  }
})

// ============================================================
// Animation loop
// ============================================================
const clock = { start: Date.now() }

function animate() {
  requestAnimationFrame(animate)

  const elapsed = (Date.now() - clock.start) / 1000

  animateParticles(elapsed)
  animateControls(elapsed)

  const camera = getCamera()
  const renderer = getRenderer()

  if (camera && renderer) {
    renderer.render(scene, camera)
  }
}

animate()