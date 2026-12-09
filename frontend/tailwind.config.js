/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Legacy brand kept
        brand: {
          50: '#f0f7ff',
          100: '#e0effe',
          200: '#bae0fd',
          300: '#7cc7fb',
          400: '#36abf7',
          500: '#0c8fe9',
          600: '#0270c7',
          700: '#0359a1',
          800: '#074c85',
          900: '#0c406e',
          950: '#082949',
        },
        // Premium navy sidebar palette
        navy: {
          50:  '#f0f4ff',
          100: '#e0e9ff',
          200: '#c7d7fe',
          300: '#a4bafe',
          400: '#7193fb',
          500: '#4c6ef5',
          600: '#3a52e7',
          700: '#2f41cd',
          800: '#2836a7',
          850: '#1f2a84',
          900: '#1e2560',
          950: '#141730',
        },
        // Accent: refined emerald-teal
        accent: {
          50:  '#ecfdf8',
          100: '#d0fded',
          200: '#a4f8db',
          300: '#6aefc4',
          400: '#29dda4',
          500: '#06c48d',
          600: '#009e73',
          700: '#017d5d',
          800: '#056349',
          900: '#065140',
        },
        // Warm surface for page bg
        surface: {
          DEFAULT: '#f7f8fa',
          50:  '#f7f8fa',
          100: '#f1f3f7',
        },
      },
      fontFamily: {
        sans: [
          'Plus Jakarta Sans',
          'Inter',
          'system-ui',
          '-apple-system',
          'BlinkMacSystemFont',
          'Segoe UI',
          'Roboto',
          'Oxygen',
          'Ubuntu',
          'Cantarell',
          'sans-serif',
        ],
        mono: ['JetBrains Mono', 'Fira Code', 'Fira Mono', 'Menlo', 'monospace'],
      },
      boxShadow: {
        'card': '0 1px 3px 0 rgb(0 0 0 / 0.08), 0 1px 2px -1px rgb(0 0 0 / 0.08)',
        'card-hover': '0 4px 12px 0 rgb(0 0 0 / 0.12), 0 2px 6px -1px rgb(0 0 0 / 0.08)',
        'dialog': '0 20px 60px -15px rgb(0 0 0 / 0.25)',
        'sidebar': '1px 0 0 0 rgb(255 255 255 / 0.08)',
      },
      borderRadius: {
        'xl': '0.75rem',
        '2xl': '1rem',
        '3xl': '1.25rem',
      },
      keyframes: {
        'fade-in': {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'slide-in-left': {
          '0%': { opacity: '0', transform: 'translateX(-16px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        'slide-in-right': {
          '0%': { opacity: '0', transform: 'translateX(16px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        'scale-in': {
          '0%': { opacity: '0', transform: 'scale(0.96)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        'toast-in': {
          '0%': { opacity: '0', transform: 'translateX(100%)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        'pulse-dot': {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.4' },
        },
      },
      animation: {
        'fade-in': 'fade-in 0.3s ease-out both',
        'slide-in-left': 'slide-in-left 0.35s ease-out both',
        'slide-in-right': 'slide-in-right 0.35s ease-out both',
        'scale-in': 'scale-in 0.2s ease-out both',
        'toast-in': 'toast-in 0.3s ease-out both',
        'pulse-dot': 'pulse-dot 1.5s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
