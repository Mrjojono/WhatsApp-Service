/** Theme clair / sombre (classe `dark` sur <html>, memorise dans le navigateur). */
const STORAGE = "ws_theme"

class ThemeState {
  dark = $state(false)

  init() {
    const saved = localStorage.getItem(STORAGE)
    this.dark = saved ? saved === "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches
    this.apply()
  }

  set(dark: boolean) {
    this.dark = dark
    localStorage.setItem(STORAGE, dark ? "dark" : "light")
    this.apply()
  }

  toggle() {
    this.set(!this.dark)
  }

  private apply() {
    document.documentElement.classList.toggle("dark", this.dark)
  }
}

export const theme = new ThemeState()
