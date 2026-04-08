/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,jsx,ts,tsx}',
    './components/**/*.{js,jsx,ts,tsx}',
  ],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        forest: {
          DEFAULT: '#0D4A1F',
          mid: '#1A7A32',
          dark: '#081F0D',
        },
        lime: {
          DEFAULT: '#3DBD16',
          bright: '#5CE83A',
          pale: '#E8F7E3',
        },
        amber: {
          DEFAULT: '#B86A0A',
          pale: '#FDF0DC',
        },
        coral: '#B84020',
        cream: '#FAF8F3',
        sand: '#EDE8DF',
        border: '#D8D3CA',
        slate: '#4A5568',
        muted: '#8A9098',
      },
      fontFamily: {
        display: ['BarlowCondensed'],
        'display-bold': ['BarlowCondensed_700Bold'],
        body: ['DMSans'],
        'body-medium': ['DMSans_500Medium'],
        'body-semibold': ['DMSans_600SemiBold'],
        mono: ['DMMono'],
      },
      spacing: {
        xs: '4px',
        sm: '8px',
        md: '16px',
        lg: '24px',
        xl: '32px',
        xxl: '48px',
      },
    },
  },
  plugins: [],
};
