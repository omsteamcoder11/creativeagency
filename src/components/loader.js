export function initLoader() {
  const loader = document.getElementById('loader')

  window.addEventListener('load', () => {
    setTimeout(() => {
      loader.classList.add('hidden')
      document.body.style.overflow = 'auto'
    }, 2800)
  })

  document.body.style.overflow = 'hidden'
}