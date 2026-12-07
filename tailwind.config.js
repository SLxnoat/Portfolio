/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#030014',
        'canvas-alt': '#05070A',
        surface: '#0C0A1D',
        'surface-hover': '#14112E',
        ink: '#F4F4F5',
        'ink-secondary': '#A1A1AA',
        'ink-muted': '#71717A',
        cosmic: '#7042F8',
        emerald: {
          DEFAULT: '#10B981',
        },
        cyan: {
          DEFAULT: '#38BDF8',
          rim: '#00E5FF',
        },
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
    },
  },
  plugins: [],
};
