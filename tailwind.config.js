/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: { sans: ['Cairo', 'Plus Jakarta Sans', 'system-ui', 'sans-serif'] },
      colors: {
        brand: { 50: '#f5f3ff', 100: '#ede9fe', 400: '#a78bfa', 500: '#8b5cf6', 600: '#7c3aed', 700: '#6d28d9' },
        emeraldGlow: '#10b981',
        obsidian: { 950: '#07060d', 900: '#0e0c18', 850: '#151224', 800: '#1e1933' },
      },
      boxShadow: { glass: '0 8px 32px 0 rgba(0, 0, 0, 0.4)', glow: '0 0 28px -6px rgba(139, 92, 246, 0.6)' },
      animation: { 'fade-in': 'fadeIn 0.2s ease-out', 'slide-up': 'slideUp 0.25s cubic-bezier(0.16, 1, 0.3, 1)' },
      keyframes: {
        fadeIn: { '0%': { opacity: '0' }, '100%': { opacity: '1' } },
        slideUp: { '0%': { opacity: '0', transform: 'translateY(12px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
      },
    },
  },
  plugins: [],
};
