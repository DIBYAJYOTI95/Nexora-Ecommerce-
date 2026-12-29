/** @type {import('tailwindcss').Config} */
const green = { 50:'#eef6f3',100:'#d5e9e2',200:'#0b4536',300:'#0c4d3d',400:'#0f5c4a',500:'#12705a',600:'#0f5c4a',700:'#0b4536',800:'#083428',900:'#06261e',950:'#d5e9e2' };
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#15181a',
        // slate is inverted: high numbers are surfaces, low numbers are text
        slate: { 50:'#0c0e10',100:'#15181a',200:'#24292c',300:'#3a4145',400:'#586165',500:'#737c80',600:'#9aa2a6',700:'#c4cacc',800:'#dde1e2',900:'#ffffff',950:'#f4f6f6' },
        brand: green, indigo: green, violet: green, cyan: green
      },
      fontFamily: { sans: ['Archivo', 'system-ui', 'sans-serif'] },
      borderRadius: { lg:'4px', xl:'4px', '2xl':'6px', '3xl':'8px' }
    }
  },
  plugins: []
};
