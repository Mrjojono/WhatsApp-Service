import type { Config } from "tailwindcss"

// Couleurs definies en variables CSS (src/styles/tokens.css) : theme clair / sombre sans dupliquer les classes.
const v = (name: string) => `rgb(var(--${name}) / <alpha-value>)`

export default {
  content: ["./src/**/*.{html,svelte,ts,js}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        cream: v("cream"),
        surface: v("surface"),
        subtle: v("subtle"),
        forest: v("forest"),
        "on-forest": v("on-forest"),
        sage: v("sage"),
        moss: v("moss"),
        "moss-light": v("moss-light"),
        "warm-text": v("text"),
        "warm-border": v("border"),
        "warm-muted": v("muted"),
        danger: v("danger"),
        "danger-soft": v("danger-soft"),
        warn: v("warn"),
        "warn-soft": v("warn-soft"),
        info: v("info"),
        "info-soft": v("info-soft"),
        accent: v("accent"),
        "accent-soft": v("accent-soft"),
      },
      fontFamily: {
        sans: ['"Inter"', "system-ui", "sans-serif"],
        mono: ['"JetBrains Mono"', "ui-monospace", "SFMono-Regular", "monospace"],
      },
      keyframes: {
        "slide-in": { from: { transform: "translateX(100%)" }, to: { transform: "translateX(0)" } },
        "fade-up": { from: { opacity: "0", transform: "translateY(6px)" }, to: { opacity: "1", transform: "none" } },
      },
      animation: {
        "slide-in": "slide-in 0.2s ease-out",
        "fade-up": "fade-up 0.18s ease-out",
      },
    },
  },
  plugins: [],
} satisfies Config
