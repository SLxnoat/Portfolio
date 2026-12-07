/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#05070A',
        'canvas-alt': '#09090B',
        surface: '#111114',
        'surface-hover': '#18181B',
        ink: '#F4F4F5',
        'ink-secondary': '#A1A1AA',
        'ink-muted': '#71717A',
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
