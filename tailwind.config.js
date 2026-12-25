/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', '"Noto Sans JP"', 'system-ui', 'sans-serif'],
        jp: ['"DotGothic16"', '"Noto Sans JP"', 'sans-serif'],
        pixel: ['"DotGothic16"', 'monospace'],
      },
    },
  },
  plugins: [],
};
