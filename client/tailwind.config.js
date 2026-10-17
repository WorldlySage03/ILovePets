/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#effaf5',
          100: '#d8f3e6',
          200: '#b4e6cf',
          300: '#82d1b1',
          400: '#4fb68f',
          500: '#2d9a76',
          600: '#217c5f',
          700: '#1c634d',
          800: '#1a4f3f',
          900: '#174135',
        },
      },
      fontFamily: {
        sans: [
          'Inter',
          'ui-sans-serif',
          'system-ui',
          '-apple-system',
          'Segoe UI',
          'Roboto',
          'Helvetica Neue',
          'Arial',
          'sans-serif',
        ],
      },
    },
  },
  plugins: [],
};
