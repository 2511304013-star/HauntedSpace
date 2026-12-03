/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        void: '#0A0A0F',
        cosmos: '#110D1B',
        abyss: '#161124',
        blood: {
          DEFAULT: '#B3122D',
          hover: '#D11837',
          dark: '#7A0B1E',
        },
        ghost: {
          DEFAULT: '#9FE8E0',
          dim: '#6DB5AE',
        },
      },
      fontFamily: {
        display: ['"Metal Mania"', '"Creepster"', 'cursive'],
        creepster: ['"Creepster"', 'cursive'],
        sans: ['"Inter"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      borderRadius: {
        xl: '12px',
      },
      boxShadow: {
        blood: '0 0 24px rgba(179, 18, 45, 0.45)',
        cyan: '0 0 24px rgba(159, 232, 224, 0.25)',
        card: '0 14px 40px rgba(0, 0, 0, 0.7)',
      },
    },
  },
  plugins: [],
};
