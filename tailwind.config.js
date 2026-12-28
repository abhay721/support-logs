/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#F8F6F1',
        surface: '#FFFFFF',
        border: {
          DEFAULT: '#E7E5E0',
          strong: '#D4D1C9',
        },
        ink: {
          DEFAULT: '#111111',
          muted: '#6B6862',
          subtle: '#9A968E',
        },
        status: {
          emerald: {
            bg: '#ECFDF5',
            text: '#047857',
            border: '#A7F3D0',
          },
          amber: {
            bg: '#FFFBEB',
            text: '#B45309',
            border: '#FDE68A',
          },
          red: {
            bg: '#FEF2F2',
            text: '#B91C1C',
            border: '#FECACA',
          },
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      borderRadius: {
        card: '0.75rem',
        control: '0.5rem',
        badge: '0.375rem',
      },
      boxShadow: {
        card: '0 1px 2px 0 rgba(17, 17, 17, 0.04)',
        popover: '0 4px 16px -2px rgba(17, 17, 17, 0.08), 0 1px 3px 0 rgba(17, 17, 17, 0.04)',
      },
    },
  },
  plugins: [],
};
