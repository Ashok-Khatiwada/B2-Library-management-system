/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"DM Sans"', 'sans-serif'],
        serif: ['"Playfair Display"', 'serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      colors: {
        ink: {
          50:  '#f7f6f3',
          100: '#eeece6',
          200: '#d9d5c9',
          300: '#bfbaac',
          400: '#a09890',
          500: '#857d75',
          600: '#6b645d',
          700: '#554f49',
          800: '#3e3a35',
          900: '#27241f',
          950: '#15130f',
        },
      },
    },
  },
  plugins: [],
};