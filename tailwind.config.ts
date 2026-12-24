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
        carbon: {
          950: '#0B0D10',
          900: '#10141A',
          850: '#14181F',
          800: '#191F28',
          700: '#222A36',
          600: '#27303F',
          500: '#384457',
        },
        strava: {
          DEFAULT: '#FC4C02',
          hover: '#FF6B2B',
          soft: 'rgba(252, 76, 2, 0.14)',
        },
        garmin: {
          DEFAULT: '#007CC3',
          hover: '#1A9AE5',
          soft: 'rgba(0, 124, 195, 0.14)',
        },
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
        display: ['var(--font-barlow)', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'strava-glow': '0 0 24px -6px rgba(252, 76, 2, 0.45)',
        'garmin-glow': '0 0 24px -6px rgba(0, 124, 195, 0.45)',
      },
    },
  },
  plugins: [],
};

export default config;
