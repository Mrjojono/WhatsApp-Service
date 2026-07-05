import type { Config } from "tailwindcss"

export default {
  content: ["./src/**/*.{html,svelte,ts,js}"],
  theme: {
    extend: {
      colors: {
        cream: "#FDFBF7",
        forest: "#2D6A4F",
        sage: "#40916C",
        moss: "#95D5B2",
        "moss-light": "#D8F3DC",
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
