import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        htb: {
          green: '#9fef00',
          'dark-bg': '#141d2f',
          'card-bg': '#1a2332',
          'darker': '#0f1620',
          'border': '#2d3748',
          'text-primary': '#ffffff',
          'text-secondary': '#a0aec0',
        },
      },
    },
  },
  plugins: [],
}
export default config
