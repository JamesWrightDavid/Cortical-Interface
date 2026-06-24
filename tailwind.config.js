/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        neon: {
          cyan:  '#00f7ff',
          green: '#c0ff00',
          magenta: '#ff00f7',
          amber:  '#ff9900',
          teal:   '#00ffd5',
          indigo: '#818cf8',
          crimson: '#ef4444',
        },
      },
      fontFamily: {
        mono: ['"JetBrains Mono"', 'Fira Code', 'Consolas', 'monospace'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'neon-cyan':    '0 0 12px #00f7ff, 0 0 24px #00f7ff33',
        'neon-magenta': '0 0 12px #ff00f7, 0 0 24px #ff00f733',
        'neon-green':   '0 0 12px #c0ff00, 0 0 24px #c0ff0033',
        'neon-amber':   '0 0 12px #ff9900, 0 0 24px #ff990033',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
    },
  },
  plugins: [],
}
