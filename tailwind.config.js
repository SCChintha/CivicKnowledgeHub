/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        civic: {
          navy: '#050519',
          indigo: '#0d153a',
          royal: '#172554',
          saffron: '#ff9933',
          'saffron-dark': '#c96a08',
          green: '#138808',
          'green-dark': '#0f6d06',
          ivory: '#faf8f3',
          parchment: '#f3efe4',
        },
      },
      fontFamily: {
        serif: ['Merriweather', 'Georgia', 'Cambria', 'serif'],
        sans: [
          '"Plus Jakarta Sans"',
          '"Noto Sans"',
          '"Noto Sans Devanagari"',
          '"Noto Sans Telugu"',
          'system-ui',
          'sans-serif',
        ],
      },
    },
  },
  plugins: [],
};
