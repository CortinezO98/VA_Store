/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#e8eaee',
          100: '#E1E9F7',
          200: '#C5D5EF',
          300: '#9DB6E1',
          400: '#7595D2',
          500: '#4269B6',
          600: '#1a3c90',
          700: '#17316D',
          800: '#132751',
          900: '#15244a',
          950: '#0A1329',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
