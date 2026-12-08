/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Numu-style deep blue (was pink): every existing brand-* class re-skins.
        brand: {
          50: '#EEF5FF', 100: '#DCEBFF', 200: '#B9D4FF', 300: '#84B4FF', 400: '#4B8DFF',
          500: '#2563EB', 600: '#1D4ED8', 700: '#1E40AF', 800: '#1E3A8A', 900: '#172F6B',
        },
        // Sunny yellow accent for the big call-to-action buttons.
        sun: { 300: '#FFD84D', 400: '#FFC61A', 500: '#F5B800', 600: '#DDA400' },
      },
      fontFamily: { sans: ['Nunito', 'Cairo', 'system-ui', 'sans-serif'], ar: ['Cairo', 'system-ui', 'sans-serif'] },
    },
  },
  plugins: [],
};
