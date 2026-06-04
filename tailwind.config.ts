import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        matrix: '#00FF41',
        bitcoin: '#F7931A',
        background: '#000000',
        foreground: '#FAFAFA',
      },
      fontFamily: {
        mono: ['Fira Code', 'Courier New', 'monospace'],
        serif: ['IBM Plex Serif', 'Georgia', 'serif'],
        vt323: ['VT323', 'monospace'],
      },
      animation: {
        blink: 'blink 1s step-end infinite',
        scanline: 'scanline 8s linear infinite',
        glow: 'glow 2s ease-in-out infinite',
      },
      keyframes: {
        blink: { '0%, 100%': { opacity: '1' }, '50%': { opacity: '0' } },
        scanline: { '0%': { transform: 'translateY(-100%)' }, '100%': { transform: 'translateY(100%)' } },
        glow: { '0%, 100%': { opacity: '0.3' }, '50%': { opacity: '0.6' } },
      },
    },
  },
  plugins: [],
};

export default config;