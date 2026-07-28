/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        dark: {
          900: '#0a0a0f',
          800: '#12121a',
          700: '#1a1a2e',
          600: '#232340',
          500: '#2d2d50',
        },
        accent: {
          gold: '#FFD700',
          blue: '#4A90D9',
          green: '#4CAF50',
          red: '#E74C3C',
          purple: '#9B59B6',
        },
        board: {
          brown: '#8B4513',
          lightblue: '#87CEEB',
          pink: '#FF69B4',
          red: '#DC143C',
          orange: '#FF8C00',
          yellow: '#FFD700',
          purple: '#800080',
          darkblue: '#00008B',
          green: '#006400',
          darkpurple: '#4B0082',
          gold: '#DAA520',
          teal: '#008080',
          lime: '#32CD32',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      animation: {
        'pulse-slow': 'pulse 3s ease-in-out infinite',
        'bounce-subtle': 'bounce 2s ease-in-out infinite',
        'spin-slow': 'spin 3s linear infinite',
      },
    },
  },
  plugins: [],
};
