/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        solar: {
          bg: '#080B0A',
          bgSecondary: '#0D120F',
          card: '#121A15',
          elevated: '#18221B',
          green: '#39FF88',
          greenDark: '#00C875',
          white: '#F5F7F5',
          muted: '#A1ADA5',
          border: '#29362E',
          cyan: '#38D9FF',
          amber: '#FFB020',
          red: '#FF4D5D',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
        display: ['Space Grotesk', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      boxShadow: {
        card: '0 6px 24px rgba(0, 0, 0, 0.36)',
        glow: '0 0 22px rgba(57, 255, 136, 0.12)',
        'glow-sm': '0 0 12px rgba(57, 255, 136, 0.18)',
      },
      backgroundImage: {
        'tech-grid':
          'linear-gradient(to right, rgba(41, 54, 46, 0.24) 1px, transparent 1px), linear-gradient(to bottom, rgba(41, 54, 46, 0.24) 1px, transparent 1px)',
      },
      backgroundSize: {
        grid: '44px 44px',
      },
    },
  },
  plugins: [],
};
