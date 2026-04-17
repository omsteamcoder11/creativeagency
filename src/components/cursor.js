import { lerp } from '../utils/helpers.js'

export function initCursor() {
  const cursor = document.querySelector('.cursor')
  const follower = document.querySelector('.cursor-follower')

  if (!cursor || !follower) return

  let mouseX = 0, mouseY = 0
  let followerX = 0, followerY = 0

  // Track raw mouse position
  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX
    mouseY = e.clientY
  })

  // Smooth follower loop
  function animateCursor() {
    // Cursor dot — snaps instantly
    cursor.style.transform = `translate(${mouseX - 5}px, ${mouseY - 5}px)`

    // Follower — lerps behind
    followerX = lerp(followerX, mouseX, 0.08)
    followerY = lerp(followerY, mouseY, 0.08)
    follower.style.transform = `translate(${followerX - 18}px, ${followerY - 18}px)`

    requestAnimationFrame(animateCursor)
  }

  animateCursor()

  // Hover effects — grow follower on interactive elements
  const hoverEls = document.querySelectorAll(
    'a, button, .service-card, .work-card, .nav-cta, .btn-primary, .btn-secondary'
  )

  hoverEls.forEach(el => {
    el.addEventListener('mouseenter', () => {
      cursor.style.transform += ' scale(1.5)'
      follower.style.width = '60px'
      follower.style.height = '60px'
      follower.style.borderColor = 'rgba(123,97,255,0.6)'
    })
    el.addEventListener('mouseleave', () => {
      follower.style.width = '36px'
      follower.style.height = '36px'
      follower.style.borderColor = 'rgba(0,212,255,0.4)'
    })
  })

  // Hide cursor when leaving window
  document.addEventListener('mouseleave', () => {
    cursor.style.opacity = '0'
    follower.style.opacity = '0'
  })
  document.addEventListener('mouseenter', () => {
    cursor.style.opacity = '1'
    follower.style.opacity = '1'
  })

  // Hide on mobile — no mouse
  if (window.innerWidth <= 768) {
    cursor.style.display = 'none'
    follower.style.display = 'none'
    document.body.style.cursor = 'auto'
  }
}