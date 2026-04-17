export function initNavbar() {
  const navbar = document.getElementById('navbar')
  const hamburger = document.getElementById('hamburger')
  const mobileMenu = document.getElementById('mobileMenu')

  // Scroll effect
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      navbar.classList.add('scrolled')
    } else {
      navbar.classList.remove('scrolled')
    }
  })

  // Hamburger toggle
  hamburger.addEventListener('click', () => {
    mobileMenu.classList.toggle('open')
  })

  // Close mobile menu on link click
  mobileMenu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      mobileMenu.classList.remove('open')
    })
  })

  // Active link on scroll
  const sections = document.querySelectorAll('section[id]')
  window.addEventListener('scroll', () => {
    const scrollY = window.scrollY
    sections.forEach(section => {
      const sectionTop = section.offsetTop - 100
      const sectionHeight = section.offsetHeight
      const sectionId = section.getAttribute('id')
      const navLink = document.querySelector(`.nav-links a[href="#${sectionId}"]`)
      if (navLink) {
        if (scrollY >= sectionTop && scrollY < sectionTop + sectionHeight) {
          document.querySelectorAll('.nav-links a').forEach(a => a.style.color = '')
          navLink.style.color = '#00d4ff'
        }
      }
    })
  })
}