/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f0f9ff',
          100: '#e0f2fe',
          200: '#bae6fd',
          300: '#7dd3fc',
          400: '#38bdf8',
          500: '#0284c7',
          600: '#0369a1',
          700: '#0f4c5c', // Deep healthcare teal
          800: '#0c3d4a',
          900: '#082f38',
          950: '#041b21',
        },
        tealMed: {
          50: '#f0fdfa',
          100: '#ccfbf1',
          200: '#99f6e4',
          300: '#5eead4',
          400: '#2dd4bf',
          500: '#14b8a6',
          600: '#0d9488',
          700: '#0f766e',
          800: '#115e59',
          900: '#134e4a',
        },
        slateBg: '#f8fafc',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        urdu: ['"Noto Nastaliq Urdu"', '"Noto Sans Arabic"', '"Segoe UI"', 'Tahoma', 'sans-serif'],
      },
      boxShadow: {
        'soft-sm': '0 1px 3px rgba(15, 76, 92, 0.05), 0 1px 2px rgba(15, 76, 92, 0.03)',
        'soft-md': '0 4px 6px -1px rgba(15, 76, 92, 0.07), 0 2px 4px -2px rgba(15, 76, 92, 0.05)',
        'soft-lg': '0 10px 15px -3px rgba(15, 76, 92, 0.08), 0 4px 6px -4px rgba(15, 76, 92, 0.04)',
        'soft-xl': '0 20px 25px -5px rgba(15, 76, 92, 0.08), 0 8px 10px -6px rgba(15, 76, 92, 0.03)',
      }
    },
  },
  plugins: [],
}
