export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Paleta corporativa VA_Store.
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
        accent: { DEFAULT: '#E1141E', soft: '#FDECEC' },
      },
      fontFamily: {
        sans: ['"Inter Variable"', 'Inter', 'system-ui', 'sans-serif'],
        display: ['Anton', 'Impact', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
