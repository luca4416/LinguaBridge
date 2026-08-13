import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        ink: {
          950: '#0B0C10',
          900: '#14151C',
          800: '#1E2029',
          700: '#2A2D3A',
          600: '#3D4152',
        },
        paper: {
          50: '#FCFCFB',
          100: '#F5F5F2',
          200: '#E9E9E4',
          300: '#D5D5CE',
        },
        signal: {
          400: '#5B6BFF',
          500: '#3D4EFF',
          600: '#2E3ADB',
        },
        ember: {
          400: '#FF7A5C',
          500: '#FF5A3C',
          600: '#E8451F',
        },
      },
      fontFamily: {
        display: ['var(--font-display)'],
        body: ['var(--font-body)'],
        mono: ['var(--font-mono)'],
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(6px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'swap-spin': {
          '0%': { transform: 'rotate(0deg)' },
          '100%': { transform: 'rotate(180deg)' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.25s ease-out',
        'swap-spin': 'swap-spin 0.3s ease-in-out',
      },
    },
  },
  plugins: [],
};

export default config;
