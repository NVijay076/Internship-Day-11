// Theme management module
const THEME_KEY = 'wellbeing_theme'
const LIGHT_THEME = 'light'
const DARK_THEME = 'dark'

function getSystemTheme() {
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? DARK_THEME : LIGHT_THEME
}

function getSavedTheme() {
  const saved = localStorage.getItem(THEME_KEY)
  if (saved) return saved
  return getSystemTheme()
}

function setTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme)
  localStorage.setItem(THEME_KEY, theme)
  updateThemeIcon(theme)
}

function updateThemeIcon(theme) {
  const icon = document.querySelector('.theme-icon')
  if (icon) {
    icon.textContent = theme === DARK_THEME ? '☀️' : '🌙'
  }
}

function toggleTheme() {
  const current = document.documentElement.getAttribute('data-theme') || getSavedTheme()
  const newTheme = current === DARK_THEME ? LIGHT_THEME : DARK_THEME
  setTheme(newTheme)
}

// Initialize theme
function initTheme() {
  const theme = getSavedTheme()
  setTheme(theme)
  
  // Listen for system theme changes
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
    if (!localStorage.getItem(THEME_KEY)) {
      setTheme(e.matches ? DARK_THEME : LIGHT_THEME)
    }
  })
  
  // Setup theme toggle button
  const themeToggle = document.getElementById('themeToggle')
  if (themeToggle) {
    themeToggle.addEventListener('click', toggleTheme)
  }
}

// Initialize on load
document.addEventListener('DOMContentLoaded', initTheme)

// Also try to initialize before load
initTheme()
