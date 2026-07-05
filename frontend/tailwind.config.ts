import type { Config } from "tailwindcss"

export default {
  content: ["./src/**/*.{html,svelte,ts,js}"],
  theme: {
    extend: {
      colors: {
        cream: "#FDFBF7",
        forest: "#7FBA3E",
        sage: "#A3D16A",
        moss: "#C4E392",
        "moss-light": "#E2F0C8",
        "warm-text": "#1B1B1A",
        "warm-border": "#E8E4D9",
        "warm-muted": "#6B6B68",
      },
      fontFamily: {
        sans: ['"Inter"', "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
} satisfies Config
