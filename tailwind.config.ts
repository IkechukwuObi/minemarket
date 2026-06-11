import type { Config } from 'tailwindcss'

// OreDesk brand colours (Step 3 of the build brief).
// Tailwind v4 picks this file up via the `@config` directive at the top of
// src/app/globals.css, so these become real utilities: bg-navy, text-gold,
// border-gold, bg-card, text-charcoal, etc. shadcn's semantic tokens
// (background, primary, muted, …) live in globals.css as CSS variables.
const config: Config = {
  content: [
    './src/pages/**/*.{ts,tsx}',
    './src/components/**/*.{ts,tsx}',
    './src/app/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        navy: { DEFAULT: '#1A2E4A', light: '#2A4A6E' },
        gold: { DEFAULT: '#C49A1A', light: '#E5B420', dark: '#9A780E' },
        card: { DEFAULT: '#F5F8FC' },
        charcoal: { DEFAULT: '#1C1C1E' },
        obsidian: { DEFAULT: '#171209', 2: '#221A10', 3: '#2E2416' },
        ember: { DEFAULT: '#E8742C' },
        sand: { DEFAULT: '#F4ECDD', dark: '#E7DCC6' },
        // Ironstone & Sand — admin/dashboard re-skin (replaces navy+gold here).
        clay: { DEFAULT: '#1E1B19', 2: '#26221F', 3: '#322C28' },
        surface: { DEFAULT: '#ECE4D8', dark: '#DDD2C2' },
        ironstone: { DEFAULT: '#A23B2E', light: '#C24A38', dark: '#7E2C22' },
        khaki: { DEFAULT: '#7C7A5A', light: '#9A976F', dark: '#5E5C44' },
      },
    },
  },
  plugins: [],
}

export default config
