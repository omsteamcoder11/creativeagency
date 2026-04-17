export function initHero() {
  const cursor = document.createElement('div')
  cursor.className = 'cursor'
  document.body.appendChild(cursor)

  const follower = document.createElement('div')
  follower.className = 'cursor-follower'
  document.body.appendChild(follower)

  let fx = 0, fy = 0

  document.addEventListener('mousemove', (e) => {
    cursor.style.left = e.clientX - 5 + 'px'
    cursor.style.top = e.clientY - 5 + 'px'
    fx += (e.clientX - 18 - fx) * 0.12
    fy += (e.clientY - 18 - fy) * 0.12
    follower.style.left = fx + 'px'
    follower.style.top = fy + 'px'
  })

  function animateCursor() {
    requestAnimationFrame(animateCursor)
  }
  animateCursor()

  document.querySelectorAll('a, button, .service-card, .work-card').forEach(el => {
    el.addEventListener('mouseenter', () => {
      cursor.style.transform = 'scale(2)'
      follower.style.width = '60px'
      follower.style.height = '60px'
    })
    el.addEventListener('mouseleave', () => {
      cursor.style.transform = 'scale(1)'
      follower.style.width = '36px'
      follower.style.height = '36px'
    })
  })

  const form = document.getElementById('contactForm')
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault()
      const btn = form.querySelector('button[type="submit"]')
      btn.textContent = '✦ Message Sent!'
      btn.style.background = 'linear-gradient(135deg, #00c853, #00d4ff)'
      setTimeout(() => {
        btn.textContent = 'Launch Your Project ✦'
        btn.style.background = ''
        form.reset()
      }, 3000)
    })
  }
}