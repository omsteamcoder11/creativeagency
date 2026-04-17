// Utility helper functions for STELLARX

export function lerp(start, end, factor) {
  return start + (end - start) * factor
}

export function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max)
}

export function mapRange(value, inMin, inMax, outMin, outMax) {
  return ((value - inMin) / (inMax - inMin)) * (outMax - outMin) + outMin
}

export function randomBetween(min, max) {
  return Math.random() * (max - min) + min
}

export function isMobile() {
  return window.innerWidth <= 768
}