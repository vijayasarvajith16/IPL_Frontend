/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Poppins', 'system-ui', 'sans-serif'],
      },
      colors: {
        accent: {
          DEFAULT: '#7f13ec',
          light: '#a855f7',
          glow: 'rgba(127,19,236,0.35)',
        },
        surface: {
          DEFAULT: '#110f1e',
          2: '#1a1730',
          3: '#221e3a',
        },
        brand: {
          bg: '#07050f',
          border: '#2d2455',
        },
      },
      backgroundImage: {
        'accent-gradient': 'linear-gradient(135deg, #7f13ec, #a855f7)',
        'accent-gradient-r': 'linear-gradient(135deg, #a855f7, #ec4899)',
      },
      boxShadow: {
        accent: '0 4px 20px rgba(127,19,236,0.4)',
        'accent-lg': '0 8px 35px rgba(127,19,236,0.5)',
        card: '0 8px 40px rgba(0,0,0,0.35)',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'float': 'float 6s ease-in-out infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
      },
      keyframes: {
        float: {
          '0%,100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        glow: {
          from: { boxShadow: '0 0 10px rgba(127,19,236,0.3)' },
          to: { boxShadow: '0 0 25px rgba(127,19,236,0.7)' },
        },
      },
    },
  },
  plugins: [],
}
