/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        forest: {
          50: '#effaf3',
          100: '#d6f2df',
          200: '#aee4c1',
          300: '#7ccf9d',
          400: '#4fb67a',
          500: '#2f9a5f',
          600: '#217b4b',
          700: '#1c623e',
          800: '#194e34',
          900: '#12382a',
          950: '#0a2018',
        },
        mineral: {
          800: '#141a17',
          900: '#0b0f0d',
          950: '#060807',
        },
        gold: {
          200: '#f3e3a3',
          300: '#e8cf74',
          400: '#d9b84a',
          500: '#c9a227',
          600: '#a88418',
        },
        aqua: '#22e5ff',
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['"Playfair Display"', 'Georgia', 'serif'],
      },
      boxShadow: {
        gold: '0 0 24px rgba(217,184,74,0.35)',
        'gold-lg': '0 0 48px rgba(217,184,74,0.6)',
        aqua: '0 0 28px rgba(34,229,255,0.4)',
      },
      keyframes: {
        glowPulse: {
          '0%, 100%': { boxShadow: '0 0 18px rgba(217,184,74,0.35)' },
          '50%': { boxShadow: '0 0 42px rgba(217,184,74,0.7)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-14px)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '0% 50%' },
          '100%': { backgroundPosition: '200% 50%' },
        },
      },
      animation: {
        'glow-pulse': 'glowPulse 2.8s ease-in-out infinite',
        float: 'float 6s ease-in-out infinite',
        shimmer: 'shimmer 7s linear infinite',
      },
    },
  },
  plugins: [],
}
