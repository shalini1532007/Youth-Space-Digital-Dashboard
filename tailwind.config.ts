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
        brand: {
          50: '#eefaf7',
          100: '#d3f2ea',
          200: '#a9e4d7',
          300: '#72cfbe',
          400: '#3eb4a1',
          500: '#219685',
          600: '#18786b',
          700: '#166057',
          800: '#154d47',
          900: '#14403b',
        },
        warm: {
          50: '#fff8ed',
          100: '#ffefd4',
          200: '#ffdca8',
          300: '#ffc270',
          400: '#ff9d37',
          500: '#f97d10',
          600: '#ea6206',
          700: '#c24907',
        },
      },
    },
  },
  plugins: [],
};

export default config;
