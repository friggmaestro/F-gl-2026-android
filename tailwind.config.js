/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./index.tsx",
    "./App.tsx",
    "./components/**/*.{js,ts,jsx,tsx}",
    "./services/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'media',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Manrope', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['Playfair Display', 'Georgia', 'serif'],
      },
      colors: {
        brand: {
          50: '#f5f3ff', 100: '#ede9fe', 200: '#ddd6fe', 300: '#c4b5fd',
          400: '#a78bfa', 500: '#8b5cf6', 600: '#7c3aed', 700: '#6d28d9',
          800: '#5b21b6', 900: '#26163f', 950: '#180d2b',
        },
        accent: {
          50: 'rgba(var(--accent-50), <alpha-value>)',
          100: 'rgba(var(--accent-100), <alpha-value>)',
          200: 'rgba(var(--accent-200), <alpha-value>)',
          300: 'rgba(var(--accent-300), <alpha-value>)',
          400: 'rgba(var(--accent-400), <alpha-value>)',
          500: 'rgba(var(--accent-500), <alpha-value>)',
          600: 'rgba(var(--accent-600), <alpha-value>)',
          700: 'rgba(var(--accent-700), <alpha-value>)',
        }
      },
      boxShadow: {
        'soft': '0 4px 20px -2px rgba(38, 22, 63, 0.08)',
        'glow': '0 0 15px rgba(var(--accent-400), 0.5)',
      }
    }
  },
  plugins: [],
};
