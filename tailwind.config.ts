import type { Config } from 'tailwindcss';

/**
 * Centralised design tokens – mirrors the variables, text styles and effect
 * styles of the TeamHub Figma file ("Design System" page).
 */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        base: '#0B0B12',
        surface: { DEFAULT: '#14141F', 2: '#1C1C2B', 3: '#26263A' },
        line: { DEFAULT: '#2C2C42', strong: '#3E3E5C' },
        ink: { DEFAULT: '#F5F5FC', secondary: '#A9A9C6', muted: '#6E6E8E', onAccent: '#0B0B12' },
        accent: {
          blue: '#3D7BFF',
          purple: '#8B5CF6',
          cyan: '#22D3EE',
          magenta: '#F0359F',
          green: '#3DF58A',
        },
        status: {
          pending: '#FFB020',
          approved: '#3DF58A',
          rejected: '#FF5470',
          cancelled: '#8A8AA8',
          archived: '#8A8AA8',
        },
      },
      fontFamily: {
        display: ['"Outfit Variable"', 'Outfit', 'system-ui', 'sans-serif'],
        sans: ['"Plus Jakarta Sans Variable"', '"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        display: ['44px', { lineHeight: '52px', fontWeight: '700' }],
        h1: ['32px', { lineHeight: '40px', fontWeight: '700' }],
        h2: ['24px', { lineHeight: '32px', fontWeight: '600' }],
        h3: ['18px', { lineHeight: '24px', fontWeight: '600' }],
        body: ['14px', { lineHeight: '22px' }],
        small: ['12px', { lineHeight: '18px' }],
        label: ['11px', { lineHeight: '16px', letterSpacing: '0.08em', fontWeight: '700' }],
      },
      borderRadius: { sm: '8px', md: '14px', lg: '20px', xl: '28px' },
      boxShadow: {
        card: '0 10px 28px -4px rgba(0,0,0,0.45)',
        'glow-blue': '0 0 28px rgba(61,123,255,0.4)',
        'glow-purple': '0 0 28px rgba(139,92,246,0.4)',
        'glow-cyan': '0 0 24px rgba(34,211,238,0.35)',
        'glow-magenta': '0 0 28px rgba(240,53,159,0.38)',
        'glow-green': '0 0 22px rgba(61,245,138,0.32)',
      },
      backgroundImage: {
        'grad-primary': 'linear-gradient(135deg,#3D7BFF,#8B5CF6)',
        'grad-primary-hover': 'linear-gradient(135deg,#5B94FF,#A47BFF)',
        'grad-aurora': 'linear-gradient(135deg,#22D3EE,#3D7BFF)',
        'grad-candy': 'linear-gradient(135deg,#F0359F,#8B5CF6)',
        'grad-mint': 'linear-gradient(135deg,#3DF58A,#22D3EE)',
      },
      keyframes: {
        'fade-in': { from: { opacity: '0' }, to: { opacity: '1' } },
        'pop-in': { from: { opacity: '0', transform: 'translateY(8px) scale(.98)' }, to: { opacity: '1', transform: 'none' } },
        shimmer: { '100%': { transform: 'translateX(100%)' } },
      },
      animation: { 'fade-in': 'fade-in .2s ease-out', 'pop-in': 'pop-in .22s ease-out' },
    },
  },
  plugins: [],
} satisfies Config;
