/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans:    ['DM Sans', 'sans-serif'],
        display: ['Syne', 'sans-serif'],
        mono:    ['JetBrains Mono', 'monospace'],
      },
      colors: {
        brand: {
          50:  '#eef5ff',
          100: '#daeaff',
          200: '#bcd8ff',
          300: '#8dbeff',
          400: '#5698ff',
          500: '#2d72f5',
          600: '#1a52eb',
          700: '#163dd8',
          800: '#1833af',
          900: '#192f89',
          950: '#141f54',
        },
        surface: {
          0:   '#ffffff',
          50:  '#f8f9fc',
          100: '#f1f3f9',
          200: '#e4e8f3',
          300: '#d0d6e8',
        },
        ink: {
          primary:   '#0f1629',
          secondary: '#3d4566',
          tertiary:  '#7b83a6',
          disabled:  '#b0b6cc',
        }
      },
      boxShadow: {
        card:  '0 1px 3px 0 rgb(15 22 41 / 0.06), 0 1px 2px -1px rgb(15 22 41 / 0.06)',
        modal: '0 20px 60px -10px rgb(15 22 41 / 0.18)',
        float: '0 8px 24px -4px rgb(45 114 245 / 0.25)',
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
      },
      animation: {
        'fade-in':    'fadeIn 0.2s ease-out',
        'slide-up':   'slideUp 0.25s ease-out',
        'slide-in':   'slideIn 0.3s ease-out',
        'pulse-dot':  'pulseDot 2s infinite',
      },
      keyframes: {
        fadeIn:   { from: { opacity: 0 }, to: { opacity: 1 } },
        slideUp:  { from: { opacity: 0, transform: 'translateY(8px)' }, to: { opacity: 1, transform: 'translateY(0)' } },
        slideIn:  { from: { opacity: 0, transform: 'translateX(16px)' }, to: { opacity: 1, transform: 'translateX(0)' } },
        pulseDot: { '0%,100%': { opacity: 1 }, '50%': { opacity: 0.4 } },
      },
    },
  },
  plugins: [],
}
