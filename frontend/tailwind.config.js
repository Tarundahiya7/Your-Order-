/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary:    { DEFAULT: '#FF6B35', light: '#FF8C5A', dark: '#E5501A' },
        dark:       { DEFAULT: '#1E1E2F', light: '#2A2A40', lighter: '#363654' },
        background: { DEFAULT: '#F8F9FB', card: '#FFFFFF' },
        success:    '#4CAF50',
        error:      '#FF4D4F',
        warning:    '#FAAD14',
        info:       '#1677FF',
      },
      fontFamily: {
        display: ['Clash Display', 'Sora', 'sans-serif'],
        body:    ['DM Sans', 'sans-serif'],
        mono:    ['JetBrains Mono', 'monospace'],
      },
      borderRadius: { xl: '12px', '2xl': '16px', '3xl': '24px' },
      boxShadow: {
        card:  '0 2px 16px rgba(0,0,0,0.06)',
        float: '0 8px 32px rgba(0,0,0,0.12)',
        glow:  '0 0 24px rgba(255,107,53,0.3)',
      },
      animation: {
        'fade-in':     'fadeIn 0.4s ease forwards',
        'slide-up':    'slideUp 0.4s ease forwards',
        'slide-right': 'slideRight 0.3s ease forwards',
        'pulse-soft':  'pulseSoft 2s ease-in-out infinite',
        'spin-slow':   'spin 3s linear infinite',
      },
      keyframes: {
        fadeIn:    { from: { opacity: 0 }, to: { opacity: 1 } },
        slideUp:   { from: { opacity: 0, transform: 'translateY(20px)' }, to: { opacity: 1, transform: 'translateY(0)' } },
        slideRight:{ from: { opacity: 0, transform: 'translateX(-20px)' }, to: { opacity: 1, transform: 'translateX(0)' } },
        pulseSoft: { '0%,100%': { opacity: 1 }, '50%': { opacity: 0.6 } },
      },
    },
  },
  plugins: [],
}